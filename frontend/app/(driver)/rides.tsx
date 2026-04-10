import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DriverRides() {
  const [pendingRides, setPendingRides] = useState<any[]>([]);
  const [activeRide, setActiveRide] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  useEffect(() => { loadRides(); const i = setInterval(loadRides, 5000); return () => clearInterval(i); }, []);

  const loadRides = async () => {
    try {
      const [pending, active] = await Promise.all([
        api('/driver/rides/pending'),
        api('/driver/rides/active'),
      ]);
      setPendingRides(pending);
      setActiveRide(active.ride);
    } catch {} finally { setLoading(false); }
  };

  const acceptRide = async (rideId: string) => {
    setActionLoading(rideId);
    try {
      await api(`/driver/rides/${rideId}/accept`, { method: 'POST' });
      loadRides();
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setActionLoading(''); }
  };

  const startRide = async (rideId: string) => {
    setActionLoading('start');
    try {
      await api(`/driver/rides/${rideId}/start`, { method: 'POST' });
      loadRides();
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setActionLoading(''); }
  };

  const completeRide = async (rideId: string) => {
    setActionLoading('complete');
    try {
      await api(`/driver/rides/${rideId}/complete`, { method: 'POST' });
      Alert.alert('Ride Completed', 'Great job! The fare has been added to your earnings.');
      loadRides();
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setActionLoading(''); }
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>My Rides</Text>

      {/* Active Ride */}
      {activeRide && (
        <View style={styles.activeCard}>
          <View style={styles.activeHeader}>
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>
                {activeRide.status === 'accepted' ? 'ACCEPTED' : 'IN PROGRESS'}
              </Text>
            </View>
            <Text style={styles.activeFare}>${activeRide.fare_estimate?.toFixed(2)}</Text>
          </View>
          <View style={styles.routeInfo}>
            <View style={styles.routePoint}>
              <View style={[styles.dot, { backgroundColor: Colors.accentGreen }]} />
              <Text style={styles.routeText}>{activeRide.pickup?.address}</Text>
            </View>
            <View style={styles.routePoint}>
              <View style={[styles.dot, { backgroundColor: Colors.accentRed }]} />
              <Text style={styles.routeText}>{activeRide.dropoff?.address}</Text>
            </View>
          </View>
          <Text style={styles.riderName}>Rider: {activeRide.rider_name}</Text>
          <View style={styles.actionRow}>
            {activeRide.status === 'accepted' && (
              <TouchableOpacity testID="start-ride-btn" style={styles.actionBtn} onPress={() => startRide(activeRide.ride_id)}>
                {actionLoading === 'start' ? <ActivityIndicator color="#FFF" /> :
                  <><Ionicons name="play" size={18} color="#FFF" /><Text style={styles.actionBtnText}>Start Ride</Text></>}
              </TouchableOpacity>
            )}
            {activeRide.status === 'in_progress' && (
              <TouchableOpacity testID="complete-ride-btn" style={[styles.actionBtn, { backgroundColor: Colors.accentGreen }]}
                onPress={() => completeRide(activeRide.ride_id)}>
                {actionLoading === 'complete' ? <ActivityIndicator color="#FFF" /> :
                  <><Ionicons name="checkmark-circle" size={18} color="#FFF" /><Text style={styles.actionBtnText}>Complete Ride</Text></>}
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Pending Rides */}
      <Text style={styles.sectionTitle}>
        Pending Requests ({pendingRides.length})
      </Text>
      {pendingRides.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="car-outline" size={40} color={Colors.muted} />
          <Text style={styles.emptyText}>No pending ride requests</Text>
          <Text style={styles.emptySubtext}>Stay online to receive rides</Text>
        </View>
      ) : (
        <FlatList data={pendingRides} keyExtractor={item => item.ride_id}
          renderItem={({ item }) => (
            <View testID={`pending-ride-${item.ride_id}`} style={styles.pendingCard}>
              <View style={styles.pendingHeader}>
                <Text style={styles.pendingFare}>${item.fare_estimate?.toFixed(2)}</Text>
                <Text style={styles.pendingDistance}>{item.distance_km} km</Text>
              </View>
              <View style={styles.routeInfo}>
                <View style={styles.routePoint}>
                  <View style={[styles.dot, { backgroundColor: Colors.accentGreen }]} />
                  <Text style={styles.routeText} numberOfLines={1}>{item.pickup?.address}</Text>
                </View>
                <View style={styles.routePoint}>
                  <View style={[styles.dot, { backgroundColor: Colors.accentRed }]} />
                  <Text style={styles.routeText} numberOfLines={1}>{item.dropoff?.address}</Text>
                </View>
              </View>
              <TouchableOpacity testID={`accept-ride-${item.ride_id}`} style={styles.acceptBtn}
                onPress={() => acceptRide(item.ride_id)} disabled={actionLoading === item.ride_id}>
                {actionLoading === item.ride_id ? <ActivityIndicator color="#FFF" /> :
                  <Text style={styles.acceptBtnText}>Accept Ride</Text>}
              </TouchableOpacity>
            </View>
          )} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  title: { fontSize: 28, fontWeight: '800', color: Colors.foreground, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  activeCard: { marginHorizontal: 16, backgroundColor: Colors.foreground, borderRadius: 16, padding: 16, marginBottom: 16 },
  activeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  activeBadge: { backgroundColor: Colors.accentGreen, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  activeBadgeText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  activeFare: { fontSize: 24, fontWeight: '800', color: '#FFF' },
  routeInfo: { gap: 6, marginTop: 12 },
  routePoint: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  routeText: { fontSize: 14, color: '#FFF', flex: 1, opacity: 0.9 },
  riderName: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 8 },
  actionRow: { marginTop: 12 },
  actionBtn: { flexDirection: 'row', gap: 8, backgroundColor: Colors.primary, paddingVertical: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  actionBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.foreground, paddingHorizontal: 20, marginBottom: 12 },
  emptyState: { alignItems: 'center', paddingTop: 40, gap: 8 },
  emptyText: { fontSize: 16, fontWeight: '600', color: Colors.foreground },
  emptySubtext: { fontSize: 14, color: Colors.muted },
  pendingCard: { backgroundColor: Colors.cardBg, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: Colors.border },
  pendingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  pendingFare: { fontSize: 20, fontWeight: '800', color: Colors.foreground },
  pendingDistance: { fontSize: 14, color: Colors.muted, fontWeight: '500' },
  acceptBtn: { backgroundColor: Colors.accentGreen, paddingVertical: 10, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  acceptBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});
