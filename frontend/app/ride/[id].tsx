import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RideDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [ride, setRide] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadRide();
  }, [id]);

  const loadRide = async () => {
    try {
      const data = await api(`/rides/${id}`);
      setRide(data);
    } catch {} finally { setLoading(false); }
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );

  if (!ride) return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.errorText}>Ride not found</Text>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.backLink}>Go Back</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity testID="ride-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.title}>Ride Details</Text>
      </View>

      <View style={styles.statusCard}>
        <Text style={styles.statusText}>{ride.status?.replace('_', ' ').toUpperCase()}</Text>
        <Text style={styles.fare}>${ride.actual_fare?.toFixed(2)}</Text>
      </View>

      <View style={styles.routeCard}>
        <View style={styles.routePoint}>
          <View style={[styles.dot, { backgroundColor: Colors.accentGreen }]} />
          <View>
            <Text style={styles.routeLabel}>Pickup</Text>
            <Text style={styles.routeAddress}>{ride.pickup?.address}</Text>
          </View>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.routePoint}>
          <View style={[styles.dot, { backgroundColor: Colors.accentRed }]} />
          <View>
            <Text style={styles.routeLabel}>Dropoff</Text>
            <Text style={styles.routeAddress}>{ride.dropoff?.address}</Text>
          </View>
        </View>
      </View>

      <View style={styles.detailsGrid}>
        <View style={styles.detailItem}>
          <Ionicons name="navigate" size={18} color={Colors.primary} />
          <Text style={styles.detailValue}>{ride.distance_km} km</Text>
          <Text style={styles.detailLabel}>Distance</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="time" size={18} color={Colors.primary} />
          <Text style={styles.detailValue}>{Math.round(ride.duration_min)} min</Text>
          <Text style={styles.detailLabel}>Duration</Text>
        </View>
        <View style={styles.detailItem}>
          <Ionicons name="calendar" size={18} color={Colors.primary} />
          <Text style={styles.detailValue}>{new Date(ride.created_at).toLocaleDateString()}</Text>
          <Text style={styles.detailLabel}>Date</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  errorText: { fontSize: 16, color: Colors.muted, textAlign: 'center', marginTop: 40 },
  backLink: { fontSize: 16, color: Colors.primary, textAlign: 'center', marginTop: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  backBtn: { width: 44, height: 44, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: Colors.foreground },
  statusCard: { marginHorizontal: 16, backgroundColor: Colors.foreground, borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 16 },
  statusText: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.7)' },
  fare: { fontSize: 36, fontWeight: '800', color: '#FFF', marginTop: 4 },
  routeCard: { marginHorizontal: 16, backgroundColor: Colors.cardBg, borderRadius: 14, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  routePoint: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  routeLabel: { fontSize: 12, color: Colors.muted },
  routeAddress: { fontSize: 15, fontWeight: '600', color: Colors.foreground },
  routeLine: { width: 1, height: 24, backgroundColor: Colors.border, marginLeft: 5 },
  detailsGrid: { flexDirection: 'row', gap: 10, paddingHorizontal: 16 },
  detailItem: { flex: 1, backgroundColor: Colors.cardBg, borderRadius: 12, padding: 14, alignItems: 'center', gap: 4, borderWidth: 1, borderColor: Colors.border },
  detailValue: { fontSize: 16, fontWeight: '700', color: Colors.foreground },
  detailLabel: { fontSize: 12, color: Colors.muted },
});
