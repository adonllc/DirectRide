import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { api } from '../../src/api';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DriverDashboard() {
  const { user, refreshUser } = useAuth();
  const [isOnline, setIsOnline] = useState(user?.is_online || false);
  const [earnings, setEarnings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [earningsData, statsData] = await Promise.all([
        api('/driver/earnings'),
        api('/driver/stats'),
      ]);
      setEarnings(earningsData);
      setIsOnline(statsData?.is_online || false);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const toggleOnline = async () => {
    try {
      const newStatus = !isOnline;
      await api('/driver/status', {
        method: 'PUT',
        body: JSON.stringify({ is_online: newStatus, lat: 40.758, lng: -73.985 }),
      });
      setIsOnline(newStatus);
    } catch {}
  };

  const tierColors: any = { basic: '#71717A', pro: '#2563EB', elite: '#7C3AED' };
  const tierColor = tierColors[user?.subscription_tier] || Colors.muted;

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hey, {user?.name?.split(' ')[0]}</Text>
            <View style={styles.tierBadge}>
              <Ionicons name="diamond" size={14} color={tierColor} />
              <Text style={[styles.tierText, { color: tierColor }]}>
                {(user?.subscription_tier || 'none').toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={styles.onlineToggle}>
            <Text style={styles.onlineLabel}>{isOnline ? 'Online' : 'Offline'}</Text>
            <Switch testID="online-toggle" value={isOnline} onValueChange={toggleOnline}
              trackColor={{ true: Colors.accentGreen, false: '#D4D4D8' }}
              thumbColor="#FFF" />
          </View>
        </View>

        {/* Status Banner */}
        <View style={[styles.statusBanner, { backgroundColor: isOnline ? '#DCFCE7' : '#FEF2F2' }]}>
          <Ionicons name={isOnline ? 'radio-button-on' : 'radio-button-off'} size={16}
            color={isOnline ? Colors.accentGreen : Colors.accentRed} />
          <Text style={[styles.statusText, { color: isOnline ? '#166534' : '#991B1B' }]}>
            {isOnline ? 'You are accepting rides' : 'You are offline - Go online to accept rides'}
          </Text>
        </View>

        {/* Earnings Cards */}
        <View style={styles.earningsGrid}>
          <View style={[styles.earningCard, { backgroundColor: Colors.foreground }]}>
            <Text style={styles.earningLabel2}>Today</Text>
            <Text style={styles.earningAmount2}>${earnings?.today_earnings?.toFixed(2) || '0.00'}</Text>
            <Text style={styles.earningRides2}>{earnings?.today_rides || 0} rides</Text>
          </View>
          <View style={styles.earningCard}>
            <Text style={styles.earningLabel}>This Week</Text>
            <Text style={styles.earningAmount}>${earnings?.week_earnings?.toFixed(2) || '0.00'}</Text>
            <Text style={styles.earningRides}>{earnings?.week_rides || 0} rides</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="cash" size={24} color={Colors.accentGreen} />
            <Text style={styles.statValue}>${earnings?.total_earnings?.toFixed(2) || '0.00'}</Text>
            <Text style={styles.statLabel}>Total Earnings</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="car" size={24} color={Colors.primary} />
            <Text style={styles.statValue}>{earnings?.total_rides || 0}</Text>
            <Text style={styles.statLabel}>Total Rides</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="star" size={24} color={Colors.accentYellow} />
            <Text style={styles.statValue}>{user?.rating || '5.0'}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
        </View>

        {/* 100% Badge */}
        <View style={styles.driverBadge}>
          <Ionicons name="checkmark-circle" size={24} color={Colors.accentGreen} />
          <View style={{ flex: 1 }}>
            <Text style={styles.badgeTitle}>100% Goes to You</Text>
            <Text style={styles.badgeDesc}>DirectRide never takes a cut from your rides. Your earnings are 100% yours.</Text>
          </View>
        </View>

        {/* Recent Rides */}
        {earnings?.recent_rides?.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.sectionTitle}>Recent Rides</Text>
            {earnings.recent_rides.slice(0, 3).map((ride: any) => (
              <TouchableOpacity key={ride.ride_id} style={styles.recentRide} activeOpacity={0.7}
                onPress={() => Alert.alert('Ride Details', `Route: ${ride.pickup?.address} → ${ride.dropoff?.address}\nFare: $${ride.actual_fare?.toFixed(2)}\nDistance: ${ride.distance_km} km\nDate: ${new Date(ride.completed_at || ride.created_at).toLocaleDateString()}`)}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recentRoute}>{ride.pickup?.address} → {ride.dropoff?.address}</Text>
                  <Text style={styles.recentDate}>{new Date(ride.completed_at || ride.created_at).toLocaleDateString()}</Text>
                </View>
                <Text style={styles.recentFare}>${ride.actual_fare?.toFixed(2)}</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.muted} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  greeting: { fontSize: 26, fontWeight: '800', color: Colors.foreground },
  tierBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  tierText: { fontSize: 13, fontWeight: '700' },
  onlineToggle: { alignItems: 'center', gap: 4 },
  onlineLabel: { fontSize: 13, fontWeight: '600', color: Colors.muted },
  statusBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 16, padding: 12, borderRadius: 12, marginBottom: 16 },
  statusText: { fontSize: 14, fontWeight: '600' },
  earningsGrid: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, marginBottom: 16 },
  earningCard: { flex: 1, backgroundColor: Colors.cardBg, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border },
  earningLabel: { fontSize: 13, color: Colors.muted, fontWeight: '500' },
  earningAmount: { fontSize: 28, fontWeight: '800', color: Colors.foreground, marginTop: 4 },
  earningRides: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  earningLabel2: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  earningAmount2: { fontSize: 28, fontWeight: '800', color: '#FFF', marginTop: 4 },
  earningRides2: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: Colors.cardBg, borderRadius: 14, padding: 14, alignItems: 'center', gap: 4, borderWidth: 1, borderColor: Colors.border },
  statValue: { fontSize: 18, fontWeight: '800', color: Colors.foreground },
  statLabel: { fontSize: 11, color: Colors.muted, fontWeight: '500' },
  driverBadge: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, padding: 16, backgroundColor: '#F0FDF4', borderRadius: 14, marginBottom: 16, borderWidth: 1, borderColor: '#BBF7D0' },
  badgeTitle: { fontSize: 16, fontWeight: '700', color: '#166534' },
  badgeDesc: { fontSize: 13, color: '#166534', marginTop: 2, opacity: 0.8 },
  recentSection: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.foreground, marginBottom: 12 },
  recentRide: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  recentRoute: { fontSize: 14, fontWeight: '500', color: Colors.foreground },
  recentDate: { fontSize: 12, color: Colors.muted, marginTop: 2 },
  recentFare: { fontSize: 16, fontWeight: '700', color: Colors.accentGreen },
});
