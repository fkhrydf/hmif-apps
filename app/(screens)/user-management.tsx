import { useAuth } from "@/context/AuthContext";
import {
  getAllUsers,
  updateUserRole,
  UserData,
} from "@/services/admin.service";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function UserManagementScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [users, setUsers] = useState<UserData[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "admin" | "user">("all");

  useEffect(() => {
    if (user?.role !== "admin") {
      router.back();
      return;
    }
    loadUsers();
  }, [user]);

  useEffect(() => {
    filterUsers();
  }, [searchQuery, filter, users]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getAllUsers();
      setUsers(data);
    } catch (error) {
      Alert.alert("Error", "Gagal memuat data pengguna");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUsers();
    setRefreshing(false);
  };

  const filterUsers = () => {
    let filtered = users;

    // Filter by role
    if (filter !== "all") {
      filtered = filtered.filter((u) => u.role === filter);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (u) =>
          u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          u.nim?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  };

  const handleToggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "admin" ? "user" : "admin";
    const action = newRole === "admin" ? "jadikan admin" : "hapus admin";

    Alert.alert(
      "Konfirmasi",
      `Yakin ingin ${action} pengguna ini?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Ya",
          onPress: async () => {
            try {
              await updateUserRole(userId, newRole as "user" | "admin");
              Alert.alert("Berhasil", "Role pengguna berhasil diubah");
              loadUsers();
            } catch (error) {
              Alert.alert("Error", "Gagal mengubah role pengguna");
            }
          },
        },
      ]
    );
  };

  const renderUserCard = ({ item }: { item: UserData }) => (
    <View style={styles.userCard}>
      <View style={styles.userInfo}>
        <View style={styles.userAvatar}>
          <Ionicons name="person" size={24} color="#fff" />
        </View>
        <View style={styles.userDetails}>
          <View style={styles.userHeader}>
            <Text style={styles.userName}>{item.name}</Text>
            {item.role === "admin" && (
              <View style={styles.adminBadge}>
                <Ionicons name="shield-checkmark" size={12} color="#fff" />
                <Text style={styles.adminBadgeText}>Admin</Text>
              </View>
            )}
          </View>
          <Text style={styles.userEmail}>{item.email}</Text>
          {item.nim && (
            <View style={styles.userMeta}>
              <Ionicons name="card" size={12} color="#757575" />
              <Text style={styles.userMetaText}>
                {item.nim} • {item.angkatan}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Actions */}
      {item.uid !== user?.uid && (
        <TouchableOpacity
          style={[
            styles.roleButton,
            item.role === "admin" ? styles.roleButtonRemove : styles.roleButtonMake,
          ]}
          onPress={() => handleToggleRole(item.uid, item.role)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={item.role === "admin" ? "remove-circle" : "add-circle"}
            size={18}
            color={item.role === "admin" ? "#F44336" : "#4CAF50"}
          />
          <Text
            style={[
              styles.roleButtonText,
              item.role === "admin" ? styles.roleButtonTextRemove : styles.roleButtonTextMake,
            ]}
          >
            {item.role === "admin" ? "Hapus Admin" : "Jadikan Admin"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="people-outline" size={64} color="#BDBDBD" />
      <Text style={styles.emptyTitle}>Tidak Ada Pengguna</Text>
      <Text style={styles.emptySubtitle}>
        {searchQuery ? "Coba kata kunci lain" : "Belum ada pengguna terdaftar"}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>Memuat data pengguna...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <Stack.Screen
        options={{
          title: "Kelola Anggota",
          headerStyle: { backgroundColor: "#fff" },
          headerTintColor: "#000",
          headerTitleStyle: { fontWeight: "700", fontSize: 18 },
          headerShadowVisible: true,
        }}
      />

      {/* Search & Filter */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#757575" />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari nama, email, atau NIM..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#BDBDBD"
          />
          {searchQuery !== "" && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={20} color="#757575" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          <TouchableOpacity
            style={[styles.filterTab, filter === "all" && styles.filterTabActive]}
            onPress={() => setFilter("all")}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === "all" && styles.filterTabTextActive,
              ]}
            >
              Semua ({users.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterTab, filter === "admin" && styles.filterTabActive]}
            onPress={() => setFilter("admin")}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === "admin" && styles.filterTabTextActive,
              ]}
            >
              Admin ({users.filter((u) => u.role === "admin").length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterTab, filter === "user" && styles.filterTabActive]}
            onPress={() => setFilter("user")}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === "user" && styles.filterTabTextActive,
              ]}
            >
              User ({users.filter((u) => u.role === "user").length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* User List */}
      <FlatList
        data={filteredUsers}
        renderItem={renderUserCard}
        keyExtractor={(item) => item.uid}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#000" />
        }
      />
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

  // Search Section
  searchSection: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E5E5EA",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#000",
    marginLeft: 8,
  },

  // Filter Tabs
  filterTabs: {
    flexDirection: "row",
    gap: 8,
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
  },
  filterTabActive: {
    backgroundColor: "#000",
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#666",
  },
  filterTabTextActive: {
    color: "#fff",
  },

  // List
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },

  // User Card
  userCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  userInfo: {
    flexDirection: "row",
    marginBottom: 12,
  },
  userAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
  },
  adminBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    backgroundColor: "#000",
    borderRadius: 12,
  },
  adminBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#fff",
    textTransform: "uppercase",
  },
  userEmail: {
    fontSize: 14,
    color: "#666",
    marginBottom: 6,
  },
  userMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  userMetaText: {
    fontSize: 12,
    color: "#757575",
  },

  // Role Button
  roleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  roleButtonMake: {
    backgroundColor: "#E8F5E9",
    borderColor: "#4CAF50",
  },
  roleButtonRemove: {
    backgroundColor: "#FFEBEE",
    borderColor: "#F44336",
  },
  roleButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  roleButtonTextMake: {
    color: "#4CAF50",
  },
  roleButtonTextRemove: {
    color: "#F44336",
  },

  // Empty State
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#757575",
    textAlign: "center",
  },
});