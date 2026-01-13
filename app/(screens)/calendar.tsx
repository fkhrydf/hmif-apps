import { useAuth } from "@/context/AuthContext";
import { getAllKegiatan, Kegiatan } from "@/services/kegiatan.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function CalendarScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      loadKegiatan();
    }
  }, [user]);

  const loadKegiatan = async () => {
    try {
      setLoading(true);
      console.log("🔵 Loading kegiatan for calendar...");

      const data = await getAllKegiatan();
      console.log("🔵 Kegiatan data received:", data);
      console.log("🔵 Total kegiatan:", data.length);

      // Log each kegiatan date
      data.forEach((item, index) => {
        console.log(`🔵 Kegiatan ${index + 1}:`, {
          title: item.title,
          date: item.date,
          status: item.status,
        });
      });

      // Sort by date
      const sorted = data.sort((a, b) => {
        if (!a.date || !b.date) return 0;
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      });

      console.log("✅ Sorted kegiatan:", sorted.length);
      setKegiatan(sorted);
    } catch (error) {
      console.error("❌ Error loading kegiatan:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadKegiatan();
    setRefreshing(false);
  };

  const parseDate = (dateStr: string | undefined) => {
    if (!dateStr) {
      console.log("⚠️ No date string provided");
      return null;
    }

    try {
      // Handle different date formats
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) {
        console.log("⚠️ Invalid date:", dateStr);
        return null;
      }
      return date;
    } catch (error) {
      console.log("⚠️ Error parsing date:", dateStr, error);
      return null;
    }
  };

  const formatDate = (dateStr: string | undefined) => {
    const date = parseDate(dateStr);
    if (!date) {
      return { day: "?", month: "?", monthName: "?", year: "?" };
    }

    const day = date.getDate().toString().padStart(2, "0");
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "Mei",
      "Jun",
      "Jul",
      "Agu",
      "Sep",
      "Okt",
      "Nov",
      "Des",
    ];
    const month = date.getMonth();

    return {
      day,
      month: (month + 1).toString().padStart(2, "0"),
      monthName: monthNames[month],
      year: date.getFullYear(),
    };
  };

  const groupByMonth = () => {
    const grouped: { [key: string]: Kegiatan[] } = {};

    kegiatan.forEach((item) => {
      const date = parseDate(item.date);
      if (!date) {
        console.log("⚠️ Skipping item with invalid date:", item.title);
        return;
      }

      const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1)
        .toString()
        .padStart(2, "0")}`;
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(item);
    });

    console.log("📊 Grouped by month:", Object.keys(grouped));
    return grouped;
  };

  const formatMonthYear = (monthKey: string) => {
    try {
      const [year, month] = monthKey.split("-");
      const monthNames = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
      ];
      return `${monthNames[parseInt(month) - 1]} ${year}`;
    } catch {
      return monthKey;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>Memuat kalender...</Text>
      </View>
    );
  }

  const groupedKegiatan = groupByMonth();
  const sortedMonths = Object.keys(groupedKegiatan).sort();

  console.log("📅 Calendar rendering with months:", sortedMonths);
  console.log("📅 Total kegiatan to display:", kegiatan.length);

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <Stack.Screen
        options={{
          title: "Kalender Kegiatan",
          headerStyle: { backgroundColor: "#fff" },
          headerTintColor: "#000",
          headerTitleStyle: { fontWeight: "700", fontSize: 18 },
          headerShadowVisible: true,
        }}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#000"
          />
        }
      >
        {/* Debug Info (Comment out in production) */}
        <View style={styles.debugContainer}>
          <Text style={styles.debugTitle}>📊 Debug Info</Text>
          <Text style={styles.debugText}>
            Total Kegiatan: {kegiatan.length}
          </Text>
          <Text style={styles.debugText}>Months: {sortedMonths.length}</Text>
          <Text style={styles.debugText}>
            User: {user?.name || "Not logged in"}
          </Text>
        </View>

        {sortedMonths.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="calendar-outline" size={64} color="#BDBDBD" />
            </View>
            <Text style={styles.emptyTitle}>Belum Ada Kegiatan</Text>
            <Text style={styles.emptySubtitle}>
              {kegiatan.length === 0
                ? "Belum ada kegiatan terdaftar"
                : "Kegiatan tidak memiliki tanggal yang valid"}
            </Text>

            {user?.role === "admin" && (
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => router.push("/(screens)/kegiatan-form")}
                activeOpacity={0.7}
              >
                <Ionicons name="add-circle" size={20} color="#fff" />
                <Text style={styles.createButtonText}>Buat Kegiatan</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          sortedMonths.map((monthKey) => (
            <View key={monthKey} style={styles.monthSection}>
              {/* Month Header */}
              <View style={styles.monthHeader}>
                <View style={styles.monthHeaderLeft}>
                  <Ionicons name="calendar" size={22} color="#000" />
                  <Text style={styles.monthTitle}>
                    {formatMonthYear(monthKey)}
                  </Text>
                </View>
                <Text style={styles.monthCount}>
                  {groupedKegiatan[monthKey].length} kegiatan
                </Text>
              </View>

              {/* Events List */}
              <View style={styles.eventsList}>
                {groupedKegiatan[monthKey].map((item, index) => {
                  const dateInfo = formatDate(item.date);
                  const isLast = index === groupedKegiatan[monthKey].length - 1;

                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.eventCard, isLast && styles.eventCardLast]}
                      onPress={() =>
                        router.push({
                          pathname: "/(screens)/kegiatan-detail",
                          params: { id: item.id },
                        })
                      }
                      activeOpacity={0.7}
                    >
                      {/* Date Badge */}
                      <View style={styles.dateBadge}>
                        <Text style={styles.dateDay}>{dateInfo.day}</Text>
                        <Text style={styles.dateMonth}>
                          {dateInfo.monthName}
                        </Text>
                      </View>

                      {/* Event Image */}
                      {item.image ? (
                        <Image
                          source={{ uri: item.image }}
                          style={styles.eventImage}
                        />
                      ) : (
                        <View style={styles.eventImagePlaceholder}>
                          <Ionicons name="calendar" size={24} color="#BDBDBD" />
                        </View>
                      )}

                      {/* Event Info */}
                      <View style={styles.eventContent}>
                        <Text style={styles.eventTitle} numberOfLines={2}>
                          {item.title}
                        </Text>

                        <View style={styles.eventMeta}>
                          <View style={styles.eventMetaItem}>
                            <Ionicons
                              name="time-outline"
                              size={14}
                              color="#757575"
                            />
                            <Text style={styles.eventMetaText}>
                              {item.time || "Belum ditentukan"}
                            </Text>
                          </View>

                          <View style={styles.eventMetaItem}>
                            <Ionicons
                              name="location-outline"
                              size={14}
                              color="#757575"
                            />
                            <Text
                              style={styles.eventMetaText}
                              numberOfLines={1}
                            >
                              {item.location}
                            </Text>
                          </View>
                        </View>

                        {/* Status Badge */}
                        <View
                          style={[
                            styles.statusBadge,
                            item.status === "berlangsung" &&
                              styles.statusOngoing,
                            item.status === "selesai" && styles.statusFinished,
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusText,
                              item.status === "berlangsung" &&
                                styles.statusTextOngoing,
                              item.status === "selesai" &&
                                styles.statusTextFinished,
                            ]}
                          >
                            {item.status === "mendatang" && "Mendatang"}
                            {item.status === "berlangsung" && "Berlangsung"}
                            {item.status === "selesai" && "Selesai"}
                          </Text>
                        </View>
                      </View>

                      {/* Arrow */}
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color="#BDBDBD"
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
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
    fontWeight: "500",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },

  // Debug Container
  debugContainer: {
    backgroundColor: "#FFF3E0",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#FFB74D",
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#E65100",
    marginBottom: 8,
  },
  debugText: {
    fontSize: 12,
    color: "#E65100",
    marginBottom: 4,
  },

  // Month Section
  monthSection: {
    marginBottom: 24,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingVertical: 8,
  },
  monthHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    letterSpacing: -0.3,
  },
  monthCount: {
    fontSize: 13,
    fontWeight: "600",
    color: "#757575",
  },

  // Events List
  eventsList: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: "#F0F0F0",
    gap: 12,
  },
  eventCardLast: {
    borderBottomWidth: 0,
  },

  // Date Badge
  dateBadge: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  dateDay: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    lineHeight: 22,
  },
  dateMonth: {
    fontSize: 11,
    fontWeight: "600",
    color: "#fff",
    opacity: 0.8,
    textTransform: "uppercase",
  },

  // Event Image
  eventImage: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: "#E0E0E0",
  },
  eventImagePlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },

  // Event Content
  eventContent: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#000",
    marginBottom: 6,
    lineHeight: 20,
  },
  eventMeta: {
    gap: 4,
    marginBottom: 6,
  },
  eventMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  eventMetaText: {
    fontSize: 12,
    color: "#757575",
    flex: 1,
  },

  // Status Badge
  statusBadge: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: "#E3F2FD",
  },
  statusOngoing: {
    backgroundColor: "#E8F5E9",
  },
  statusFinished: {
    backgroundColor: "#F5F5F5",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2196F3",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statusTextOngoing: {
    color: "#4CAF50",
  },
  statusTextFinished: {
    color: "#9E9E9E",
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
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#757575",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#000",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
  },
  createButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },
});
