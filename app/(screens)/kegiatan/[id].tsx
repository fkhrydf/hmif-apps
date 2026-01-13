import { useAuth } from "@/context/AuthContext";
import {
  Kegiatan,
  getKegiatanById,
  registerToKegiatan,
} from "@/services/kegiatan.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function KegiatanDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const [kegiatan, setKegiatan] = useState<Kegiatan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadKegiatan();
  }, [id]);

  const loadKegiatan = async () => {
    try {
      setLoading(true);
      const data = await getKegiatanById(id as string);
      setKegiatan(data);
    } catch (error) {
      console.error("Error loading kegiatan:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!kegiatan) return;

    try {
      await Share.share({
        message: `${kegiatan.title}\n\n${
          kegiatan.description
        }\n\n📅 ${formatDate(kegiatan.date)}\n📍 ${
          kegiatan.location
        }\n\n- HMIF UMMI`,
        title: kegiatan.title,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleRegister = async () => {
    if (!kegiatan) return;

    if (kegiatan.participants >= kegiatan.maxParticipants) {
      Alert.alert("Pendaftaran Penuh", "Maaf, kuota peserta sudah penuh.");
      return;
    }

    Alert.alert(
      "Konfirmasi Pendaftaran",
      `Apakah Anda yakin ingin mendaftar ke kegiatan "${kegiatan.title}"?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Daftar",
          onPress: async () => {
            try {
              await registerToKegiatan(kegiatan.id);
              Alert.alert("Berhasil!", "Anda telah terdaftar ke kegiatan ini.");
              loadKegiatan();
            } catch (error: any) {
              Alert.alert("Error", error.message);
            }
          },
        },
      ]
    );
  };

  const handleOpenLink = (url: string) => {
    if (url) {
      Linking.openURL(url);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "mendatang":
        return "#007AFF";
      case "berlangsung":
        return "#00C853";
      case "selesai":
        return "#666";
      default:
        return "#666";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "mendatang":
        return "Akan Datang";
      case "berlangsung":
        return "Sedang Berlangsung";
      case "selesai":
        return "Selesai";
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (timeString: string) => {
    return timeString.substring(0, 5); // HH:MM
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000" />
          <Text style={styles.loadingText}>Memuat kegiatan...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!kegiatan) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#ccc" />
          <Text style={styles.errorText}>Kegiatan tidak ditemukan</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isFull = kegiatan.participants >= kegiatan.maxParticipants;
  const isCompleted = kegiatan.status === "selesai";
  const canRegister = !isFull && !isCompleted;

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerButton}
          onPress={handleShare}
          activeOpacity={0.7}
        >
          <Ionicons name="share-outline" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Featured Image */}
        <Image source={{ uri: kegiatan.image }} style={styles.featuredImage} />

        {/* Content */}
        <View style={styles.contentContainer}>
          {/* Status Badge */}
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(kegiatan.status) },
            ]}
          >
            <Text style={styles.statusText}>
              {getStatusLabel(kegiatan.status)}
            </Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>{kegiatan.title}</Text>

          {/* Quick Info Cards */}
          <View style={styles.quickInfoContainer}>
            <View style={styles.quickInfoCard}>
              <View
                style={[styles.quickInfoIcon, { backgroundColor: "#E3F2FD" }]}
              >
                <Ionicons name="calendar" size={20} color="#007AFF" />
              </View>
              <View style={styles.quickInfoText}>
                <Text style={styles.quickInfoLabel}>Tanggal</Text>
                <Text style={styles.quickInfoValue}>
                  {formatDate(kegiatan.date)}
                </Text>
              </View>
            </View>

            <View style={styles.quickInfoCard}>
              <View
                style={[styles.quickInfoIcon, { backgroundColor: "#E8F5E9" }]}
              >
                <Ionicons name="time" size={20} color="#00C853" />
              </View>
              <View style={styles.quickInfoText}>
                <Text style={styles.quickInfoLabel}>Waktu</Text>
                <Text style={styles.quickInfoValue}>
                  {formatTime(kegiatan.time)}
                </Text>
              </View>
            </View>

            <View style={styles.quickInfoCard}>
              <View
                style={[styles.quickInfoIcon, { backgroundColor: "#FFF3E0" }]}
              >
                <Ionicons name="location" size={20} color="#FF9500" />
              </View>
              <View style={styles.quickInfoText}>
                <Text style={styles.quickInfoLabel}>Lokasi</Text>
                <Text style={styles.quickInfoValue} numberOfLines={1}>
                  {kegiatan.location}
                </Text>
              </View>
            </View>

            <View style={styles.quickInfoCard}>
              <View
                style={[styles.quickInfoIcon, { backgroundColor: "#F3E5F5" }]}
              >
                <Ionicons name="people" size={20} color="#9C27B0" />
              </View>
              <View style={styles.quickInfoText}>
                <Text style={styles.quickInfoLabel}>Peserta</Text>
                <Text style={styles.quickInfoValue}>
                  {kegiatan.participants}/{kegiatan.maxParticipants}
                </Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="document-text" size={20} color="#000" />
              <Text style={styles.sectionTitle}>Deskripsi</Text>
            </View>
            <Text style={styles.description}>{kegiatan.description}</Text>
          </View>

          {/* Organizer */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="briefcase" size={20} color="#000" />
              <Text style={styles.sectionTitle}>Penyelenggara</Text>
            </View>
            <View style={styles.organizerCard}>
              <Ionicons name="business" size={24} color="#007AFF" />
              <Text style={styles.organizerText}>{kegiatan.organizer}</Text>
            </View>
          </View>

          {/* Registration Link */}
          {kegiatan.registrationLink && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="link" size={20} color="#000" />
                <Text style={styles.sectionTitle}>Link Pendaftaran</Text>
              </View>
              <TouchableOpacity
                style={styles.linkCard}
                onPress={() => handleOpenLink(kegiatan.registrationLink!)}
                activeOpacity={0.7}
              >
                <Ionicons name="globe" size={20} color="#007AFF" />
                <Text style={styles.linkText} numberOfLines={1}>
                  {kegiatan.registrationLink}
                </Text>
                <Ionicons name="open-outline" size={18} color="#007AFF" />
              </TouchableOpacity>
            </View>
          )}

          {/* Progress Bar */}
          <View style={styles.section}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Kuota Peserta</Text>
              <Text style={styles.progressValue}>
                {Math.round(
                  (kegiatan.participants / kegiatan.maxParticipants) * 100
                )}
                %
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${
                      (kegiatan.participants / kegiatan.maxParticipants) * 100
                    }%`,
                    backgroundColor: isFull ? "#FF3B30" : "#00C853",
                  },
                ]}
              />
            </View>
            <Text style={styles.progressSubtext}>
              {kegiatan.maxParticipants - kegiatan.participants} slot tersisa
            </Text>
          </View>

          {/* Info Footer */}
          <View style={styles.infoFooter}>
            <Ionicons name="information-circle" size={20} color="#007AFF" />
            <Text style={styles.infoFooterText}>
              Pastikan Anda membaca deskripsi dengan teliti sebelum mendaftar
            </Text>
          </View>
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* Register Button */}
      {!isCompleted && (
        <View style={styles.registerContainer}>
          <TouchableOpacity
            style={[
              styles.registerButton,
              (!canRegister || isCompleted) && styles.registerButtonDisabled,
            ]}
            onPress={handleRegister}
            disabled={!canRegister || isCompleted}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isFull ? "close-circle" : "checkmark-circle"}
              size={20}
              color="#fff"
            />
            <Text style={styles.registerButtonText}>
              {isFull ? "Pendaftaran Penuh" : "Daftar Sekarang"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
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
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#666",
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: "#000",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
  },
  featuredImage: {
    width: "100%",
    height: 280,
    backgroundColor: "#e0e0e0",
  },
  contentContainer: {
    padding: 24,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#000",
    lineHeight: 34,
    marginBottom: 24,
    letterSpacing: -0.5,
  },
  quickInfoContainer: {
    gap: 12,
    marginBottom: 32,
  },
  quickInfoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fafafa",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  quickInfoIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  quickInfoText: {
    flex: 1,
  },
  quickInfoLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 2,
    fontWeight: "500",
  },
  quickInfoValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#000",
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },
  description: {
    fontSize: 15,
    color: "#333",
    lineHeight: 24,
  },
  organizerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#E3F2FD",
    padding: 16,
    borderRadius: 12,
  },
  organizerText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#007AFF",
    flex: 1,
  },
  linkCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fafafa",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#007AFF",
  },
  linkText: {
    flex: 1,
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "600",
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  progressValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000",
  },
  progressBar: {
    height: 8,
    backgroundColor: "#f0f0f0",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressSubtext: {
    fontSize: 12,
    color: "#666",
  },
  infoFooter: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#E3F2FD",
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  infoFooterText: {
    flex: 1,
    fontSize: 13,
    color: "#007AFF",
    lineHeight: 18,
  },
  registerContainer: {
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    backgroundColor: "#fff",
  },
  registerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#00C853",
    paddingVertical: 16,
    borderRadius: 12,
  },
  registerButtonDisabled: {
    backgroundColor: "#ccc",
  },
  registerButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
  bottomSpace: {
    height: 20,
  },
});
