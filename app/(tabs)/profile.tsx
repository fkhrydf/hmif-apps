import { Colors } from "@/constants/Colors";
import { useAuth } from "@/context/AuthContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface MenuSection {
  title: string;
  items: MenuItem[];
}

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  value?: string;
  type: "navigation" | "toggle" | "info";
  action?: () => void;
  badge?: string;
  badgeColor?: string;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);

  const getInitials = () => {
    if (user?.displayName) {
      return user.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    if (user?.name) {
      return user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return "U";
  };

  const getDisplayName = () => {
    return user?.displayName || user?.name || "User";
  };

  const getEmail = () => {
    return user?.email || "user@example.com";
  };

  const handleLogout = () => {
    Alert.alert(
      "Keluar Akun",
      "Apakah Anda yakin ingin keluar dari aplikasi?",
      [
        {
          text: "Batal",
          style: "cancel",
        },
        {
          text: "Keluar",
          style: "destructive",
          onPress: async () => {
            await logout();
            router.replace("/(auth)/login");
          },
        },
      ]
    );
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message:
          "Download aplikasi HMIF UMMI sekarang! Dapatkan info terbaru tentang kegiatan dan berita kampus.",
        title: "HMIF UMMI App",
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleEditProfile = () => {
    router.push("/(screens)/edit-profile" as any);
  };

  const menuSections: MenuSection[] = [
    {
      title: "Akun",
      items: [
        {
          id: "edit-profile",
          label: "Edit Profil",
          icon: "person-outline",
          type: "navigation",
          action: handleEditProfile,
        },
        {
          id: "change-password",
          label: "Ubah Password",
          icon: "lock-closed-outline",
          type: "navigation",
          action: () => router.push("/(screens)/change-password" as any),
        },
        {
          id: "privacy",
          label: "Privasi & Keamanan",
          icon: "shield-checkmark-outline",
          type: "navigation",
          action: () => Alert.alert("Info", "Fitur dalam pengembangan"),
        },
      ],
    },
    {
      title: "Preferensi",
      items: [
        {
          id: "notifications",
          label: "Notifikasi",
          icon: "notifications-outline",
          type: "toggle",
          action: () => setNotificationsEnabled(!notificationsEnabled),
        },
        {
          id: "dark-mode",
          label: "Mode Gelap",
          icon: "moon-outline",
          type: "toggle",
          action: () => setDarkModeEnabled(!darkModeEnabled),
        },
        {
          id: "language",
          label: "Bahasa",
          icon: "language-outline",
          type: "navigation",
          value: "Indonesia",
          action: () => Alert.alert("Info", "Fitur dalam pengembangan"),
        },
      ],
    },
    {
      title: "Koleksi",
      items: [
        {
          id: "favorites",
          label: "Favorit",
          icon: "heart-outline",
          type: "navigation",
          badge: "8",
          badgeColor: "#EF4444",
          action: () => Alert.alert("Info", "Fitur dalam pengembangan"),
        },
        {
          id: "bookmarks",
          label: "Bookmark",
          icon: "bookmark-outline",
          type: "navigation",
          badge: "12",
          badgeColor: Colors.accent,
          action: () => Alert.alert("Info", "Fitur dalam pengembangan"),
        },
        {
          id: "history",
          label: "Riwayat Baca",
          icon: "time-outline",
          type: "navigation",
          action: () => Alert.alert("Info", "Fitur dalam pengembangan"),
        },
      ],
    },
    {
      title: "Tentang",
      items: [
        {
          id: "share",
          label: "Bagikan Aplikasi",
          icon: "share-social-outline",
          type: "navigation",
          action: handleShare,
        },
        {
          id: "rate",
          label: "Beri Rating",
          icon: "star-outline",
          type: "navigation",
          action: () => Alert.alert("Info", "Terima kasih atas dukungannya!"),
        },
        {
          id: "help",
          label: "Bantuan & FAQ",
          icon: "help-circle-outline",
          type: "navigation",
          action: () => Alert.alert("Info", "Fitur dalam pengembangan"),
        },
        {
          id: "about",
          label: "Tentang Aplikasi",
          icon: "information-circle-outline",
          type: "info",
          value: "v1.0.0",
          action: () =>
            Alert.alert("HMIF UMMI App", "Versi 1.0.0\n© 2026 HMIF UMMI"),
        },
      ],
    },
  ];

  const renderMenuItem = (item: MenuItem, isLast: boolean) => {
    if (item.type === "toggle") {
      return (
        <View
          key={item.id}
          style={[styles.menuItem, isLast && styles.menuItemLast]}
        >
          <View style={styles.menuItemLeft}>
            <View style={styles.menuIcon}>
              <Ionicons
                name={item.icon as any}
                size={22}
                color={Colors.primary}
              />
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
          </View>
          <Switch
            value={
              item.id === "notifications"
                ? notificationsEnabled
                : darkModeEnabled
            }
            onValueChange={item.action}
            trackColor={{ false: Colors.border, true: Colors.accent }}
            thumbColor={Colors.white}
            ios_backgroundColor={Colors.border}
          />
        </View>
      );
    }

    return (
      <TouchableOpacity
        key={item.id}
        style={[styles.menuItem, isLast && styles.menuItemLast]}
        onPress={item.action}
        activeOpacity={0.7}
      >
        <View style={styles.menuItemLeft}>
          <View style={styles.menuIcon}>
            <Ionicons
              name={item.icon as any}
              size={22}
              color={Colors.primary}
            />
          </View>
          <Text style={styles.menuLabel}>{item.label}</Text>
          {item.badge && (
            <View style={[styles.badge, { backgroundColor: item.badgeColor }]}>
              <Text style={styles.badgeText}>{item.badge}</Text>
            </View>
          )}
        </View>
        <View style={styles.menuItemRight}>
          {item.value && <Text style={styles.menuValue}>{item.value}</Text>}
          {item.type === "navigation" && (
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Colors.textMuted}
            />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              {user?.photoURL ? (
                <Image source={{ uri: user.photoURL }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarText}>{getInitials()}</Text>
                </View>
              )}
              <TouchableOpacity
                style={styles.editAvatarButton}
                onPress={handleEditProfile}
                activeOpacity={0.7}
              >
                <Ionicons name="camera" size={16} color={Colors.white} />
              </TouchableOpacity>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{getDisplayName()}</Text>
              <Text style={styles.profileEmail}>{getEmail()}</Text>
              {user?.role && (
                <View style={styles.roleBadge}>
                  <Ionicons
                    name={user.role === "admin" ? "shield-checkmark" : "person"}
                    size={12}
                    color={Colors.accentDark}
                  />
                  <Text style={styles.roleBadgeText}>
                    {user.role === "admin" ? "Admin" : "Anggota"}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Edit Profile Button */}
          <TouchableOpacity
            style={styles.editProfileButton}
            onPress={handleEditProfile}
            activeOpacity={0.8}
          >
            <Ionicons name="create-outline" size={20} color={Colors.primary} />
            <Text style={styles.editProfileButtonText}>Edit Profil</Text>
          </TouchableOpacity>
        </View>

        {/* Menu Sections */}
        {menuSections.map((section) => (
          <View key={section.title} style={styles.menuSection}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.menuCard}>
              {section.items.map((item, index) =>
                renderMenuItem(item, index === section.items.length - 1)
              )}
            </View>
          </View>
        ))}

        {/* Logout Button */}
        <View style={styles.logoutSection}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={22} color={Colors.error} />
            <Text style={styles.logoutButtonText}>Keluar Akun</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Created by @primappratama</Text>
          <Text style={styles.footerSubtext}>
            Version 1.0.0 • Build 2026.01
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },

  // Header
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: -0.5,
  },

  // Profile Card
  profileCard: {
    margin: 16,
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "800",
    color: Colors.white,
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.accent,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: Colors.white,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  profileEmail: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 8,
    fontWeight: "500",
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: Colors.accentLight,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.accentDark,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Edit Button
  editProfileButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.backgroundDark,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  editProfileButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.primary,
  },

  // Menu Sections
  menuSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 12,
    marginLeft: 4,
  },
  menuCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.backgroundDark,
    justifyContent: "center",
    alignItems: "center",
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 10,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.white,
  },
  menuItemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  menuValue: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: "500",
  },

  // Logout
  logoutSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  logoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.error,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.error,
  },

  // Footer
  footer: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  footerText: {
    fontSize: 14,
    color: Colors.textLight,
    fontWeight: "600",
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: "500",
  },
});
