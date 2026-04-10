import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/context/AuthContext';
import { useRouter } from 'expo-router';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const data = await api('/admin/analytics');
      setAnalytics(data);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleLogout = async () => { await logout(); router.replace('/'); };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );

  const stats = [
    { label: 'Total Riders', value: analytics?.total_riders || 0, icon: 'people', color: Colors.primary },
    { label: 'Total Drivers', value: analytics?.total_drivers || 0, icon: 'car', color: '#7C3AED' },
    { label: 'Active Drivers', value: analytics?.active_drivers || 0, icon: 'radio-button-on', color: Colors.accentGreen },
    { label: 'Total Rides', value: analytics?.total_rides || 0, icon: 'navigate', color: '#F59E0B' },
    { label: 'Completed Rides', value: analytics?.completed_rides || 0, icon: 'checkmark-circle', color: Colors.accentGreen },
    { label: 'Active Subs', value: analytics?.active_subscriptions || 0, icon: 'diamond', color: '#EC4899' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Admin Panel</Text>
            <Text style={styles.subtitle}>DirectRide Dashboard</Text>
          </View>
          <TouchableOpacity testID="admin-logout-btn" onPress={handleLogout} style={styles.logoutIcon}>
            <Ionicons name="log-out-outline" size={22} color={Colors.accentRed} />
          </TouchableOpacity>
        </View>

        {/* Revenue Card */}
        <View style={styles.revenueCard}>
          <Text style={styles.revenueLabel}>Total Subscription Revenue</Text>
          <Text style={styles.revenueAmount}>${analytics?.total_revenue?.toFixed(2) || '0.00'}</Text>
          <View style={styles.revenueBadge}>
            <Ionicons name="trending-up" size={14} color={Colors.accentGreen} />
            <Text style={styles.revenueBadgeText}>From driver subscriptions only</Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {stats.map((stat, i) => (
            <View key={i} testID={`admin-stat-${stat.label.toLowerCase().replace(/\s/g, '-')}`} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${stat.color}15` }]}>
                <Ionicons name={stat.icon as any} size={22} color={stat.color} />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Business Model Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Revenue Model</Text>
          <View style={styles.infoRow}>
            <Ionicons name="checkmark-circle" size={16} color={Colors.accentGreen} />
            <Text style={styles.infoText}>Driver subscription fees (primary)</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="checkmark-circle" size={16} color={Colors.accentGreen} />
            <Text style={styles.infoText}>No ride commissions - 100% to drivers</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="checkmark-circle" size={16} color={Colors.accentGreen} />
            <Text style={styles.infoText}>Premium boosts & analytics add-ons</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.foreground },
  subtitle: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  logoutIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FEF2F2', justifyContent: 'center', alignItems: 'center' },
  revenueCard: { marginHorizontal: 16, backgroundColor: Colors.foreground, borderRadius: 18, padding: 20, marginBottom: 16 },
  revenueLabel: { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  revenueAmount: { fontSize: 36, fontWeight: '800', color: '#FFF', marginTop: 4 },
  revenueBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  revenueBadgeText: { fontSize: 13, color: Colors.accentGreen },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16, marginBottom: 16 },
  statCard: { width: '48%', backgroundColor: Colors.cardBg, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.border },
  statIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  statValue: { fontSize: 24, fontWeight: '800', color: Colors.foreground },
  statLabel: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  infoCard: { marginHorizontal: 16, backgroundColor: '#F0FDF4', borderRadius: 14, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: '#BBF7D0' },
  infoTitle: { fontSize: 16, fontWeight: '700', color: '#166534', marginBottom: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  infoText: { fontSize: 14, color: '#166534' },
});
