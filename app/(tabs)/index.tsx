import NotificationDropdown from "@/components/NotificationDropdown";
import { Colors } from "@/constants/Colors";
import { useAuth } from "@/context/AuthContext";
import { getAllKegiatan, Kegiatan } from "@/services/kegiatan.service";
import { getAllNews, News } from "@/services/news.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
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
const CARD_WIDTH = width - 48;

// Hero slides data with matching colors
const HERO_SLIDES = [
  {
    id: 1,
    title: "HMIF UMMI",
    subtitle: "Himpunan Mahasiswa Informatika",
    icon: "school-outline",
    backgroundColor: Colors.primary,
  },
  {
    id: 2,
    title: "Mari Berkarya",
    subtitle: "Bersama Membangun Prestasi",
    icon: "trophy-outline",
    backgroundColor: Colors.primary,
  },
  {
    id: 3,
    title: "Inovasi Digital",
    subtitle: "Teknologi Untuk Masa Depan",
    icon: "bulb-outline",
    backgroundColor: Colors.primary,
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [news, setNews] = useState<News[]>([]);
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [notificationVisible, setNotificationVisible] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Sample notifications data
  const sampleNotifications = [
    {
      id: "1",
      title: "Workshop React Native",
      message: "Kegiatan workshop akan dimulai besok pukul 09:00 WIB di Lab A",
      time: "5 menit lalu",
      icon: "calendar",
      color: Colors.primary,
    },
    {
      id: "2",
      title: "Berita Baru",
      message: "Mahasiswa HMIF Raih Juara 1 Lomba Programming Nasional",
      time: "2 jam lalu",
      icon: "trophy",
      color: Colors.accent,
    },
    {
      id: "3",
      title: "Pengumuman Rapat",
      message: "Rapat koordinasi HMIF akan diadakan Jumat, 17 Januari 2026",
      time: "1 hari lalu",
      icon: "megaphone",
      color: "#3B82F6",
    },
  ];

  useEffect(() => {
    loadData();
    startAutoSlide();
  }, []);

  const startAutoSlide = () => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(interval);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [newsData, kegiatanData] = await Promise.all([
        getAllNews(),
        getAllKegiatan(),
      ]);
      setNews(newsData.slice(0, 3));
      setKegiatan(kegiatanData.slice(0, 5));
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getDisplayName = () => {
    if (user?.displayName) return user.displayName.toUpperCase();
    if (user?.name) return user.name.toUpperCase();
    if (user?.email) return user.email.split("@")[0].toUpperCase();
    return "USER";
  };

  const handleNotification = () => {
    setNotificationVisible(true);
  };

  // Calendar functions
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const hasEventOnDate = (date: number) => {
    const checkDate = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      date
    );
    return kegiatan.some((k) => {
      if (!k.date) return false;
      const eventDate = new Date(k.date);
      return (
        eventDate.getDate() === checkDate.getDate() &&
        eventDate.getMonth() === checkDate.getMonth() &&
        eventDate.getFullYear() === checkDate.getFullYear()
      );
    });
  };

  const renderCalendar = () => {
    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(selectedDate);
    const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

    const monthYear = selectedDate.toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });

    const today = new Date();
    const isCurrentMonth =
      selectedDate.getMonth() === today.getMonth() &&
      selectedDate.getFullYear() === today.getFullYear();

    return (
      <View style={styles.calendarContainer}>
        <View style={styles.calendarHeader}>
          <TouchableOpacity
            onPress={() =>
              setSelectedDate(
                new Date(
                  selectedDate.getFullYear(),
                  selectedDate.getMonth() - 1,
                  1
                )
              )
            }
            style={styles.calendarNavButton}
          >
            <Ionicons name="chevron-back" size={20} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={styles.calendarTitle}>{monthYear}</Text>
          <TouchableOpacity
            onPress={() =>
              setSelectedDate(
                new Date(
                  selectedDate.getFullYear(),
                  selectedDate.getMonth() + 1,
                  1
                )
              )
            }
            style={styles.calendarNavButton}
          >
            <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.calendarDaysRow}>
          {dayNames.map((day) => (
            <View key={day} style={styles.calendarDayName}>
              <Text style={styles.calendarDayNameText}>{day}</Text>
            </View>
          ))}
        </View>

        <View style={styles.calendarGrid}>
          {Array.from({ length: startingDayOfWeek }).map((_, i) => (
            <View key={`empty-${i}`} style={styles.calendarDay} />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const hasEvent = hasEventOnDate(day);
            const isToday = isCurrentMonth && day === today.getDate();

            return (
              <TouchableOpacity
                key={day}
                style={[
                  styles.calendarDay,
                  isToday && !hasEvent && styles.calendarDayToday,
                  hasEvent && !isToday && styles.calendarDayWithEvent,
                  hasEvent && isToday && styles.calendarDayTodayWithEvent,
                ]}
                onPress={() => {}}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.calendarDayText,
                    isToday && !hasEvent && styles.calendarDayTodayText,
                    hasEvent && !isToday && styles.calendarDayWithEventText,
                    hasEvent && isToday && styles.calendarDayTodayWithEventText,
                  ]}
                >
                  {day}
                </Text>
                {/* {hasEvent && <View style={styles.eventDot} />} */}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Memuat data...</Text>
      </View>
    );
  }

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.userName}>{getDisplayName()}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={handleNotification}
            activeOpacity={0.7}
          >
            <Ionicons
              name="notifications-outline"
              size={24}
              color={Colors.primary}
            />
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>3</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Hero Card Slider */}
        <View style={styles.heroContainer}>
          <View
            style={[
              styles.heroCard,
              { backgroundColor: currentSlide.backgroundColor },
            ]}
          >
            <View style={styles.heroContent}>
              <View style={styles.heroIcon}>
                <Ionicons
                  name={currentSlide.icon as any}
                  size={32}
                  color={Colors.accent}
                />
              </View>
              <Text style={styles.heroTitle}>{currentSlide.title}</Text>
              <Text style={styles.heroSubtitle}>{currentSlide.subtitle}</Text>
              <Text style={styles.heroDate}>{formatDate(new Date())}</Text>
            </View>
            <View style={styles.heroDecoration}>
              <View style={[styles.circle, styles.circle1]} />
              <View style={[styles.circle, styles.circle2]} />
              <View style={[styles.circle, styles.circle3]} />
            </View>
          </View>

          <View style={styles.slideIndicators}>
            {HERO_SLIDES.map((_, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.slideIndicator,
                  activeSlide === index && styles.slideIndicatorActive,
                ]}
                onPress={() => setActiveSlide(index)}
              />
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menu Utama</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => router.push("/(tabs)/news")}
              activeOpacity={0.8}
            >
              <View style={styles.quickActionIconContainer}>
                <Ionicons
                  name="newspaper-outline"
                  size={28}
                  color={Colors.primary}
                />
              </View>
              <Text style={styles.quickActionText}>Berita</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => router.push("/list-kegiatan" as any)}
              activeOpacity={0.8}
            >
              <View style={styles.quickActionIconContainer}>
                <Ionicons
                  name="calendar-outline"
                  size={28}
                  color={Colors.primary}
                />
              </View>
              <Text style={styles.quickActionText}>Kegiatan</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => router.push("/members" as any)}
              activeOpacity={0.8}
            >
              <View style={styles.quickActionIconContainer}>
                <Ionicons
                  name="people-outline"
                  size={28}
                  color={Colors.primary}
                />
              </View>
              <Text style={styles.quickActionText}>Anggota</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => router.push("/nim-finder" as any)}
              activeOpacity={0.8}
            >
              <View style={styles.quickActionIconContainer}>
                <Ionicons
                  name="search-outline"
                  size={28}
                  color={Colors.primary}
                />
              </View>
              <Text style={styles.quickActionText}>NIM Finder</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Latest News */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Berita Terbaru</Text>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/news")}
              activeOpacity={0.7}
            >
              <Text style={styles.seeAllText}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>

          {news.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {news.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.newsCard}
                  onPress={() =>
                    router.push({
                      pathname: "/(screens)/news-detail",
                      params: { id: item.id },
                    })
                  }
                  activeOpacity={0.9}
                >
                  {item.image ? (
                    <Image
                      source={{ uri: item.image }}
                      style={styles.newsImage}
                    />
                  ) : (
                    <View style={styles.newsImagePlaceholder}>
                      <Ionicons
                        name="newspaper-outline"
                        size={40}
                        color={Colors.textMuted}
                      />
                    </View>
                  )}
                  <View style={styles.newsContent}>
                    <View style={styles.newsBadge}>
                      <Text style={styles.newsBadgeText}>{item.category}</Text>
                    </View>
                    <Text style={styles.newsTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.newsExcerpt} numberOfLines={2}>
                      {item.excerpt}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons
                name="newspaper-outline"
                size={48}
                color={Colors.textMuted}
              />
              <Text style={styles.emptyText}>Belum ada berita</Text>
            </View>
          )}
        </View>

        {/* Calendar */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kalender Kegiatan</Text>
          {renderCalendar()}
        </View>

        {/* Upcoming Events */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Kegiatan Mendatang</Text>
            <TouchableOpacity
              onPress={() => router.push("/list-kegiatan" as any)}
              activeOpacity={0.7}
            >
              <Text style={styles.seeAllText}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>

          {kegiatan.length > 0 ? (
            <View style={styles.eventsList}>
              {kegiatan.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.eventCard}
                  onPress={() =>
                    router.push({
                      pathname: "/(screens)/kegiatan-detail",
                      params: { id: item.id },
                    })
                  }
                  activeOpacity={0.9}
                >
                  <View style={styles.eventDate}>
                    <Text style={styles.eventDay}>
                      {item.date ? new Date(item.date).getDate() : "-"}
                    </Text>
                    <Text style={styles.eventMonth}>
                      {item.date
                        ? new Date(item.date)
                            .toLocaleDateString("id-ID", { month: "short" })
                            .toUpperCase()
                        : "-"}
                    </Text>
                  </View>
                  <View style={styles.eventContent}>
                    <Text style={styles.eventTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <View style={styles.eventMeta}>
                      <View style={styles.eventMetaItem}>
                        <Ionicons
                          name="time-outline"
                          size={14}
                          color={Colors.textLight}
                        />
                        <Text style={styles.eventMetaText}>
                          {item.time || "-"}
                        </Text>
                      </View>
                      <View style={styles.eventMetaItem}>
                        <Ionicons
                          name="location-outline"
                          size={14}
                          color={Colors.textLight}
                        />
                        <Text style={styles.eventMetaText} numberOfLines={1}>
                          {item.location}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={Colors.textMuted}
                  />
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons
                name="calendar-outline"
                size={48}
                color={Colors.textMuted}
              />
              <Text style={styles.emptyText}>Belum ada kegiatan</Text>
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Notification Dropdown */}
      <NotificationDropdown
        visible={notificationVisible}
        onClose={() => setNotificationVisible(false)}
        notifications={sampleNotifications}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 13,
    color: Colors.textLight,
    fontWeight: "500",
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.error,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.white,
  },
  notificationBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.white,
  },

  // Hero Container
  heroContainer: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  heroCard: {
    padding: 24,
    borderRadius: 20,
    position: "relative",
    overflow: "hidden",
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  heroContent: {
    zIndex: 1,
  },
  heroIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(212, 175, 55, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.white,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 15,
    color: Colors.accentLight,
    fontWeight: "600",
    marginBottom: 12,
  },
  heroDate: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.7)",
    fontWeight: "500",
  },
  heroDecoration: {
    position: "absolute",
    right: -40,
    top: -40,
  },
  circle: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "rgba(212, 175, 55, 0.1)",
  },
  circle1: {
    width: 150,
    height: 150,
    top: 0,
    right: 0,
  },
  circle2: {
    width: 100,
    height: 100,
    top: 80,
    right: 60,
  },
  circle3: {
    width: 60,
    height: 60,
    top: 40,
    right: 120,
  },
  slideIndicators: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
  },
  slideIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  slideIndicatorActive: {
    width: 24,
    backgroundColor: Colors.accent,
  },

  // Section
  section: {
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    letterSpacing: -0.3,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.accent,
  },

  // Quick Actions
  quickActionsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  quickAction: {
    flex: 1,
    alignItems: "center",
    gap: 12,
    paddingVertical: 20,
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  quickActionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text,
    textAlign: "center",
  },

  // Calendar
  calendarContainer: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  calendarNavButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
  },
  calendarTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    textTransform: "capitalize",
  },
  calendarDaysRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  calendarDayName: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  calendarDayNameText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  calendarDay: {
    width: `${(100 - 3 * 0.5) / 7}%`,
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    borderRadius: 10,
  },
  calendarDayToday: {
    backgroundColor: Colors.primary,
  },
  calendarDayWithEvent: {
    backgroundColor: Colors.accentLight,
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  calendarDayTodayWithEvent: {
    backgroundColor: Colors.accent,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  calendarDayText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  calendarDayTodayText: {
    color: Colors.white,
    fontWeight: "700",
  },
  calendarDayWithEventText: {
    color: Colors.accentDark,
    fontWeight: "700",
  },
  calendarDayTodayWithEventText: {
    color: Colors.white,
    fontWeight: "800",
  },
  // eventDot: {
  //   position: "absolute",
  //   bottom: 4,
  //   width: 5,
  //   height: 5,
  //   borderRadius: 2.5,
  //   backgroundColor: Colors.primary,
  // },

  // News Cards
  horizontalList: {
    gap: 16,
    paddingRight: 16,
  },
  newsCard: {
    width: CARD_WIDTH * 0.85,
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  newsImage: {
    width: "100%",
    height: 160,
    backgroundColor: Colors.backgroundDark,
  },
  newsImagePlaceholder: {
    width: "100%",
    height: 160,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
  },
  newsContent: {
    padding: 16,
  },
  newsBadge: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: Colors.accentLight,
    marginBottom: 8,
  },
  newsBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.accentDark,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 6,
    lineHeight: 22,
  },
  newsExcerpt: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 20,
  },

  // Event Cards
  eventsList: {
    gap: 12,
  },
  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  eventDate: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  eventDay: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.white,
  },
  eventMonth: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.accent,
    letterSpacing: 0.5,
  },
  eventContent: {
    flex: 1,
    gap: 6,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  eventMeta: {
    gap: 6,
  },
  eventMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  eventMetaText: {
    fontSize: 13,
    color: Colors.textLight,
    fontWeight: "500",
  },

  // Empty State
  emptyCard: {
    alignItems: "center",
    paddingVertical: 40,
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textLight,
    marginTop: 12,
    fontWeight: "500",
  },
});
