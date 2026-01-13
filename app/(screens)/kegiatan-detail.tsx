import { Colors } from "@/constants/Colors";
import { useAuth } from "@/context/AuthContext";
import { getKegiatanById, Kegiatan } from "@/services/kegiatan.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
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

const { width } = Dimensions.get("window");

export default function KegiatanDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();

  const [kegiatan, setKegiatan] = useState<Kegiatan | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [participantCount, setParticipantCount] = useState(0);

  useEffect(() => {
    loadKegiatan();
  }, [id]);

  const loadKegiatan = async () => {
    try {
      setLoading(true);
      if (typeof id === "string") {
        const data = await getKegiatanById(id);
        setKegiatan(data);
        setParticipantCount(Math.floor(Math.random() * 50) + 20); // Demo count
      }
    } catch (error) {
      console.error("Error loading kegiatan:", error);
      Alert.alert("Error", "Gagal memuat kegiatan");
    } finally {
      setLoading(false);
    }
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

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const handleRegister = () => {
    if (isRegistered) {
      Alert.alert(
        "Batalkan Pendaftaran",
        "Apakah Anda yakin ingin membatalkan pendaftaran?",
        [
          { text: "Tidak", style: "cancel" },
          {
            text: "Ya, Batalkan",
            style: "destructive",
            onPress: () => {
              setIsRegistered(false);
              setParticipantCount((prev) => prev - 1);
            },
          },
        ]
      );
    } else {
      setIsRegistered(true);
      setParticipantCount((prev) => prev + 1);
      Alert.alert(
        "Berhasil Terdaftar",
        "Anda telah terdaftar untuk kegiatan ini. Kami akan mengirimkan notifikasi reminder sebelum acara dimulai."
      );
    }
  };

  const handleFavorite = () => {
    setIsFavorite(!isFavorite);
  };

  const handleShare = async () => {
    if (!kegiatan) return;
    try {
      await Share.share({
        message: `${kegiatan.title}\n\n📅 ${
          kegiatan.date ? formatDate(new Date(kegiatan.date)) : "TBA"
        }\n⏰ ${kegiatan.time || "TBA"}\n📍 ${
          kegiatan.location
        }\n\nDaftar sekarang di aplikasi HMIF UMMI!`,
        title: kegiatan.title,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleEdit = () => {
    if (kegiatan) {
      router.push({
        pathname: "/(screens)/kegiatan-form",
        params: { id: kegiatan.id },
      });
    }
  };

  const handleOpenLocation = () => {
    if (kegiatan?.location) {
      const query = encodeURIComponent(kegiatan.location);
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${query}`
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Memuat kegiatan...</Text>
      </View>
    );
  }

  if (!kegiatan) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="calendar-outline" size={64} color={Colors.textMuted} />
        <Text style={styles.errorText}>Kegiatan tidak ditemukan</Text>
      </View>
    );
  }

  const status = getEventStatus(
    kegiatan.date ? new Date(kegiatan.date) : undefined
  );
  const daysUntil = getDaysUntil(
    kegiatan.date ? new Date(kegiatan.date) : undefined
  );

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleFavorite}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={24}
              color={isFavorite ? "#EF4444" : Colors.white}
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
              color={Colors.white}
            />
          </TouchableOpacity>
          {user?.role === "admin" && (
            <TouchableOpacity
              style={styles.headerButton}
              onPress={handleEdit}
              activeOpacity={0.7}
            >
              <Ionicons name="create-outline" size={24} color={Colors.white} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image */}
        {kegiatan.image ? (
          <View style={styles.heroContainer}>
            <Image source={{ uri: kegiatan.image }} style={styles.heroImage} />
            <View style={styles.heroOverlay}>
              <View style={styles.heroBadges}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>
                    {kegiatan.category || "LAINNYA"}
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
            </View>
          </View>
        ) : (
          <View style={styles.heroPlaceholder}>
            <Ionicons
              name="calendar-outline"
              size={64}
              color={Colors.textMuted}
            />
          </View>
        )}

        {/* Content */}
        <View style={styles.contentContainer}>
          {/* Title & Countdown */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{kegiatan.title}</Text>
            {daysUntil && (
              <View style={styles.countdownCard}>
                <Ionicons name="time-outline" size={20} color={Colors.accent} />
                <Text style={styles.countdownText}>{daysUntil}</Text>
              </View>
            )}
          </View>

          {/* Info Cards */}
          <View style={styles.infoCards}>
            {/* Date Card */}
            <View style={styles.infoCard}>
              <View style={styles.infoCardIcon}>
                <Ionicons name="calendar" size={24} color={Colors.primary} />
              </View>
              <View style={styles.infoCardContent}>
                <Text style={styles.infoCardLabel}>Tanggal</Text>
                <Text style={styles.infoCardValue}>
                  {kegiatan.date ? formatDate(new Date(kegiatan.date)) : "TBA"}
                </Text>
              </View>
            </View>

            {/* Time Card */}
            <View style={styles.infoCard}>
              <View style={styles.infoCardIcon}>
                <Ionicons name="time" size={24} color={Colors.primary} />
              </View>
              <View style={styles.infoCardContent}>
                <Text style={styles.infoCardLabel}>Waktu</Text>
                <Text style={styles.infoCardValue}>
                  {kegiatan.time || "TBA"}
                </Text>
              </View>
            </View>

            {/* Location Card */}
            <TouchableOpacity
              style={styles.infoCard}
              onPress={handleOpenLocation}
              activeOpacity={0.7}
            >
              <View style={styles.infoCardIcon}>
                <Ionicons name="location" size={24} color={Colors.primary} />
              </View>
              <View style={styles.infoCardContent}>
                <Text style={styles.infoCardLabel}>Lokasi</Text>
                <Text style={styles.infoCardValue}>{kegiatan.location}</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={Colors.textMuted}
              />
            </TouchableOpacity>

            {/* Participants Card */}
            <View style={styles.infoCard}>
              <View style={styles.infoCardIcon}>
                <Ionicons name="people" size={24} color={Colors.primary} />
              </View>
              <View style={styles.infoCardContent}>
                <Text style={styles.infoCardLabel}>Peserta Terdaftar</Text>
                <Text style={styles.infoCardValue}>
                  {participantCount} orang
                </Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>Deskripsi Kegiatan</Text>
            <Text style={styles.description}>
              {kegiatan.description || "Deskripsi belum tersedia."}
            </Text>
          </View>

          {/* Organizer */}
          <View style={styles.organizerSection}>
            <Text style={styles.sectionTitle}>Penyelenggara</Text>
            <View style={styles.organizerCard}>
              <View style={styles.organizerAvatar}>
                <Ionicons name="business" size={28} color={Colors.white} />
              </View>
              <View style={styles.organizerInfo}>
                <Text style={styles.organizerName}>HMIF UMMI</Text>
                <Text style={styles.organizerRole}>
                  Himpunan Mahasiswa Informatika
                </Text>
              </View>
            </View>
          </View>

          {/* Participants Preview */}
          <View style={styles.participantsSection}>
            <View style={styles.participantsHeader}>
              <Text style={styles.sectionTitle}>Peserta Terdaftar</Text>
              <Text style={styles.participantsCount}>{participantCount}</Text>
            </View>
            <View style={styles.participantsGrid}>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <View key={i} style={styles.participantAvatar}>
                  <Ionicons name="person" size={20} color={Colors.white} />
                </View>
              ))}
              <View style={styles.participantMore}>
                <Text style={styles.participantMoreText}>
                  +{participantCount - 6}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Biaya Pendaftaran</Text>
          <Text style={styles.priceValue}>Gratis</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.registerButton,
            isRegistered && styles.registerButtonActive,
          ]}
          onPress={handleRegister}
          activeOpacity={0.8}
        >
          <Ionicons
            name={isRegistered ? "checkmark-circle" : "person-add"}
            size={22}
            color={Colors.white}
          />
          <Text style={styles.registerButtonText}>
            {isRegistered ? "Sudah Terdaftar" : "Daftar Sekarang"}
          </Text>
        </TouchableOpacity>
      </View>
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
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textLight,
    fontWeight: "600",
  },

  // Header
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    zIndex: 10,
    backgroundColor: "transparent",
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  // Hero
  scrollView: {
    flex: 1,
  },
  heroContainer: {
    width: "100%",
    height: 300,
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.backgroundDark,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    padding: 16,
    justifyContent: "flex-end",
  },
  heroBadges: {
    flexDirection: "row",
    gap: 8,
  },
  categoryBadge: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: Colors.accent,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.white,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.white,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.white,
    letterSpacing: 0.3,
  },
  heroPlaceholder: {
    width: "100%",
    height: 300,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
  },

  // Content
  contentContainer: {
    padding: 20,
  },

  // Title
  titleSection: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.text,
    lineHeight: 38,
    letterSpacing: -0.8,
    marginBottom: 12,
  },
  countdownCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: Colors.accentLight,
  },
  countdownText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.accentDark,
  },

  // Info Cards
  infoCards: {
    gap: 12,
    marginBottom: 32,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 14,
  },
  infoCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
  },
  infoCardContent: {
    flex: 1,
  },
  infoCardLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textMuted,
    marginBottom: 4,
  },
  infoCardValue: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },

  // Description
  descriptionSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 16,
    color: Colors.textLight,
    lineHeight: 26,
  },

  // Organizer
  organizerSection: {
    marginBottom: 32,
  },
  organizerCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 14,
  },
  organizerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  organizerInfo: {
    flex: 1,
  },
  organizerName: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  organizerRole: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: "500",
  },

  // Participants
  participantsSection: {
    marginBottom: 32,
  },
  participantsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  participantsCount: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.accent,
  },
  participantsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  participantAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.white,
  },
  participantMore: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.border,
  },
  participantMoreText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },

  // Bottom Bar
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textMuted,
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.primary,
  },
  registerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
    backgroundColor: Colors.primary,
  },
  registerButtonActive: {
    backgroundColor: Colors.accent,
  },
  registerButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
});
