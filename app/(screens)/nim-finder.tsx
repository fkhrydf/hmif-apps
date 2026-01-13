import { Colors } from "@/constants/Colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Student {
  id: string;
  nim: string;
  name: string;
  major: string;
  generation: string;
  status: "Aktif" | "Cuti" | "Alumni";
}

// Demo data - replace with actual API call
const DEMO_STUDENTS: Student[] = [
  {
    id: "1",
    nim: "202201001",
    name: "Muhammad Rizki Pratama",
    major: "Informatika",
    generation: "2022",
    status: "Aktif",
  },
  {
    id: "2",
    nim: "202201002",
    name: "Siti Nurhaliza",
    major: "Informatika",
    generation: "2022",
    status: "Aktif",
  },
  {
    id: "3",
    nim: "202301003",
    name: "Ahmad Fauzi",
    major: "Informatika",
    generation: "2023",
    status: "Aktif",
  },
  {
    id: "4",
    nim: "202301004",
    name: "Dewi Lestari",
    major: "Informatika",
    generation: "2023",
    status: "Cuti",
  },
  {
    id: "5",
    nim: "202401005",
    name: "Budi Santoso",
    major: "Informatika",
    generation: "2024",
    status: "Aktif",
  },
  {
    id: "6",
    nim: "202101006",
    name: "Indah Permata Sari",
    major: "Informatika",
    generation: "2021",
    status: "Alumni",
  },
];

export default function NIMFinderScreen() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [students] = useState<Student[]>(DEMO_STUDENTS);

  const filteredStudents = students.filter((student) => {
    const query = searchQuery.toLowerCase();
    return (
      student.nim.toLowerCase().includes(query) ||
      student.name.toLowerCase().includes(query)
    );
  });

  const getStatusColor = (status: Student["status"]) => {
    switch (status) {
      case "Aktif":
        return "#10B981";
      case "Cuti":
        return "#F59E0B";
      case "Alumni":
        return Colors.textMuted;
      default:
        return Colors.textLight;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleStudentPress = (student: Student) => {
    Alert.alert(
      student.name,
      `NIM: ${student.nim}\nJurusan: ${student.major}\nAngkatan: ${student.generation}\nStatus: ${student.status}`,
      [{ text: "OK" }]
    );
  };

  const renderStudentCard = ({ item }: { item: Student }) => {
    return (
      <TouchableOpacity
        style={styles.studentCard}
        onPress={() => handleStudentPress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.studentAvatar}>
          <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
        </View>
        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>{item.name}</Text>
          <View style={styles.studentMeta}>
            <View style={styles.nimBadge}>
              <Ionicons name="card-outline" size={12} color={Colors.primary} />
              <Text style={styles.nimText}>{item.nim}</Text>
            </View>
            <View style={styles.generationBadge}>
              <Ionicons
                name="school-outline"
                size={12}
                color={Colors.textMuted}
              />
              <Text style={styles.generationText}>{item.generation}</Text>
            </View>
          </View>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </TouchableOpacity>
    );
  };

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
            <Ionicons name="search" size={24} color={Colors.primary} />
          </View>
          <Text style={styles.headerTitle}>NIM Finder</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      {/* Info Card */}
      <View style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <Ionicons name="information-circle" size={24} color={Colors.accent} />
        </View>
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>Cari Mahasiswa</Text>
          <Text style={styles.infoText}>
            Masukkan NIM atau nama mahasiswa untuk mencari informasi
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari NIM atau nama mahasiswa..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            keyboardType="default"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery("")}
              activeOpacity={0.7}
            >
              <Ionicons
                name="close-circle"
                size={20}
                color={Colors.textMuted}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Results Count */}
      {searchQuery.length > 0 && (
        <View style={styles.resultsCount}>
          <Text style={styles.resultsText}>
            {filteredStudents.length} hasil ditemukan
          </Text>
        </View>
      )}

      {/* Students List */}
      <FlatList
        data={filteredStudents}
        renderItem={renderStudentCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons
                name={searchQuery ? "search-outline" : "people-outline"}
                size={64}
                color={Colors.textMuted}
              />
            </View>
            <Text style={styles.emptyTitle}>
              {searchQuery ? "Tidak Ditemukan" : "Mulai Pencarian"}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery
                ? `Tidak ada hasil untuk "${searchQuery}"`
                : "Masukkan NIM atau nama mahasiswa untuk memulai"}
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

  // Info Card
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    margin: 16,
    padding: 16,
    backgroundColor: Colors.accentLight,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.accentDark,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: Colors.accentDark,
    lineHeight: 18,
    fontWeight: "500",
  },

  // Search
  searchSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.primary,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    fontWeight: "500",
  },

  // Results Count
  resultsCount: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  resultsText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textLight,
  },

  // List
  listContent: {
    padding: 16,
  },

  // Student Card
  studentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  studentAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.white,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  studentMeta: {
    flexDirection: "row",
    gap: 10,
  },
  nimBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: Colors.backgroundDark,
  },
  nimText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.primary,
  },
  generationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: Colors.backgroundDark,
  },
  generationText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textMuted,
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.white,
    textTransform: "uppercase",
    letterSpacing: 0.5,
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
