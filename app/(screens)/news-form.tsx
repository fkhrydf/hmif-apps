import { useAuth } from "@/context/AuthContext";
import {
  createNews,
  getNewsById,
  NEWS_CATEGORIES,
  updateNews,
  uploadNewsImage,
} from "@/services/news.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NewsFormScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const newsId = params.id as string;

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState(NEWS_CATEGORIES[0]);
  const [image, setImage] = useState("");
  const [imageUri, setImageUri] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);

  useEffect(() => {
    if (newsId) {
      loadNews();
    }
  }, [newsId]);

  const loadNews = async () => {
    try {
      setInitialLoading(true);
      const news = await getNewsById(newsId);
      if (news) {
        setTitle(news.title);
        setExcerpt(news.excerpt);
        setContent(news.content);
        setCategory(news.category);
        setImage(news.image);
      }
    } catch (error) {
      Alert.alert("Error", "Gagal memuat berita");
      router.back();
    } finally {
      setInitialLoading(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Error", "Izin akses galeri diperlukan");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !excerpt.trim() || !content.trim()) {
      Alert.alert("Error", "Judul, excerpt, dan konten harus diisi");
      return;
    }

    if (!image && !imageUri) {
      Alert.alert("Error", "Gambar harus dipilih");
      return;
    }

    try {
      setLoading(true);

      let imageUrl = image;
      if (imageUri) {
        imageUrl = await uploadNewsImage(imageUri);
      }

      const newsData = {
        title: title.trim(),
        excerpt: excerpt.trim(),
        content: content.trim(),
        category,
        image: imageUrl,
        author: user?.name || "Admin",
        authorId: user?.uid || "",
        published: true,
      };

      if (newsId) {
        await updateNews(newsId, newsData);
        Alert.alert("Berhasil", "Berita berhasil diupdate");
      } else {
        await createNews(newsData);
        Alert.alert("Berhasil", "Berita berhasil dibuat");
      }

      router.back();
    } catch (error) {
      console.error("Error saving news:", error);
      Alert.alert("Error", "Gagal menyimpan berita");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>Memuat data...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <Stack.Screen
        options={{
          title: newsId ? "Edit Berita" : "Buat Berita",
          headerStyle: { backgroundColor: "#fff" },
          headerTintColor: "#000",
          headerTitleStyle: { fontWeight: "700", fontSize: 18 },
          headerShadowVisible: true,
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
          <View style={styles.section}>
            <Text style={styles.label}>
              Gambar <Text style={styles.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.imagePicker}
              onPress={pickImage}
              activeOpacity={0.7}
              disabled={loading}
            >
              {imageUri || image ? (
                <Image
                  source={{ uri: imageUri || image }}
                  style={styles.imagePreview}
                />
              ) : (
                <View style={styles.imagePickerPlaceholder}>
                  <Ionicons name="image" size={48} color="#BDBDBD" />
                  <Text style={styles.imagePickerText}>Pilih Gambar</Text>
                  <Text style={styles.imagePickerHint}>16:9 ratio</Text>
                </View>
              )}
              {(imageUri || image) && (
                <View style={styles.imageOverlay}>
                  <Ionicons name="camera" size={24} color="#fff" />
                  <Text style={styles.imageOverlayText}>Ganti Gambar</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Title */}
          <View style={styles.section}>
            <Text style={styles.label}>
              Judul <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan judul berita"
              value={title}
              onChangeText={setTitle}
              editable={!loading}
              placeholderTextColor="#BDBDBD"
            />
          </View>

          {/* Category */}
          <View style={styles.section}>
            <Text style={styles.label}>
              Kategori <Text style={styles.required}>*</Text>
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryContainer}
            >
              {NEWS_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    category === cat && styles.categoryChipActive,
                  ]}
                  onPress={() => setCategory(cat)}
                  activeOpacity={0.7}
                  disabled={loading}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      category === cat && styles.categoryChipTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Excerpt */}
          <View style={styles.section}>
            <Text style={styles.label}>
              Ringkasan <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Tulis ringkasan singkat berita (2-3 kalimat)"
              value={excerpt}
              onChangeText={setExcerpt}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              editable={!loading}
              placeholderTextColor="#BDBDBD"
            />
            <Text style={styles.charCount}>{excerpt.length}/200</Text>
          </View>

          {/* Content */}
          <View style={styles.section}>
            <Text style={styles.label}>
              Konten <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textAreaLarge]}
              placeholder="Tulis konten lengkap berita di sini..."
              value={content}
              onChangeText={setContent}
              multiline
              numberOfLines={10}
              textAlignVertical="top"
              editable={!loading}
              placeholderTextColor="#BDBDBD"
            />
            <Text style={styles.charCount}>{content.length} karakter</Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              loading && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="checkmark" size={20} color="#fff" />
                <Text style={styles.submitButtonText}>
                  {newsId ? "Update Berita" : "Publikasikan"}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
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
    fontWeight: "500",
  },

  // Section
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
    marginBottom: 10,
  },
  required: {
    color: "#F44336",
  },

  // Image Picker
  imagePicker: {
    width: "100%",
    height: 200,
    borderRadius: 16,
    backgroundColor: "#fff",
    overflow: "hidden",
    position: "relative",
    borderWidth: 2,
    borderColor: "#E5E5EA",
    borderStyle: "dashed",
  },
  imagePickerPlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imagePickerText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
    marginTop: 12,
  },
  imagePickerHint: {
    fontSize: 13,
    color: "#BDBDBD",
    marginTop: 4,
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
    paddingVertical: 12,
    alignItems: "center",
    gap: 4,
  },
  imageOverlayText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },

  // Input
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: "#000",
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  textArea: {
    minHeight: 80,
    paddingTop: 14,
  },
  textAreaLarge: {
    minHeight: 200,
    paddingTop: 14,
  },
  charCount: {
    fontSize: 12,
    color: "#BDBDBD",
    marginTop: 6,
    textAlign: "right",
  },

  // Category
  categoryContainer: {
    flexDirection: "row",
    gap: 8,
  },
  categoryChip: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  categoryChipActive: {
    backgroundColor: "#000",
    borderColor: "#000",
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  categoryChipTextActive: {
    color: "#fff",
  },

  // Submit Button
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#000",
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 0.3,
  },
});
