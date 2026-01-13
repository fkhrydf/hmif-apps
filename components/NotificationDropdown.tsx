import React, { useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
  ScrollView,
  Platform,
  StatusBar,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "@/constants/Colors";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  icon: string;
  color: string;
}

interface NotificationDropdownProps {
  visible: boolean;
  onClose: () => void;
  notifications: Notification[];
}

export default function NotificationDropdown({
  visible,
  onClose,
  notifications,
}: NotificationDropdownProps) {
  const slideAnim = useRef(new Animated.Value(-500)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) {
      // Slide down and fade in
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Slide up and fade out
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -500,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <TouchableWithoutFeedback onPress={onClose}>
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        <TouchableWithoutFeedback>
          <Animated.View
            style={[
              styles.container,
              {
                transform: [{ translateY: slideAnim }],
                paddingTop: insets.top || (Platform.OS === "android" ? StatusBar.currentHeight : 0),
              },
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <View style={styles.headerLeft}>
                  <View style={styles.headerIconContainer}>
                    <Ionicons name="notifications" size={24} color={Colors.white} />
                  </View>
                  <Text style={styles.headerTitle}>Notifikasi</Text>
                </View>
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeButton}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close" size={24} color={Colors.white} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Notifications List */}
            <ScrollView
              style={styles.notificationsList}
              showsVerticalScrollIndicator={false}
              bounces={true}
            >
              {notifications.map((notif, index) => (
                <TouchableOpacity
                  key={notif.id}
                  style={[
                    styles.notificationItem,
                    index === notifications.length - 1 && styles.lastItem,
                  ]}
                  onPress={onClose}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.notificationIcon,
                      { backgroundColor: notif.color + "20" },
                    ]}
                  >
                    <Ionicons
                      name={notif.icon as any}
                      size={22}
                      color={notif.color}
                    />
                  </View>
                  <View style={styles.notificationContent}>
                    <Text style={styles.notificationTitle}>{notif.title}</Text>
                    <Text style={styles.notificationMessage} numberOfLines={2}>
                      {notif.message}
                    </Text>
                    <View style={styles.notificationFooter}>
                      <Ionicons name="time-outline" size={12} color={Colors.textMuted} />
                      <Text style={styles.notificationTime}>{notif.time}</Text>
                    </View>
                  </View>
                  <View style={styles.unreadDot} />
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Footer */}
            <View style={styles.footerContainer}>
              <TouchableOpacity
                style={styles.footerButton}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Text style={styles.footerButtonText}>Tandai Semua Terbaca</Text>
              </TouchableOpacity>
              <View style={styles.footerDivider} />
              <TouchableOpacity
                style={styles.footerButton}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Text style={styles.footerButtonText}>Lihat Semua</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.accent} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </TouchableWithoutFeedback>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    zIndex: 9999,
  },
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    maxHeight: height * 0.7,
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
    overflow: "hidden",
  },

  // Header
  header: {
    backgroundColor: Colors.primary,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(212, 175, 55, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.white,
    letterSpacing: -0.5,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },

  // Notifications
  notificationsList: {
    maxHeight: height * 0.5,
  },
  notificationItem: {
    flexDirection: "row",
    padding: 20,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    backgroundColor: Colors.white,
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  notificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  notificationContent: {
    flex: 1,
    gap: 6,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 2,
  },
  notificationMessage: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 20,
  },
  notificationFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.accent,
    marginTop: 4,
  },

  // Footer
  footerContainer: {
    backgroundColor: Colors.backgroundDark,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  footerButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    gap: 6,
  },
  footerDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.accent,
  },
});
