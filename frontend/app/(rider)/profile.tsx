import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function RiderProfile() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={Colors.primary} />
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color={Colors.accentYellow} />
            <Text style={styles.ratingText}>{user?.rating || '5.0'}</Text>
            <Text style={styles.ridesText}>{user?.total_rides || 0} rides</Text>
          </View>
        </View>

        <View style={styles.menuSection}>
          <View style={styles.menuItem}>
            <Ionicons name="card" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>Payment Methods</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
          </View>
          <View style={styles.menuItem}>
            <Ionicons name="shield-checkmark" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>Safety</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
          </View>
          <View style={styles.menuItem}>
            <Ionicons name="help-circle" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
          </View>
          <View style={styles.menuItem}>
            <Ionicons name="document-text" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>Terms & Privacy</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
          </View>
        </View>

        <TouchableOpacity testID="logout-btn" style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={Colors.accentRed} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>DirectRide v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },
  header: { alignItems: 'center', paddingVertical: 24, borderBottomWidth: 1, borderBottomColor: Colors.border },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  name: { fontSize: 22, fontWeight: '800', color: Colors.foreground },
  email: { fontSize: 14, color: Colors.muted, marginTop: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  ratingText: { fontSize: 15, fontWeight: '700', color: Colors.foreground },
  ridesText: { fontSize: 14, color: Colors.muted, marginLeft: 8 },
  menuSection: { paddingHorizontal: 20, paddingTop: 16 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: Colors.border },
  menuText: { flex: 1, fontSize: 16, fontWeight: '500', color: Colors.foreground },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 32, marginHorizontal: 20, paddingVertical: 14, borderRadius: 12, backgroundColor: '#FEF2F2' },
  logoutText: { fontSize: 16, fontWeight: '600', color: Colors.accentRed },
  version: { textAlign: 'center', fontSize: 13, color: Colors.muted, marginTop: 24 },
});
