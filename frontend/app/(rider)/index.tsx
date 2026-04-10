import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, ActivityIndicator, Alert, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { api } from '../../src/api';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');
const LOCATIONS = [
  { name: 'Times Square', lat: 40.7580, lng: -73.9855 },
  { name: 'Central Park', lat: 40.7829, lng: -73.9654 },
  { name: 'Brooklyn Bridge', lat: 40.7061, lng: -73.9969 },
  { name: 'JFK Airport', lat: 40.6413, lng: -73.7781 },
  { name: 'Grand Central', lat: 40.7527, lng: -73.9772 },
  { name: 'Wall Street', lat: 40.7074, lng: -74.0113 },
  { name: 'Harlem', lat: 40.8116, lng: -73.9465 },
  { name: 'SoHo', lat: 40.7233, lng: -73.9985 },
];

type Step = 'idle' | 'pickup' | 'dropoff' | 'estimate' | 'booking' | 'active';

export default function RiderHome() {
  const { user } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<Step>('idle');
  const [pickup, setPickup] = useState<any>(null);
  const [dropoff, setDropoff] = useState<any>(null);
  const [estimate, setEstimate] = useState<any>(null);
  const [activeRide, setActiveRide] = useState<any>(null);
  const [nearbyDrivers, setNearbyDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkActiveRide();
    loadNearbyDrivers();
  }, []);

  const checkActiveRide = async () => {
    try {
      const data = await api('/rides/active');
      if (data.ride) { setActiveRide(data); setStep('active'); }
    } catch {}
  };

  const loadNearbyDrivers = async () => {
    try {
      const drivers = await api('/drivers/nearby?lat=40.758&lng=-73.985');
      setNearbyDrivers(drivers);
    } catch {}
  };

  const getEstimate = async () => {
    if (!pickup || !dropoff) return;
    setLoading(true);
    try {
      const data = await api('/rides/estimate', {
        method: 'POST',
        body: JSON.stringify({
          pickup_lat: pickup.lat, pickup_lng: pickup.lng,
          dropoff_lat: dropoff.lat, dropoff_lng: dropoff.lng,
          pickup_address: pickup.name, dropoff_address: dropoff.name,
        }),
      });
      setEstimate(data);
      setStep('estimate');
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  };

  const bookRide = async () => {
    if (!pickup || !dropoff || !estimate) return;
    setLoading(true);
    try {
      const ride = await api('/rides/book', {
        method: 'POST',
        body: JSON.stringify({
          pickup_lat: pickup.lat, pickup_lng: pickup.lng,
          dropoff_lat: dropoff.lat, dropoff_lng: dropoff.lng,
          pickup_address: pickup.name, dropoff_address: dropoff.name,
          fare_estimate: estimate.fare_estimate,
        }),
      });
      setActiveRide({ ride });
      setStep('active');
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  };

  const resetBooking = () => {
    setStep('idle'); setPickup(null); setDropoff(null); setEstimate(null);
    setActiveRide(null); checkActiveRide();
  };

  // Simulated Map View
  const MapView = () => (
    <View style={styles.mapContainer}>
      <View style={styles.mapBg}>
        {/* Grid lines */}
        {[...Array(8)].map((_, i) => (
          <View key={`h${i}`} style={[styles.gridLine, { top: `${(i + 1) * 12}%`, width: '100%', height: 1 }]} />
        ))}
        {[...Array(6)].map((_, i) => (
          <View key={`v${i}`} style={[styles.gridLine, { left: `${(i + 1) * 16}%`, height: '100%', width: 1 }]} />
        ))}
        {/* Driver dots */}
        {nearbyDrivers.slice(0, 5).map((d, i) => (
          <View key={d.user_id} style={[styles.driverDot, { top: `${20 + i * 15}%`, left: `${15 + i * 18}%` }]}>
            <Ionicons name="car" size={16} color={Colors.primary} />
          </View>
        ))}
        {/* Location markers */}
        {pickup && (
          <View style={[styles.marker, { top: '30%', left: '35%' }]}>
            <Ionicons name="location" size={24} color={Colors.accentGreen} />
          </View>
        )}
        {dropoff && (
          <View style={[styles.marker, { top: '65%', left: '60%' }]}>
            <Ionicons name="flag" size={24} color={Colors.accentRed} />
          </View>
        )}
        <Text style={styles.mapLabel}>NYC Metro Area</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0]}</Text>
          <Text style={styles.greetingSub}>Where to?</Text>
        </View>
        <View style={styles.driverCount}>
          <View style={styles.onlineDot} />
          <Text style={styles.driverCountText}>{nearbyDrivers.length} drivers nearby</Text>
        </View>
      </View>

      <MapView />

      <ScrollView style={styles.bottomSheet} showsVerticalScrollIndicator={false}>
        {step === 'idle' && (
          <View style={styles.card}>
            <TouchableOpacity testID="start-booking-btn" style={styles.searchBar} onPress={() => setStep('pickup')}>
              <Ionicons name="search" size={20} color={Colors.muted} />
              <Text style={styles.searchPlaceholder}>Where are you going?</Text>
            </TouchableOpacity>
            <View style={styles.quickLocations}>
              {LOCATIONS.slice(0, 4).map(loc => (
                <TouchableOpacity key={loc.name} style={styles.quickLoc}
                  onPress={() => { setPickup(LOCATIONS[0]); setDropoff(loc); setStep('dropoff'); }}>
                  <View style={styles.quickLocIcon}>
                    <Ionicons name="location" size={16} color={Colors.primary} />
                  </View>
                  <Text style={styles.quickLocText} numberOfLines={1}>{loc.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {(step === 'pickup' || step === 'dropoff') && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{step === 'pickup' ? 'Select Pickup' : 'Select Drop-off'}</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {LOCATIONS.map(loc => (
                <TouchableOpacity key={loc.name} testID={`location-${loc.name.toLowerCase().replace(/\s/g, '-')}`}
                  style={[styles.locItem, (step === 'pickup' ? pickup?.name : dropoff?.name) === loc.name && styles.locItemActive]}
                  onPress={() => {
                    if (step === 'pickup') { setPickup(loc); setStep('dropoff'); }
                    else { setDropoff(loc); getEstimate(); }
                  }}>
                  <Ionicons name={step === 'pickup' ? 'radio-button-on' : 'flag'} size={20}
                    color={step === 'pickup' ? Colors.accentGreen : Colors.accentRed} />
                  <Text style={styles.locItemText}>{loc.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.cancelBtn} onPress={resetBooking}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

        {step === 'estimate' && estimate && (
          <View style={styles.card}>
            <View style={styles.routeSummary}>
              <View style={styles.routePoint}>
                <View style={[styles.routeDot, { backgroundColor: Colors.accentGreen }]} />
                <Text style={styles.routeText}>{pickup?.name}</Text>
              </View>
              <View style={styles.routeLine} />
              <View style={styles.routePoint}>
                <View style={[styles.routeDot, { backgroundColor: Colors.accentRed }]} />
                <Text style={styles.routeText}>{dropoff?.name}</Text>
              </View>
            </View>

            <View style={styles.fareCard}>
              <Text style={styles.fareAmount}>${estimate.fare_estimate.toFixed(2)}</Text>
              <View style={styles.fareDriverBadge}>
                <Ionicons name="checkmark-circle" size={14} color={Colors.accentGreen} />
                <Text style={styles.fareDriverText}>100% goes to driver</Text>
              </View>
            </View>

            <View style={styles.fareBreakdown}>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Base fare</Text>
                <Text style={styles.fareValue}>${estimate.breakdown.base_fare.toFixed(2)}</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Distance ({estimate.distance_km} km)</Text>
                <Text style={styles.fareValue}>${estimate.breakdown.distance_charge.toFixed(2)}</Text>
              </View>
              <View style={styles.fareRow}>
                <Text style={styles.fareLabel}>Time ({Math.round(estimate.duration_min)} min)</Text>
                <Text style={styles.fareValue}>${estimate.breakdown.time_charge.toFixed(2)}</Text>
              </View>
              <View style={[styles.fareRow, { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 8 }]}>
                <Text style={styles.fareLabel}>Platform fee</Text>
                <Text style={[styles.fareValue, { color: Colors.accentGreen, fontWeight: '700' }]}>$0.00</Text>
              </View>
            </View>

            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={resetBooking}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="confirm-booking-btn" style={styles.bookBtn} onPress={bookRide} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFF" /> :
                  <><Ionicons name="car" size={20} color="#FFF" /><Text style={styles.bookBtnText}>Book Ride</Text></>}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 'active' && activeRide?.ride && (
          <View style={styles.card}>
            <View style={styles.activeHeader}>
              <View style={[styles.statusBadge, {
                backgroundColor: activeRide.ride.status === 'pending' ? '#FEF3C7' :
                  activeRide.ride.status === 'accepted' ? '#DBEAFE' : '#DCFCE7'
              }]}>
                <Text style={[styles.statusText, {
                  color: activeRide.ride.status === 'pending' ? '#D97706' :
                    activeRide.ride.status === 'accepted' ? Colors.primary : Colors.accentGreen
                }]}>
                  {activeRide.ride.status === 'pending' ? 'Finding Driver...' :
                    activeRide.ride.status === 'accepted' ? 'Driver On The Way' : 'In Progress'}
                </Text>
              </View>
              <Text style={styles.fareAmount}>${activeRide.ride.fare_estimate?.toFixed(2)}</Text>
            </View>

            {activeRide.driver && (
              <View style={styles.driverInfo}>
                <View style={styles.driverAvatar}>
                  <Ionicons name="person" size={24} color={Colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.driverName}>{activeRide.driver.name}</Text>
                  <Text style={styles.driverVehicle}>{activeRide.driver.vehicle_info}</Text>
                </View>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={14} color={Colors.accentYellow} />
                  <Text style={styles.ratingText}>{activeRide.driver.rating}</Text>
                </View>
              </View>
            )}

            <View style={styles.routeSummary}>
              <View style={styles.routePoint}>
                <View style={[styles.routeDot, { backgroundColor: Colors.accentGreen }]} />
                <Text style={styles.routeText}>{activeRide.ride.pickup?.address}</Text>
              </View>
              <View style={styles.routeLine} />
              <View style={styles.routePoint}>
                <View style={[styles.routeDot, { backgroundColor: Colors.accentRed }]} />
                <Text style={styles.routeText}>{activeRide.ride.dropoff?.address}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.refreshBtn} onPress={checkActiveRide}>
              <Ionicons name="refresh" size={18} color={Colors.primary} />
              <Text style={styles.refreshBtnText}>Refresh Status</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E8EEF4' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  greeting: { fontSize: 22, fontWeight: '800', color: Colors.foreground },
  greetingSub: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  driverCount: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.background, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.accentGreen },
  driverCountText: { fontSize: 13, color: Colors.foreground, fontWeight: '600' },
  mapContainer: { height: 220, marginHorizontal: 16, borderRadius: 16, overflow: 'hidden' },
  mapBg: { flex: 1, backgroundColor: '#D4E0EC', position: 'relative' },
  gridLine: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.06)' },
  driverDot: { position: 'absolute', width: 32, height: 32, borderRadius: 16, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  marker: { position: 'absolute' },
  mapLabel: { position: 'absolute', bottom: 8, right: 12, fontSize: 11, color: 'rgba(0,0,0,0.3)', fontWeight: '600' },
  bottomSheet: { flex: 1, marginTop: 8 },
  card: { backgroundColor: Colors.background, marginHorizontal: 16, borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Colors.mutedBg, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 14 },
  searchPlaceholder: { fontSize: 16, color: Colors.muted },
  quickLocations: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  quickLoc: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.mutedBg, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  quickLocIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center' },
  quickLocText: { fontSize: 13, fontWeight: '600', color: Colors.foreground, maxWidth: 80 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: Colors.foreground, marginBottom: 12 },
  locItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  locItemActive: { backgroundColor: '#EEF2FF', marginHorizontal: -8, paddingHorizontal: 8, borderRadius: 10 },
  locItemText: { fontSize: 16, color: Colors.foreground, fontWeight: '500' },
  routeSummary: { gap: 4, marginVertical: 12 },
  routePoint: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  routeDot: { width: 10, height: 10, borderRadius: 5 },
  routeText: { fontSize: 15, color: Colors.foreground, fontWeight: '500' },
  routeLine: { width: 1, height: 20, backgroundColor: Colors.border, marginLeft: 4 },
  fareCard: { backgroundColor: Colors.foreground, borderRadius: 14, padding: 16, alignItems: 'center', gap: 6, marginVertical: 12 },
  fareAmount: { fontSize: 32, fontWeight: '800', color: Colors.foreground },
  fareDriverBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  fareDriverText: { fontSize: 13, color: Colors.accentGreen, fontWeight: '600' },
  fareBreakdown: { gap: 6 },
  fareRow: { flexDirection: 'row', justifyContent: 'space-between' },
  fareLabel: { fontSize: 14, color: Colors.muted },
  fareValue: { fontSize: 14, color: Colors.foreground, fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  cancelBtn: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 12, backgroundColor: Colors.mutedBg, alignItems: 'center', justifyContent: 'center' },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: Colors.foreground },
  bookBtn: { flex: 1, flexDirection: 'row', gap: 8, backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  bookBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  activeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusText: { fontSize: 13, fontWeight: '700' },
  driverInfo: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: Colors.border },
  driverAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center' },
  driverName: { fontSize: 16, fontWeight: '700', color: Colors.foreground },
  driverVehicle: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FEF9C3', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  ratingText: { fontSize: 13, fontWeight: '700', color: '#B45309' },
  refreshBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12, paddingVertical: 10, backgroundColor: '#EEF2FF', borderRadius: 10 },
  refreshBtnText: { fontSize: 14, fontWeight: '600', color: Colors.primary },
});
