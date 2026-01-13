import { useAuth } from "@/context/AuthContext";
import {
  AppSettings,
  getSettings,
  resetSettings,
  updateAbout,
  updateFeatures,
  updateSettings,
  updateSocialMedia,
} from "@/services/settings.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AppSettingsScreen() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [appName, setAppName] = useState("");
  const [version, setVersion] = useState("");
  const [description, setDescription] = useState("");
  const [instagram, setInstagram] = useState("");
  const [website, setWebsite] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [allowRegistration, setAllowRegistration] = useState(true);
  const [showBanner, setShowBanner] = useState(true);
  const [fullName, setFullName] = useState("");
  const [shortName, setShortName] = useState("");
  const [establishment, setEstablishment] = useState("");
  const [mission, setMission] = useState("");
  const [vision, setVision] = useState("");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await getSettings();
      setSettings(data);

      // Populate form
      setAppName(data.appName);
      setVersion(data.version);
      setDescription(data.description);
      setInstagram(data.socialMedia.instagram);
      setWebsite(data.socialMedia.website);
      setEmail(data.socialMedia.email);
      setPhone(data.socialMedia.phone);
      setMaintenanceMode(data.features.maintenanceMode);
      setAllowRegistration(data.features.allowRegistration);
      setShowBanner(data.features.showBanner);
      setFullName(data.about.fullName);
      setShortName(data.about.shortName);
      setEstablishment(data.about.establishment);
      setMission(data.about.mission);
      setVision(data.about.vision);
    } catch (error) {
      Alert.alert("Error", "Gagal memuat pengaturan");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBasicInfo = async () => {
    if (!appName.trim() || !version.trim()) {
      Alert.alert("Error", "Nama aplikasi dan versi harus diisi");
      return;
    }

    setSaving(true);
    try {
      await updateSettings({
        appName,
        version,
        description,
      });
      Alert.alert("Sukses", "Informasi dasar berhasil diupdate");
      loadSettings();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSocialMedia = async () => {
    setSaving(true);
    try {
      await updateSocialMedia({
        instagram,
        website,
        email,
        phone,
      });
      Alert.alert("Sukses", "Social media berhasil diupdate");
      loadSettings();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFeatures = async () => {
    setSaving(true);
    try {
      await updateFeatures({
        maintenanceMode,
        allowRegistration,
        showBanner,
      });
      Alert.alert("Sukses", "Fitur berhasil diupdate");
      loadSettings();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAbout = async () => {
    if (!fullName.trim() || !shortName.trim()) {
      Alert.alert("Error", "Nama lengkap dan nama singkat harus diisi");
      return;
    }

    setSaving(true);
    try {
      await updateAbout({
        fullName,
        shortName,
        establishment,
        mission,
        vision,
      });
      Alert.alert("Sukses", "Tentang HMIF berhasil diupdate");
      loadSettings();
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    Alert.alert(
      "Reset Pengaturan",
      "Apakah Anda yakin ingin mereset semua pengaturan ke default?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            try {
              await resetSettings();
              Alert.alert("Sukses", "Pengaturan berhasil direset");
              loadSettings();
            } catch (error) {
              Alert.alert("Error", "Gagal mereset pengaturan");
            }
          },
        },
      ]
    );
  };

  if (user?.role !== "admin") {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="lock-closed" size={64} color="#ccc" />
          <Text style={styles.errorText}>Akses ditolak</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000" />
          <Text style={styles.loadingText}>Memuat pengaturan...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Basic Info Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="information-circle" size={20} color="#007AFF" />
            <Text style={styles.sectionTitle}>Informasi Dasar</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nama Aplikasi</Text>
            <TextInput
              style={styles.input}
              placeholder="HMIF UMMI"
              value={appName}
              onChangeText={setAppName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Versi</Text>
            <TextInput
              style={styles.input}
              placeholder="1.0.0"
              value={version}
              onChangeText={setVersion}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Deskripsi</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Deskripsi aplikasi..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveBasicInfo}
            disabled={saving}
            activeOpacity={0.7}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark" size={18} color="#fff" />
                <Text style={styles.saveButtonText}>
                  Simpan Informasi Dasar
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Social Media Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="share-social" size={20} color="#00C853" />
            <Text style={styles.sectionTitle}>Social Media & Kontak</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Instagram</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons name="logo-instagram" size={18} color="#666" />
              <TextInput
                style={styles.inputFlex}
                placeholder="https://instagram.com/hmif.ummi"
                value={instagram}
                onChangeText={setInstagram}
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Website</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons name="globe" size={18} color="#666" />
              <TextInput
                style={styles.inputFlex}
                placeholder="https://hmif.ummi.ac.id"
                value={website}
                onChangeText={setWebsite}
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Email</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons name="mail" size={18} color="#666" />
              <TextInput
                style={styles.inputFlex}
                placeholder="hmif@ummi.ac.id"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Telepon</Text>
            <View style={styles.inputWithIcon}>
              <Ionicons name="call" size={18} color="#666" />
              <TextInput
                style={styles.inputFlex}
                placeholder="081234567890"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: "#00C853" }]}
            onPress={handleSaveSocialMedia}
            disabled={saving}
            activeOpacity={0.7}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark" size={18} color="#fff" />
                <Text style={styles.saveButtonText}>Simpan Social Media</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Features Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="settings" size={20} color="#FF9500" />
            <Text style={styles.sectionTitle}>Fitur Aplikasi</Text>
          </View>

          <View style={styles.switchGroup}>
            <View style={styles.switchInfo}>
              <View style={styles.switchHeader}>
                <Ionicons name="construct" size={18} color="#666" />
                <Text style={styles.switchLabel}>Maintenance Mode</Text>
              </View>
              <Text style={styles.switchDesc}>
                Nonaktifkan aplikasi untuk maintenance
              </Text>
            </View>
            <Switch
              value={maintenanceMode}
              onValueChange={setMaintenanceMode}
              trackColor={{ false: "#f0f0f0", true: "#FF9500" }}
              thumbColor={maintenanceMode ? "#fff" : "#fff"}
            />
          </View>

          <View style={styles.switchGroup}>
            <View style={styles.switchInfo}>
              <View style={styles.switchHeader}>
                <Ionicons name="person-add" size={18} color="#666" />
                <Text style={styles.switchLabel}>Registrasi Baru</Text>
              </View>
              <Text style={styles.switchDesc}>
                Izinkan user baru untuk registrasi
              </Text>
            </View>
            <Switch
              value={allowRegistration}
              onValueChange={setAllowRegistration}
              trackColor={{ false: "#f0f0f0", true: "#00C853" }}
              thumbColor={allowRegistration ? "#fff" : "#fff"}
            />
          </View>

          <View style={styles.switchGroup}>
            <View style={styles.switchInfo}>
              <View style={styles.switchHeader}>
                <Ionicons name="images" size={18} color="#666" />
                <Text style={styles.switchLabel}>Tampilkan Banner</Text>
              </View>
              <Text style={styles.switchDesc}>
                Tampilkan banner carousel di home
              </Text>
            </View>
            <Switch
              value={showBanner}
              onValueChange={setShowBanner}
              trackColor={{ false: "#f0f0f0", true: "#007AFF" }}
              thumbColor={showBanner ? "#fff" : "#fff"}
            />
          </View>

          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: "#FF9500" }]}
            onPress={handleSaveFeatures}
            disabled={saving}
            activeOpacity={0.7}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark" size={18} color="#fff" />
                <Text style={styles.saveButtonText}>Simpan Fitur</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="book" size={20} color="#9C27B0" />
            <Text style={styles.sectionTitle}>Tentang HMIF</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nama Lengkap</Text>
            <TextInput
              style={styles.input}
              placeholder="Himpunan Mahasiswa Informatika"
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Nama Singkat</Text>
            <TextInput
              style={styles.input}
              placeholder="HMIF UMMI"
              value={shortName}
              onChangeText={setShortName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tahun Berdiri</Text>
            <TextInput
              style={styles.input}
              placeholder="2020"
              value={establishment}
              onChangeText={setEstablishment}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Misi</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Misi organisasi..."
              value={mission}
              onChangeText={setMission}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Visi</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Visi organisasi..."
              value={vision}
              onChangeText={setVision}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: "#9C27B0" }]}
            onPress={handleSaveAbout}
            disabled={saving}
            activeOpacity={0.7}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark" size={18} color="#fff" />
                <Text style={styles.saveButtonText}>Simpan Tentang HMIF</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Reset Section */}
        <View style={styles.section}>
          <View style={styles.dangerZone}>
            <View style={styles.dangerHeader}>
              <Ionicons name="warning" size={24} color="#FF3B30" />
              <Text style={styles.dangerTitle}>Danger Zone</Text>
            </View>
            <Text style={styles.dangerDesc}>
              Reset semua pengaturan ke default. Tindakan ini tidak dapat
              dibatalkan.
            </Text>
            <TouchableOpacity
              style={styles.resetButton}
              onPress={handleReset}
              activeOpacity={0.7}
            >
              <Ionicons name="refresh" size={18} color="#FF3B30" />
              <Text style={styles.resetButtonText}>Reset ke Default</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: "#999",
  },
  content: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: "#000",
    borderWidth: 2,
    borderColor: "#f5f5f5",
  },
  textArea: {
    minHeight: 100,
  },
  inputWithIcon: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 16,
    gap: 10,
    borderWidth: 2,
    borderColor: "#f5f5f5",
  },
  inputFlex: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: "#000",
  },
  switchGroup: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fafafa",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  switchInfo: {
    flex: 1,
    marginRight: 12,
  },
  switchHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#000",
  },
  switchDesc: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },
  dangerZone: {
    backgroundColor: "#FFF5F5",
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#FFE0E0",
  },
  dangerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  dangerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FF3B30",
  },
  dangerDesc: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 16,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#FF3B30",
  },
  resetButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FF3B30",
  },
  bottomSpace: {
    height: 40,
  },
});
