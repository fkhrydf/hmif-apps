import { Colors } from "@/constants/Colors";
import { useAuth } from "@/context/AuthContext";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Member {
  id: string;
  name: string;
  role: string;
  division: string;
  photo?: string;
  email?: string;
  phone?: string;
  generation?: string;
}

const DIVISIONS = [
  "Semua",
  "Ketua & Wakil",
  "Sekretaris",
  "Bendahara",
  "Divisi IT",
  "Divisi Humas",
  "Divisi Acara",
  "Divisi Media",
];

// Demo data - replace with actual API call
const DEMO_MEMBERS: Member[] = [
  {
    id: "1",
    name: "Muhammad Rizki",
    role: "Ketua HMIF",
    division: "Ketua & Wakil",
    generation: "2022",
    email: "rizki@hmif.ummi.ac.id",
    phone: "+62 812-3456-7890",
  },
  {
    id: "2",
    name: "Siti Nurhaliza",
    role: "Wakil Ketua",
    division: "Ketua & Wakil",
    generation: "2022",
    email: "siti@hmif.ummi.ac.id",
    phone: "+62 813-4567-8901",
  },
  {
    id: "3",
    name: "Ahmad Fauzi",
    role: "Sekretaris",
    division: "Sekretaris",
    generation: "2023",
    email: "fauzi@hmif.ummi.ac.id",
    phone: "+62 814-5678-9012",
  },
  {
    id: "4",
    name: "Dewi Lestari",
    role: "Bendahara",
    division: "Bendahara",
    generation: "2023",
    email: "dewi@hmif.ummi.ac.id",
    phone: "+62 815-6789-0123",
  },
  {
    id: "5",
    name: "Budi Santoso",
    role: "Ketua Divisi IT",
    division: "Divisi IT",
    generation: "2023",
    email: "budi@hmif.ummi.ac.id",
    phone: "+62 816-7890-1234",
  },
  {
    id: "6",
    name: "Indah Permata",
    role: "Anggota Divisi IT",
    division: "Divisi IT",
    generation: "2024",
    email: "indah@hmif.ummi.ac.id",
    phone: "+62 817-8901-2345",
  },
  {
    id: "7",
    name: "Riko Saputra",
    role: "Ketua Divisi Humas",
    division: "Divisi Humas",
    generation: "2023",
    email: "riko@hmif.ummi.ac.id",
    phone: "+62 818-9012-3456",
  },
  {
    id: "8",
    name: "Nia Rahayu",
    role: "Anggota Divisi Humas",
    division: "Divisi Humas",
    generation: "2024",
    email: "nia@hmif.ummi.ac.id",
    phone: "+62 819-0123-4567",
  },
];

export default function MembersScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("Semua");
  const [members, setMembers] = useState<Member[]>(DEMO_MEMBERS);

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.role.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDivision =
      selectedDivision === "Semua" || member.division === selectedDivision;

    return matchesSearch && matchesDivision;
  });

  const handleCall = (phone?: string) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  const handleEmail = (email?: string) => {
    if (email) {
      Linking.openURL(`mailto:${email}`);
    }
  };

  const handleWhatsApp = (phone?: string) => {
    if (phone) {
      const cleanPhone = phone.replace(/[^0-9]/g, "");
      Linking.openURL(`https://wa.me/${cleanPhone}`);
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

  const renderMemberCard = ({ item }: { item: Member }) => {
    return (
      <TouchableOpacity
        style={styles.memberCard}
        onPress={() => {}}
        activeOpacity={0.9}
      >
        {/* Member Info */}
        <View style={styles.memberHeader}>
          <View style={styles.memberAvatar}>
            {item.photo ? (
              <Image source={{ uri: item.photo }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
            )}
          </View>
          <View style={styles.memberInfo}>
            <Text style={styles.memberName}>{item.name}</Text>
            <Text style={styles.memberRole}>{item.role}</Text>
            {item.generation && (
              <View style={styles.generationBadge}>
                <Ionicons
                  name="school-outline"
                  size={12}
                  color={Colors.accentDark}
                />
                <Text style={styles.generationText}>
                  Angkatan {item.generation}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Contact Actions */}
        <View style={styles.contactActions}>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={() => handleWhatsApp(item.phone)}
            activeOpacity={0.7}
          >
            <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={() => handleCall(item.phone)}
            activeOpacity={0.7}
          >
            <Ionicons name="call" size={20} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={() => handleEmail(item.email)}
            activeOpacity={0.7}
          >
            <Ionicons name="mail" size={20} color={Colors.accent} />
          </TouchableOpacity>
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
            <Ionicons name="people" size={24} color={Colors.primary} />
          </View>
          <Text style={styles.headerTitle}>Anggota</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      {/* Stats Card */}
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{members.length}</Text>
          <Text style={styles.statLabel}>Total Anggota</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>7</Text>
          <Text style={styles.statLabel}>Divisi</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>4</Text>
          <Text style={styles.statLabel}>Kepengurusan</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari nama atau jabatan..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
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

      {/* Division Filter */}
      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContent}
        >
          {DIVISIONS.map((division) => (
            <TouchableOpacity
              key={division}
              style={[
                styles.filterChip,
                selectedDivision === division && styles.filterChipActive,
              ]}
              onPress={() => setSelectedDivision(division)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedDivision === division && styles.filterChipTextActive,
                ]}
              >
                {division}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Members List */}
      <FlatList
        data={filteredMembers}
        renderItem={renderMemberCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons
                name="people-outline"
                size={64}
                color={Colors.textMuted}
              />
            </View>
            <Text style={styles.emptyTitle}>Tidak Ada Anggota</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery
                ? `Tidak ada hasil untuk "${searchQuery}"`
                : "Belum ada anggota yang terdaftar"}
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

  // Stats Card
  statsCard: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    margin: 16,
    padding: 20,
    backgroundColor: Colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: Colors.textLight,
    fontWeight: "600",
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.borderLight,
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
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    fontWeight: "500",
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
    fontWeight: "700",
  },

  // List
  listContent: {
    padding: 16,
  },

  // Member Card
  memberCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  memberHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 16,
  },
  memberAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarText: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.white,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  memberRole: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textLight,
    marginBottom: 8,
  },
  generationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: Colors.accentLight,
  },
  generationText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.accentDark,
  },

  // Contact Actions
  contactActions: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  contactButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.backgroundDark,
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
