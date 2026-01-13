import { Colors } from "@/constants/Colors";
import { useAuth } from "@/context/AuthContext";
import { getNewsById, News } from "@/services/news.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function NewsDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();

  const [news, setNews] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    loadNews();
  }, [id]);

  const loadNews = async () => {
    try {
      setLoading(true);
      if (typeof id === "string") {
        const data = await getNewsById(id);
        setNews(data);
        setLikeCount(Math.floor(Math.random() * 100) + 10); // Demo like count
      }
    } catch (error) {
      console.error("Error loading news:", error);
      Alert.alert("Error", "Gagal memuat berita");
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!news) return;
    try {
      await Share.share({
        message: `${news.title}\n\n${news.excerpt}\n\nBaca selengkapnya di aplikasi HMIF UMMI`,
        title: news.title,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount((prev) => (isLiked ? prev - 1 : prev + 1));
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
  };

  const handleEdit = () => {
    if (news) {
      router.push({
        pathname: "/(screens)/news-form",
        params: { id: news.id },
      });
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return `${minutes} menit baca`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Memuat berita...</Text>
      </View>
    );
  }

  if (!news) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="newspaper-outline" size={64} color={Colors.textMuted} />
        <Text style={styles.errorText}>Berita tidak ditemukan</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleBookmark}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isBookmarked ? "bookmark" : "bookmark-outline"}
              size={24}
              color={isBookmarked ? Colors.accent : Colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleShare}
            activeOpacity={0.7}
          >
            <Ionicons
              name="share-social-outline"
              size={24}
              color={Colors.primary}
            />
          </TouchableOpacity>
          {user?.role === "admin" && (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={handleEdit}
              activeOpacity={0.7}
            >
              <Ionicons
                name="create-outline"
                size={24}
                color={Colors.primary}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Category Badge */}
        <View style={styles.topSection}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{news.category}</Text>
          </View>
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>{news.title}</Text>
        </View>

        {/* Meta Info */}
        <View style={styles.metaSection}>
          <View style={styles.authorContainer}>
            <View style={styles.authorAvatar}>
              <Ionicons name="person" size={18} color={Colors.white} />
            </View>
            <View style={styles.authorInfo}>
              <Text style={styles.authorName}>{news.author}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.metaText}>
                  {formatDate(news.createdAt)}
                </Text>
                <View style={styles.metaDot} />
                <Text style={styles.metaText}>
                  {getReadingTime(news.content || news.excerpt)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Featured Image */}
        {news.image && (
          <View style={styles.imageContainer}>
            <Image source={{ uri: news.image }} style={styles.image} />
          </View>
        )}

        {/* Content */}
        <View style={styles.contentSection}>
          {/* Excerpt/Summary */}
          <View style={styles.excerptContainer}>
            <Text style={styles.excerpt}>{news.excerpt}</Text>
          </View>

          {/* Main Content */}
          <View style={styles.mainContent}>
            <Text style={styles.contentText}>{news.content}</Text>
          </View>
        </View>

        {/* Action Bar */}
        <View style={styles.actionBar}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleLike}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isLiked ? "heart" : "heart-outline"}
              size={24}
              color={isLiked ? "#EF4444" : Colors.textLight}
            />
            <Text
              style={[
                styles.actionText,
                isLiked && { color: "#EF4444", fontWeight: "700" },
              ]}
            >
              {likeCount}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {}}
            activeOpacity={0.7}
          >
            <Ionicons
              name="chatbubble-outline"
              size={24}
              color={Colors.textLight}
            />
            <Text style={styles.actionText}>Komentar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleShare}
            activeOpacity={0.7}
          >
            <Ionicons
              name="share-social-outline"
              size={24}
              color={Colors.textLight}
            />
            <Text style={styles.actionText}>Bagikan</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleBookmark}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isBookmarked ? "bookmark" : "bookmark-outline"}
              size={24}
              color={isBookmarked ? Colors.accent : Colors.textLight}
            />
          </TouchableOpacity>
        </View>

        {/* Related News */}
        <View style={styles.relatedSection}>
          <Text style={styles.relatedTitle}>Berita Terkait</Text>
          <View style={styles.relatedPlaceholder}>
            <Ionicons
              name="newspaper-outline"
              size={32}
              color={Colors.textMuted}
            />
            <Text style={styles.relatedPlaceholderText}>
              Fitur berita terkait akan segera hadir
            </Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.white,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: Colors.textLight,
    fontWeight: "500",
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textLight,
    fontWeight: "600",
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
  },

  // Content
  scrollView: {
    flex: 1,
  },
  topSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: Colors.accentLight,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.accentDark,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Title
  titleSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.text,
    lineHeight: 38,
    letterSpacing: -0.8,
  },

  // Meta
  metaSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
  },
  authorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  authorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: "500",
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.textMuted,
  },

  // Image
  imageContainer: {
    width: "100%",
    height: width * 0.6,
    backgroundColor: Colors.backgroundDark,
  },
  image: {
    width: "100%",
    height: "100%",
  },

  // Content
  contentSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  excerptContainer: {
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  excerpt: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.textLight,
    lineHeight: 28,
    fontStyle: "italic",
  },
  mainContent: {
    paddingTop: 24,
  },
  contentText: {
    fontSize: 17,
    color: Colors.text,
    lineHeight: 30,
    fontWeight: "400",
  },

  // Tags
  tagsSection: {
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  tagsLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textMuted,
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tag: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: Colors.backgroundDark,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.primary,
  },

  // Action Bar
  actionBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 20,
    marginHorizontal: 20,
    marginTop: 32,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.borderLight,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  actionText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textLight,
  },

  // Related
  relatedSection: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  relatedTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 16,
  },
  relatedPlaceholder: {
    alignItems: "center",
    paddingVertical: 48,
    backgroundColor: Colors.backgroundDark,
    borderRadius: 16,
  },
  relatedPlaceholderText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: "500",
  },
});
