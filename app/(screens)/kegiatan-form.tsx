import { useAuth } from "@/context/AuthContext";
import {
  createKegiatan,
  getKegiatanById,
  updateKegiatan,
  uploadKegiatanImage,
} from "@/services/kegiatan.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CATEGORIES = [
  "Seminar",
  "Workshop",
  "Webinar",
  "Kompetisi",
  "Pelatihan",
  "Lainnya",
];

const STATUS_OPTIONS = [
  { value: "mendatang", label: "Mendatang" },
  { value: "berlangsung", label: "Berlangsung" },
  { value: "selesai", label: "Selesai" },
] as const;

export default function KegiatanFormScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const kegiatanId = params.id as string | undefined;

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState<Date>(new Date());
  const [time, setTime] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [imageUri, setImageUri] = useState<string | undefined>(undefined);
  const [imageChanged, setImageChanged] = useState(false);
  const [status, setStatus] = useState<"mendatang" | "berlangsung" | "selesai">(
    "mendatang"
  );
  const [maxParticipants, setMaxParticipants] = useState("");

  useEffect(() => {
    if (kegiatanId) {
      loadKegiatan();
    }
  }, [kegiatanId]);

  const loadKegiatan = async () => {
    if (!kegiatanId) return;

    try {
      setLoading(true);
      console.log("🔵 Loading kegiatan for edit:", kegiatanId);

      const data = await getKegiatanById(kegiatanId);

      if (!data) {
        console.log("❌ Kegiatan not found");
        Alert.alert("Error", "Kegiatan tidak ditemukan");
        router.back();
        return;
      }

      console.log("✅ Kegiatan loaded:", data);

      // Populate form
      setTitle(data.title || "");
      setDescription(data.description || "");

      // Parse date
      if (data.date) {
        const parsedDate = new Date(data.date);
        if (!isNaN(parsedDate.getTime())) {
          setDate(parsedDate);
        }
      }

      // Parse time
      if (data.time) {
        const [hours, minutes] = data.time.split(":");
        const timeDate = new Date();
        timeDate.setHours(parseInt(hours) || 0);
        timeDate.setMinutes(parseInt(minutes) || 0);
        setTime(timeDate);
      }

      setLocation(data.location || "");
      setCategory(data.category || "");
      setStatus(data.status || "mendatang");
      setMaxParticipants(data.maxParticipants?.toString() || "");

      if (data.image) {
        setImageUri(data.image);
        console.log("✅ Image loaded:", data.image);
      }
    } catch (error) {
      console.error("❌ Error loading kegiatan:", error);
      Alert.alert("Error", "Gagal memuat data kegiatan. Silakan coba lagi.");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      console.log("🔵 Opening image picker...");

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      console.log("🔵 Picker result:", result);

      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        console.log("✅ Image selected:", uri);
        setImageUri(uri);
        setImageChanged(true);
      }
    } catch (error) {
      console.error("❌ Error picking image:", error);
      Alert.alert("Error", "Gagal memilih gambar");
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === "android") {
      setShowTimePicker(false);
    }
    if (selectedTime) {
      setTime(selectedTime);
    }
  };

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const formatDisplayDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return date.toLocaleDateString("id-ID", options);
  };

  const formatDisplayTime = (time: Date) => {
    const hours = String(time.getHours()).padStart(2, "0");
    const minutes = String(time.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes} WIB`;
  };

  const handleSubmit = async () => {
    // Validation
    if (!title.trim()) {
      Alert.alert("Error", "Judul harus diisi");
      return;
    }

    if (!location.trim()) {
      Alert.alert("Error", "Lokasi harus diisi");
      return;
    }

    if (!category) {
      Alert.alert("Error", "Kategori harus dipilih");
      return;
    }

    if (!description.trim()) {
      Alert.alert("Error", "Deskripsi harus diisi");
      return;
    }

    try {
      setUploading(true);

      let imageUrl = imageUri;

      // Upload new image if changed
      if (imageChanged && imageUri && !imageUri.startsWith("http")) {
        console.log("🔵 Uploading new image...");
        try {
          imageUrl = await uploadKegiatanImage(imageUri);
          console.log("✅ Image uploaded:", imageUrl);
        } catch (error) {
          console.error("❌ Image upload failed:", error);
          Alert.alert("Error", "Gagal mengupload gambar");
          setUploading(false);
          return;
        }
      }

      const kegiatanData = {
        title: String(title).trim(),
        description: String(description).trim(),
        date: formatDate(date),
        time: formatDisplayTime(time),
        location: String(location).trim(),
        category: String(category),
        image: imageUrl,
        status: status,
        maxParticipants: maxParticipants
          ? parseInt(maxParticipants)
          : undefined,
        createdBy: user?.uid || "unknown",
      };

      console.log("🔵 Kegiatan data to save:", kegiatanData);

      if (kegiatanId) {
        await updateKegiatan(kegiatanId, kegiatanData);
        Alert.alert("Berhasil", "Kegiatan berhasil diupdate");
      } else {
        const newId = await createKegiatan(kegiatanData);
        console.log("✅ Kegiatan created with ID:", newId);
        Alert.alert("Berhasil", "Kegiatan berhasil dibuat");
      }

      router.back();
    } catch (error) {
      console.error("❌ Error saving kegiatan:", error);
      Alert.alert("Error", "Gagal menyimpan kegiatan. Silakan coba lagi.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>Memuat data...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: kegiatanId ? "Edit Kegiatan" : "Buat Kegiatan",
          headerStyle: { backgroundColor: "#fff" },
          headerTintColor: "#000",
          headerTitleStyle: { fontWeight: "700" },
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Image Picker */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Gambar Kegiatan</Text>

            <TouchableOpacity
              style={styles.imagePicker}
              onPress={pickImage}
              disabled={uploading}
              activeOpacity={0.7}
            >
              {imageUri ? (
                <View style={styles.imagePreviewContainer}>
                  <Image
                    source={{ uri: imageUri }}
                    style={styles.imagePreview}
                  />
                  <View style={styles.imageOverlay}>
                    <Ionicons name="camera" size={24} color="#fff" />
                    <Text style={styles.imageOverlayText}>Ganti Gambar</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.imagePickerContent}>
                  <Ionicons name="image-outline" size={48} color="#BDBDBD" />
                  <Text style={styles.imagePickerText}>Pilih Gambar</Text>
                  <Text style={styles.imagePickerHint}>
                    Tap untuk upload gambar kegiatan
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Title */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Judul Kegiatan <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan judul kegiatan"
              value={title}
              onChangeText={setTitle}
              editable={!uploading}
              placeholderTextColor="#C7C7CC"
            />
          </View>

          {/* Category */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Kategori <Text style={styles.required}>*</Text>
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipContainer}
            >
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, category === cat && styles.chipActive]}
                  onPress={() => setCategory(cat)}
                  disabled={uploading}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      category === cat && styles.chipTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Date Picker Button */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Tanggal <Text style={styles.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowDatePicker(true)}
              disabled={uploading}
              activeOpacity={0.7}
            >
              <Ionicons name="calendar-outline" size={20} color="#000" />
              <Text style={styles.dateTimeButtonText}>
                {formatDisplayDate(date)}
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#BDBDBD" />
            </TouchableOpacity>
          </View>

          {/* Time Picker Button */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Waktu <Text style={styles.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dateTimeButton}
              onPress={() => setShowTimePicker(true)}
              disabled={uploading}
              activeOpacity={0.7}
            >
              <Ionicons name="time-outline" size={20} color="#000" />
              <Text style={styles.dateTimeButtonText}>
                {formatDisplayTime(time)}
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#BDBDBD" />
            </TouchableOpacity>
          </View>

          {/* Location */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Lokasi <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan lokasi kegiatan"
              value={location}
              onChangeText={setLocation}
              editable={!uploading}
              placeholderTextColor="#C7C7CC"
            />
          </View>

          {/* Status */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Status</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipContainer}
            >
              {STATUS_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.chip,
                    status === opt.value && styles.chipActive,
                  ]}
                  onPress={() => setStatus(opt.value)}
                  disabled={uploading}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      status === opt.value && styles.chipTextActive,
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Max Participants */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Maksimal Peserta</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: 50"
              value={maxParticipants}
              onChangeText={setMaxParticipants}
              keyboardType="numeric"
              editable={!uploading}
              placeholderTextColor="#C7C7CC"
            />
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Deskripsi <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Masukkan deskripsi kegiatan"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              editable={!uploading}
              placeholderTextColor="#C7C7CC"
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, uploading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={uploading}
            activeOpacity={0.8}
          >
            {uploading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.submitButtonText}>
                {kegiatanId ? "Update Kegiatan" : "Buat Kegiatan"}
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date Picker Modal */}
      <Modal
        visible={showDatePicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowDatePicker(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.pickerHeader}>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Text style={styles.pickerCancel}>Batal</Text>
              </TouchableOpacity>
              <Text style={styles.pickerTitle}>Pilih Tanggal</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Text style={styles.pickerDone}>Selesai</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={date}
              mode="date"
              display="spinner"
              onChange={onDateChange}
              minimumDate={new Date()}
              textColor="#000000"
            />
          </View>
        </View>
      </Modal>

      {/* Time Picker Modal */}
      <Modal
        visible={showTimePicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTimePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setShowTimePicker(false)}
          />
          <View style={styles.modalContent}>
            <View style={styles.pickerHeader}>
              <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                <Text style={styles.pickerCancel}>Batal</Text>
              </TouchableOpacity>
              <Text style={styles.pickerTitle}>Pilih Waktu</Text>
              <TouchableOpacity onPress={() => setShowTimePicker(false)}>
                <Text style={styles.pickerDone}>Selesai</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={time}
              mode="time"
              display="spinner"
              onChange={onTimeChange}
              is24Hour={true}
              textColor="#000000"
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: "#666",
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },

  // Input Group
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 8,
  },
  required: {
    color: "#F44336",
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    fontSize: 15,
    color: "#000",
    borderWidth: 1,
    borderColor: "#E5E5EA",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textArea: {
    height: 120,
    paddingTop: 14,
    paddingBottom: 14,
  },

  // Date/Time Button
  dateTimeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  dateTimeButtonText: {
    flex: 1,
    fontSize: 15,
    color: "#000",
    fontWeight: "600",
  },

  // Image Picker
  imagePicker: {
    height: 200,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#E5E5EA",
    borderStyle: "dashed",
  },
  imagePreviewContainer: {
    width: "100%",
    height: "100%",
    position: "relative",
  },
  imagePreview: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    padding: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  imageOverlayText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  imagePickerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imagePickerText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginTop: 12,
  },
  imagePickerHint: {
    fontSize: 13,
    color: "#BDBDBD",
    marginTop: 4,
  },

  // Chips
  chipContainer: {
    flexDirection: "row",
    gap: 8,
  },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E5EA",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  chipActive: {
    backgroundColor: "#000",
    borderColor: "#000",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  chipTextActive: {
    color: "#fff",
  },

  // Submit Button
  submitButton: {
    backgroundColor: "#000",
    height: 52,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalBackdrop: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Platform.OS === "ios" ? 34 : 20,
  },
  pickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E5E5EA",
    backgroundColor: "#F9F9F9",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  pickerTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#000",
  },
  pickerCancel: {
    fontSize: 17,
    color: "#007AFF",
  },
  pickerDone: {
    fontSize: 17,
    fontWeight: "600",
    color: "#007AFF",
  },
});
