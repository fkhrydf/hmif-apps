import { Colors } from "@/constants/Colors";
import { useAuth } from "@/context/AuthContext";
import { getAllKegiatan, Kegiatan } from "@/services/kegiatan.service";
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

const FILTERS = [
  { id: "all", label: "Semua", type: "status" },
  { id: "upcoming", label: "Akan Datang", type: "status" },
  { id: "ongoing", label: "Berlangsung", type: "status" },
  { id: "finished", label: "Selesai", type: "status" },
  { id: "workshop", label: "Workshop", type: "category" },
  { id: "seminar", label: "Seminar", type: "category" },
  { id: "kompetisi", label: "Kompetisi", type: "category" },
  { id: "webinar", label: "Webinar", type: "category" },
  { id: "rapat", label: "Rapat", type: "category" },
  { id: "lainnya", label: "Lainnya", type: "category" },
];

export default function ListKegiatanScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [filteredKegiatan, setFilteredKegiatan] = useState<Kegiatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [registeredEvents, setRegisteredEvents] = useState<Set<string>>(
    new Set()
  );
  const [favoriteEvents, setFavoriteEvents] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadKegiatan();
  }, []);

  useEffect(() => {
    filterKegiatan();
  }, [selectedFilter, kegiatan]);

  const loadKegiatan = async () => {
    try {
      setLoading(true);
      const data = await getAllKegiatan();
      setKegiatan(data);
    } catch (error) {
      console.error("Error loading kegiatan:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadKegiatan();
    setRefreshing(false);
  };

  const filterKegiatan = () => {
    let filtered = kegiatan;
    const now = new Date();

    // Apply filter
    if (selectedFilter === "all") {
      filtered = kegiatan;
    } else if (selectedFilter === "upcoming") {
      filtered = kegiatan.filter((item) => {
        if (!item.date) return false;
        return new Date(item.date) > now;
      });
    } else if (selectedFilter === "ongoing") {
      filtered = kegiatan.filter((item) => {
        if (!item.date) return false;
        const eventDate = new Date(item.date);
        const eventEnd = new Date(eventDate);
        eventEnd.setHours(23, 59, 59);
        return eventDate <= now && now <= eventEnd;
      });
    } else if (selectedFilter === "finished") {
      filtered = kegiatan.filter((item) => {
        if (!item.date) return false;
        return new Date(item.date) < now;
      });
    } else {
      // Category filter
      filtered = kegiatan.filter(
        (item) => item.category?.toLowerCase() === selectedFilter.toLowerCase()
      );
    }

    setFilteredKegiatan(filtered);
  };

  const getEventStatus = (date: Date | undefined) => {
    if (!date) return { label: "Unknown", color: Colors.textMuted };

    const now = new Date();
    const eventDate = new Date(date);
    const eventEnd = new Date(eventDate);
    eventEnd.setHours(23, 59, 59);

    if (eventDate > now) {
      return { label: "Akan Datang", color: "#3B82F6" };
    } else if (eventDate <= now && now <= eventEnd) {
      return { label: "Berlangsung", color: "#10B981" };
    } else {
      return { label: "Selesai", color: Colors.textMuted };
    }
  };

  const getDaysUntil = (date: Date | undefined) => {
    if (!date) return null;

    const now = new Date();
    const eventDate = new Date(date);
    const diffTime = eventDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return null;
    if (diffDays === 0) return "Hari ini";
    if (diffDays === 1) return "Besok";
    return `${diffDays} hari lagi`;
  };

  const handleRegister = (eventId: string) => {
    setRegisteredEvents((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(eventId)) {
        newSet.delete(eventId);
      } else {
        newSet.add(eventId);
      }
      return newSet;
    });
  };

  const handleFavorite = (eventId: string) => {
    setFavoriteEvents((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(eventId)) {
        newSet.delete(eventId);
      } else {
        newSet.add(eventId);
      }
      return newSet;
    });
  };

  const handleShare = async (item: Kegiatan) => {
    try {
      await Share.share({
        message: `${item.title}\n📅 ${
          item.date ? new Date(item.date).toLocaleDateString("id-ID") : "-"
        }\n📍 ${item.location}\n\nDaftar sekarang di aplikasi HMIF UMMI!`,
        title: item.title,
      });
    } catch (error) {
      console.error("Error sharing:", error);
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

  const renderEventCard = ({ item }: { item: Kegiatan }) => {
    const status = getEventStatus(item.date ? new Date(item.date) : undefined);
    const daysUntil = getDaysUntil(item.date ? new Date(item.date) : undefined);
    const isRegistered = registeredEvents.has(item.id);
    const isFavorite = favoriteEvents.has(item.id);

    return (
      <TouchableOpacity
        style={styles.eventCard}
        onPress={() =>
          router.push({
            pathname: "/(screens)/kegiatan-detail",
            params: { id: item.id },
          })
        }
        activeOpacity={0.95}
      >
        {/* Image Header */}
        {item.image ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: item.image }} style={styles.eventImage} />
            <View style={styles.imageOverlay}>
              <View style={styles.imageBadges}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>
                    {item.category || "LAINNYA"}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: status.color },
                  ]}
                >
                  <View style={styles.statusDot} />
                  <Text style={styles.statusBadgeText}>{status.label}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.favoriteButton}
                onPress={(e) => {
                  e.stopPropagation();
                  handleFavorite(item.id);
                }}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={24}
                  color={isFavorite ? "#EF4444" : Colors.white}
                />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons
              name="calendar-outline"
              size={48}
              color={Colors.textMuted}
            />
          </View>
        )}

        {/* Content */}
        <View style={styles.cardContent}>
          {/* Title */}
          <Text style={styles.eventTitle} numberOfLines={2}>
            {item.title}
          </Text>

          {/* Date & Countdown */}
          <View style={styles.dateRow}>
            <View style={styles.dateInfo}>
              <Ionicons
                name="calendar-outline"
                size={16}
                color={Colors.primary}
              />
              <Text style={styles.dateText}>
                {item.date ? formatDate(new Date(item.date)) : "TBA"}
              </Text>
            </View>
            {daysUntil && (
              <View style={styles.countdownBadge}>
                <Ionicons name="time-outline" size={12} color={Colors.accent} />
                <Text style={styles.countdownText}>{daysUntil}</Text>
              </View>
            )}
          </View>

          {/* Time & Location */}
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons
                name="time-outline"
                size={16}
                color={Colors.textLight}
              />
              <Text style={styles.infoText}>{item.time || "TBA"}</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons
                name="location-outline"
                size={16}
                color={Colors.textLight}
              />
              <Text style={styles.infoText} numberOfLines={1}>
                {item.location}
              </Text>
            </View>
          </View>

          {/* Participants */}
          <View style={styles.participantsRow}>
            <View style={styles.avatarStack}>
              {[1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={[styles.participantAvatar, { left: i * 20 }]}
                >
                  <Ionicons name="person" size={14} color={Colors.white} />
                </View>
              ))}
            </View>
            <Text style={styles.participantsText}>24+ terdaftar</Text>
          </View>

          {/* Actions */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[
                styles.registerButton,
                isRegistered && styles.registerButtonActive,
              ]}
              onPress={(e) => {
                e.stopPropagation();
                handleRegister(item.id);
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isRegistered ? "checkmark-circle" : "person-add"}
                size={18}
                color={isRegistered ? Colors.white : Colors.primary}
              />
              <Text
                style={[
                  styles.registerButtonText,
                  isRegistered && styles.registerButtonTextActive,
                ]}
              >
                {isRegistered ? "Terdaftar" : "Daftar"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.shareButton}
              onPress={(e) => {
                e.stopPropagation();
                handleShare(item);
              }}
              activeOpacity={0.7}
            >
              <Ionicons
                name="share-social-outline"
                size={20}
                color={Colors.textLight}
              />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Memuat kegiatan...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.headerIconContainer}>
            <Ionicons name="calendar" size={24} color={Colors.primary} />
          </View>
          <Text style={styles.headerTitle}>Kegiatan</Text>
        </View>
        {user?.role === "admin" && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push("/(screens)/kegiatan-form" as any)}
            activeOpacity={0.7}
          >
            <Ionicons name="add" size={24} color={Colors.white} />
          </TouchableOpacity>
        )}
        {user?.role !== "admin" && <View style={{ width: 44 }} />}
      </View>

      {/* SINGLE COMBINED FILTER ROW */}
      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {FILTERS.map((filter) => {
            const isStatus = filter.type === "status";
            const isActive = selectedFilter === filter.id;

            return (
              <TouchableOpacity
                key={filter.id}
                style={[
                  styles.filterChip,
                  isStatus && styles.filterChipStatus,
                  isActive && styles.filterChipActive,
                ]}
                onPress={() => setSelectedFilter(filter.id)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isActive && styles.filterChipTextActive,
                  ]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Events List */}
      <FlatList
        data={filteredKegiatan}
        renderItem={renderEventCard}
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
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons
                name="calendar-outline"
                size={64}
                color={Colors.textMuted}
              />
            </View>
            <Text style={styles.emptyTitle}>Belum Ada Kegiatan</Text>
            <Text style={styles.emptySubtitle}>
              Belum ada kegiatan yang sesuai dengan filter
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
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
  },
  headerCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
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

  // SINGLE COMBINED FILTER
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
  filterChipStatus: {
    borderWidth: 1.5,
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
    fontWeight: "700",
  },

  // List
  listContent: {
    padding: 16,
  },

  // Event Card
  eventCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },

  // Image
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 200,
  },
  eventImage: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.backgroundDark,
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    padding: 16,
    justifyContent: "space-between",
  },
  imageBadges: {
    flexDirection: "row",
    gap: 8,
  },
  categoryBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: Colors.accent,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.white,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.white,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.white,
    letterSpacing: 0.3,
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "flex-end",
  },
  imagePlaceholder: {
    width: "100%",
    height: 200,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
  },

  // Content
  cardContent: {
    padding: 20,
    gap: 14,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.text,
    lineHeight: 28,
    letterSpacing: -0.5,
  },
  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  dateText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
    flex: 1,
  },
  countdownBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: Colors.accentLight,
  },
  countdownText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.accentDark,
  },
  infoRow: {
    flexDirection: "row",
    gap: 16,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  infoText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: "500",
    flex: 1,
  },
  participantsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarStack: {
    flexDirection: "row",
    position: "relative",
    height: 32,
    width: 80,
  },
  participantAvatar: {
    position: "absolute",
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.white,
  },
  participantsText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textLight,
  },

  // Actions
  actionsRow: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  registerButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.backgroundDark,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  registerButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  registerButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.primary,
  },
  registerButtonTextActive: {
    color: Colors.white,
  },
  shareButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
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
