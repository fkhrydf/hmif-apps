import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  getAllMembers,
  getMembersByDivision,
  OrganizationMember,
} from '@/services/organization.service';

export default function OrganizationScreen() {
  const router = useRouter();
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    try {
      setLoading(true);
      const data = await getAllMembers();
      setMembers(data);
    } catch (error) {
      console.error('Error loading members:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMembers();
    setRefreshing(false);
  };

  const handleEmailPress = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handlePhonePress = (phone: string) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  const getDivisionColor = (division: string) => {
    const colors: { [key: string]: string } = {
      'Ketua': '#007AFF',
      'Sekretaris': '#00C853',
      'Bendahara': '#FF9500',
      'Acara': '#9C27B0',
      'Humas': '#FF3B30',
      'Multimedia': '#00BCD4',
      'Riset & Teknologi': '#FF5722',
    };
    return colors[division] || '#666';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000" />
          <Text style={styles.loadingText}>Memuat struktur organisasi...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Struktur Organisasi</Text>
        <Text style={styles.headerSubtitle}>
          Pengurus HMIF UMMI {new Date().getFullYear()}
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {members.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Belum ada data pengurus</Text>
            <Text style={styles.emptySubtext}>
              Struktur organisasi akan muncul di sini
            </Text>
          </View>
        ) : (
          <View style={styles.membersList}>
            {members.map((member, index) => (
              <View key={member.id} style={styles.memberCard}>
                {/* Order Badge */}
                <View style={styles.orderBadge}>
                  <Text style={styles.orderText}>#{member.order}</Text>
                </View>

                {/* Member Photo */}
                <View style={styles.photoContainer}>
                  <Image source={{ uri: member.photo }} style={styles.memberPhoto} />
                  <View
                    style={[
                      styles.divisionIndicator,
                      { backgroundColor: getDivisionColor(member.division) },
                    ]}
                  />
                </View>

                {/* Member Info */}
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{member.name}</Text>
                  <Text style={styles.memberPosition}>{member.position}</Text>
                  
                  <View
                    style={[
                      styles.divisionBadge,
                      { backgroundColor: `${getDivisionColor(member.division)}15` },
                    ]}
                  >
                    <Text
                      style={[
                        styles.divisionText,
                        { color: getDivisionColor(member.division) },
                      ]}
                    >
                      {member.division}
                    </Text>
                  </View>

                  {/* Contact Info */}
                  <View style={styles.contactInfo}>
                    <View style={styles.contactItem}>
                      <Ionicons name="mail-outline" size={14} color="#666" />
                      <Text
                        style={styles.contactText}
                        onPress={() => handleEmailPress(member.email)}
                      >
                        {member.email}
                      </Text>
                    </View>

                    <View style={styles.contactItem}>
                      <Ionicons name="card-outline" size={14} color="#666" />
                      <Text style={styles.contactText}>{member.nim}</Text>
                    </View>

                    {member.phone && (
                      <View style={styles.contactItem}>
                        <Ionicons name="call-outline" size={14} color="#666" />
                        <Text
                          style={styles.contactText}
                          onPress={() => handlePhonePress(member.phone)}
                        >
                          {member.phone}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  content: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  membersList: {
    paddingHorizontal: 24,
    gap: 16,
  },
  memberCard: {
    backgroundColor: '#fafafa',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    position: 'relative',
  },
  orderBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#000',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    zIndex: 10,
  },
  orderText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  memberPhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#e0e0e0',
    borderWidth: 4,
    borderColor: '#fff',
  },
  divisionIndicator: {
    position: 'absolute',
    bottom: 0,
    right: '35%',
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#fff',
  },
  memberInfo: {
    alignItems: 'center',
  },
  memberName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  memberPosition: {
    fontSize: 15,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center',
  },
  divisionBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
    marginBottom: 16,
  },
  divisionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  contactInfo: {
    width: '100%',
    gap: 8,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  contactText: {
    fontSize: 13,
    color: '#666',
    flex: 1,
  },
  bottomSpace: {
    height: 40,
  },
});