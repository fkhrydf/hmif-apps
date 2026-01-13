import { useAuth } from "@/context/AuthContext";
import {
  DashboardStats,
  getDashboardStats,
  getRecentActivity,
  RecentActivity,
} from "@/services/admin.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Stack, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user?.role !== "admin") {
      router.back();
      return;
    }
    loadDashboard();
  }, [user]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [statsData, activityData] = await Promise.all([
        getDashboardStats(),
        getRecentActivity(),
      ]);
      setStats(statsData);
      setActivities(activityData);
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "user":
        return "person-add";
      case "kegiatan":
        return "calendar";
      case "news":
        return "newspaper";
      default:
        return "information-circle";
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "user":
        return "#4CAF50";
      case "kegiatan":
        return "#FF9800";
      case "news":
        return "#2196F3";
      default:
        return "#757575";
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Baru saja";
    if (minutes < 60) return `${minutes} menit lalu`;
    if (hours < 24) return `${hours} jam lalu`;
    if (days < 7) return `${days} hari lalu`;

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>Memuat dashboard...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <Stack.Screen
        options={{
          title: "Admin Dashboard",
          headerStyle: { backgroundColor: "#000" },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "700", fontSize: 18 },
          headerShadowVisible: true,
        }}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#000"
          />
        }
      >
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <View>
            <Text style={styles.welcomeText}>Selamat Datang,</Text>
            <Text style={styles.adminName}>{user?.name} 👋</Text>
          </View>
          <View style={styles.adminBadge}>
            <Ionicons name="shield-checkmark" size={16} color="#fff" />
            <Text style={styles.adminBadgeText}>Admin</Text>
          </View>
        </View>

        {/* Statistics Cards */}
        {stats && (
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Statistik</Text>
            <View style={styles.statsGrid}>
              {/* Total Users */}
              <View style={[styles.statCard, { backgroundColor: "#E3F2FD" }]}>
                <View style={[styles.statIcon, { backgroundColor: "#2196F3" }]}>
                  <Ionicons name="people" size={24} color="#fff" />
                </View>
                <Text style={styles.statValue}>{stats.totalUsers}</Text>
                <Text style={styles.statLabel}>Total Anggota</Text>
                <Text style={styles.statSubtext}>
                  {stats.totalAdmins} admin
                </Text>
              </View>

              {/* Total Kegiatan */}
              <View style={[styles.statCard, { backgroundColor: "#FFF3E0" }]}>
                <View style={[styles.statIcon, { backgroundColor: "#FF9800" }]}>
                  <Ionicons name="calendar" size={24} color="#fff" />
                </View>
                <Text style={styles.statValue}>{stats.totalKegiatan}</Text>
                <Text style={styles.statLabel}>Total Kegiatan</Text>
                <Text style={styles.statSubtext}>
                  {stats.upcomingEvents} mendatang
                </Text>
              </View>

              {/* Total News */}
              <View style={[styles.statCard, { backgroundColor: "#E8F5E9" }]}>
                <View style={[styles.statIcon, { backgroundColor: "#4CAF50" }]}>
                  <Ionicons name="newspaper" size={24} color="#fff" />
                </View>
                <Text style={styles.statValue}>{stats.totalNews}</Text>
                <Text style={styles.statLabel}>Total Berita</Text>
                <Text style={styles.statSubtext}>
                  {stats.publishedNews} published
                </Text>
              </View>

              {/* System Status */}
              <View style={[styles.statCard, { backgroundColor: "#F3E5F5" }]}>
                <View style={[styles.statIcon, { backgroundColor: "#9C27B0" }]}>
                  <Ionicons name="pulse" size={24} color="#fff" />
                </View>
                <Text style={styles.statValue}>●</Text>
                <Text style={styles.statLabel}>System Status</Text>
                <Text style={styles.statSubtext}>All systems OK</Text>
              </View>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/(screens)/list-kegiatan")}
              activeOpacity={0.7}
            >
              <Ionicons name="calendar" size={24} color="#FF9800" />
              <Text style={styles.actionText}>Kelola Kegiatan</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/(screens)/kegiatan-form")}
              activeOpacity={0.7}
            >
              <Ionicons name="add-circle" size={24} color="#FF9800" />
              <Text style={styles.actionText}>Buat Kegiatan</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/(tabs)/news")}
              activeOpacity={0.7}
            >
              <Ionicons name="newspaper" size={24} color="#2196F3" />
              <Text style={styles.actionText}>Kelola Berita</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push("/(screens)/news-form")}
              activeOpacity={0.7}
            >
              <Ionicons name="create" size={24} color="#4CAF50" />
              <Text style={styles.actionText}>Tulis Berita</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Aktivitas Terbaru</Text>
          <View style={styles.activityList}>
            {activities.length === 0 ? (
              <View style={styles.emptyActivity}>
                <Ionicons name="time-outline" size={48} color="#BDBDBD" />
                <Text style={styles.emptyText}>Belum ada aktivitas</Text>
              </View>
            ) : (
              activities.map((activity) => (
                <View key={activity.id} style={styles.activityItem}>
                  <View
                    style={[
                      styles.activityIcon,
                      {
                        backgroundColor: getActivityColor(activity.type) + "20",
                      },
                    ]}
                  >
                    <Ionicons
                      name={getActivityIcon(activity.type) as any}
                      size={20}
                      color={getActivityColor(activity.type)}
                    />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityAction}>{activity.action}</Text>
                    <Text style={styles.activityDescription} numberOfLines={1}>
                      {activity.description}
                    </Text>
                    <Text style={styles.activityTime}>
                      {formatTimestamp(activity.timestamp)}
                    </Text>
                  </View>
                </View>
              ))
            )}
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

  // Welcome Section
  welcomeSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 0.5,
    borderBottomColor: "#E5E5EA",
  },
  welcomeText: {
    fontSize: 15,
    color: "#666",
    marginBottom: 4,
  },
  adminName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000",
    letterSpacing: -0.5,
  },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#000",
    borderRadius: 20,
  },
  adminBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Section
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    marginBottom: 16,
    letterSpacing: -0.3,
  },

  // Stats
  statsSection: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    width: CARD_WIDTH,
    padding: 20,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 32,
    fontWeight: "700",
    color: "#000",
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  statSubtext: {
    fontSize: 12,
    color: "#757575",
  },

  // Actions
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  actionButton: {
    width: CARD_WIDTH,
    aspectRatio: 1.3,
    backgroundColor: "#fff",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  actionText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    textAlign: "center",
  },

  // Activity
  activityList: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  activityItem: {
    flexDirection: "row",
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#F0F0F0",
  },
  activityIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityAction: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000",
    marginBottom: 2,
  },
  activityDescription: {
    fontSize: 13,
    color: "#666",
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: "#BDBDBD",
  },
  emptyActivity: {
    alignItems: "center",
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 14,
    color: "#BDBDBD",
    marginTop: 12,
  },
});
