import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function DriverProfile() {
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
          <View style={styles.infoRow}>
            <View style={styles.infoBadge}>
              <Ionicons name="star" size={14} color={Colors.accentYellow} />
              <Text style={styles.infoText}>{user?.rating || '5.0'}</Text>
            </View>
            <View style={styles.infoBadge}>
              <Ionicons name="car" size={14} color={Colors.primary} />
              <Text style={styles.infoText}>{user?.total_rides || 0} rides</Text>
            </View>
            <View style={styles.infoBadge}>
              <Ionicons name="diamond" size={14} color="#7C3AED" />
              <Text style={styles.infoText}>{(user?.subscription_tier || 'None').toUpperCase()}</Text>
            </View>
          </View>
        </View>

        <View style={styles.menuSection}>
          <View style={styles.menuItem}>
            <Ionicons name="car" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>Vehicle Info</Text>
            <Text style={styles.menuValue}>{user?.vehicle_info || 'Not set'}</Text>
          </View>
          <View style={styles.menuItem}>
            <Ionicons name="card" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>License</Text>
            <Text style={styles.menuValue}>{user?.license_number || 'Not set'}</Text>
          </View>
          <View style={styles.menuItem}>
            <Ionicons name="call" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>Phone</Text>
            <Text style={styles.menuValue}>{user?.phone || 'Not set'}</Text>
          </View>
          <View style={styles.menuItem}>
            <Ionicons name="shield-checkmark" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>Approved</Text>
            <Text style={[styles.menuValue, { color: user?.approved ? Colors.accentGreen : Colors.accentRed }]}>
              {user?.approved ? 'Yes' : 'Pending'}
            </Text>
          </View>
        </View>

        <TouchableOpacity testID="driver-logout-btn" style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={Colors.accentRed} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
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
  infoRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  infoBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.mutedBg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  infoText: { fontSize: 13, fontWeight: '600', color: Colors.foreground },
  menuSection: { paddingHorizontal: 20, paddingTop: 16 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  menuText: { flex: 1, fontSize: 16, fontWeight: '500', color: Colors.foreground },
  menuValue: { fontSize: 14, color: Colors.muted },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 32, marginHorizontal: 20, paddingVertical: 14, borderRadius: 12, backgroundColor: '#FEF2F2' },
  logoutText: { fontSize: 16, fontWeight: '600', color: Colors.accentRed },
});
