import { Colors } from "@/constants/Colors";
import { useAuth } from "@/context/AuthContext";
import { getAllNews, News } from "@/services/news.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const CATEGORIES = [
  "Semua",
  "Akademik",
  "Kemahasiswaan",
  "Prestasi",
  "Event",
  "Pengumuman",
  "Lainnya",
];

export default function NewsScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [news, setNews] = useState<News[]>([]);
  const [filteredNews, setFilteredNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [likedNews, setLikedNews] = useState<Set<string>>(new Set());
  const [bookmarkedNews, setBookmarkedNews] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadNews();
  }, []);

  useEffect(() => {
    filterNews();
  }, [selectedCategory, news]);

  const loadNews = async () => {
    try {
      setLoading(true);
      const data = await getAllNews();
      setNews(data);
    } catch (error) {
      console.error("Error loading news:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNews();
    setRefreshing(false);
  };

  const filterNews = () => {
    if (selectedCategory === "Semua") {
      setFilteredNews(news);
    } else {
      const filtered = news.filter(
        (item) => item.category === selectedCategory
      );
      setFilteredNews(filtered);
    }
  };

  const handleLike = (newsId: string) => {
    setLikedNews((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(newsId)) {
        newSet.delete(newsId);
      } else {
        newSet.add(newsId);
      }
      return newSet;
    });
  };

  const handleBookmark = (newsId: string) => {
    setBookmarkedNews((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(newsId)) {
        newSet.delete(newsId);
      } else {
        newSet.add(newsId);
      }
      return newSet;
    });
  };

  const handleShare = async (newsItem: News) => {
    try {
      await Share.share({
        message: `${newsItem.title}\n\n${newsItem.excerpt}\n\nBaca selengkapnya di aplikasi HMIF UMMI`,
        title: newsItem.title,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleComment = (newsId: string) => {
    router.push({
      pathname: "/(screens)/news-detail",
      params: { id: newsId },
    });
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (hours < 1) return "Baru saja";
    if (hours < 24) return `${hours} jam lalu`;
    if (days < 7) return `${days} hari lalu`;

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const renderNewsCard = ({ item }: { item: News }) => {
    const isLiked = likedNews.has(item.id);
    const isBookmarked = bookmarkedNews.has(item.id);

    return (
      <TouchableOpacity
        style={styles.newsCard}
        onPress={() =>
          router.push({
            pathname: "/(screens)/news-detail",
            params: { id: item.id },
          })
        }
        activeOpacity={0.95}
      >
        {/* Header: Author & Time */}
        <View style={styles.cardHeader}>
          <View style={styles.authorContainer}>
            <View style={styles.authorAvatar}>
              <Ionicons name="person" size={18} color={Colors.white} />
            </View>
            <View style={styles.authorInfo}>
              <Text style={styles.authorName}>{item.author}</Text>
              <Text style={styles.postTime}>{formatDate(item.createdAt)}</Text>
            </View>
          </View>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{item.category}</Text>
          </View>
        </View>

        {/* Content */}
        <View style={styles.cardContent}>
          <Text style={styles.newsTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.newsExcerpt} numberOfLines={3}>
            {item.excerpt}
          </Text>
        </View>

        {/* Image */}
        {item.image && (
          <View style={styles.imageContainer}>
            <Image source={{ uri: item.image }} style={styles.newsImage} />
          </View>
        )}

        {/* Actions Bar (Twitter-style) */}
        <View style={styles.actionsBar}>
          {/* Comment */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleComment(item.id)}
            activeOpacity={0.7}
          >
            <Ionicons
              name="chatbubble-outline"
              size={20}
              color={Colors.textLight}
            />
            <Text style={styles.actionText}>{item.views || 0}</Text>
          </TouchableOpacity>

          {/* Like */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleLike(item.id)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isLiked ? "heart" : "heart-outline"}
              size={20}
              color={isLiked ? "#EF4444" : Colors.textLight}
            />
            <Text
              style={[
                styles.actionText,
                isLiked && { color: "#EF4444", fontWeight: "600" },
              ]}
            >
              {isLiked ? "Disukai" : "Suka"}
            </Text>
          </TouchableOpacity>

          {/* Share */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleShare(item)}
            activeOpacity={0.7}
          >
            <Ionicons
              name="share-social-outline"
              size={20}
              color={Colors.textLight}
            />
            <Text style={styles.actionText}>Bagikan</Text>
          </TouchableOpacity>

          {/* Bookmark */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleBookmark(item.id)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isBookmarked ? "bookmark" : "bookmark-outline"}
              size={20}
              color={isBookmarked ? Colors.accent : Colors.textLight}
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Memuat berita...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerIconContainer}>
            <Ionicons name="newspaper" size={24} color={Colors.primary} />
          </View>
          <Text style={styles.headerTitle}>Berita HMIF</Text>
        </View>
        {user?.role === "admin" && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push("/(screens)/news-form")}
            activeOpacity={0.7}
          >
            <Ionicons name="add" size={24} color={Colors.white} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter */}
      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.filterChip,
                selectedCategory === category && styles.filterChipActive,
              ]}
              onPress={() => setSelectedCategory(category)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedCategory === category && styles.filterChipTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* News Feed */}
      <FlatList
        data={filteredNews}
        renderItem={renderNewsCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons
                name="newspaper-outline"
                size={64}
                color={Colors.textMuted}
              />
            </View>
            <Text style={styles.emptyTitle}>Belum Ada Berita</Text>
            <Text style={styles.emptySubtitle}>
              {selectedCategory === "Semua"
                ? "Belum ada berita yang dipublikasikan"
                : `Belum ada berita di kategori ${selectedCategory}`}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: Colors.textLight,
    fontWeight: "500",
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.accent,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },

  // Filter
  filterSection: {
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  filterContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: Colors.backgroundDark,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textLight,
  },
  filterChipTextActive: {
    color: Colors.white,
  },

  // List
  listContent: {
    paddingVertical: 8,
  },
  separator: {
    height: 8,
    backgroundColor: Colors.backgroundDark,
  },

  // News Card
  newsCard: {
    backgroundColor: Colors.white,
    borderBottomWidth: 8,
    borderBottomColor: Colors.backgroundDark,
  },

  // Card Header
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingBottom: 12,
  },
  authorContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  authorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  authorInfo: {
    flex: 1,
  },
  authorName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },
  postTime: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
    fontWeight: "500",
  },
  categoryBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: Colors.accentLight,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.accentDark,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Card Content
  cardContent: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  newsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    lineHeight: 26,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  newsExcerpt: {
    fontSize: 15,
    color: Colors.textLight,
    lineHeight: 22,
  },

  // Image
  imageContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  newsImage: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    backgroundColor: Colors.backgroundDark,
  },

  // Actions Bar (Twitter-style)
  actionsBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textLight,
  },

  // Empty State
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: Colors.textLight,
    textAlign: "center",
    lineHeight: 22,
  },
});
