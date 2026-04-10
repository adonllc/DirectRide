import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RiderRides() {
  const [rides, setRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadRides(); }, []);

  const loadRides = async () => {
    try {
      const data = await api('/rides/history');
      setRides(data);
    } catch {} finally { setLoading(false); }
  };

  const statusColor = (s: string) => {
    if (s === 'completed') return Colors.accentGreen;
    if (s === 'cancelled') return Colors.accentRed;
    if (s === 'in_progress') return Colors.primary;
    return Colors.accentYellow;
  };

  const renderRide = ({ item }: { item: any }) => (
    <View testID={`ride-card-${item.ride_id}`} style={styles.rideCard}>
      <View style={styles.rideHeader}>
        <View style={[styles.statusDot, { backgroundColor: statusColor(item.status) }]} />
        <Text style={styles.rideStatus}>{item.status.replace('_', ' ').toUpperCase()}</Text>
        <Text style={styles.rideFare}>${item.actual_fare?.toFixed(2)}</Text>
      </View>
      <View style={styles.rideRoute}>
        <View style={styles.routePoint}>
          <View style={[styles.dot, { backgroundColor: Colors.accentGreen }]} />
          <Text style={styles.routeText} numberOfLines={1}>{item.pickup?.address || 'Pickup'}</Text>
        </View>
        <View style={styles.routePoint}>
          <View style={[styles.dot, { backgroundColor: Colors.accentRed }]} />
          <Text style={styles.routeText} numberOfLines={1}>{item.dropoff?.address || 'Dropoff'}</Text>
        </View>
      </View>
      <View style={styles.rideFooter}>
        <Text style={styles.rideDate}>{new Date(item.created_at).toLocaleDateString()}</Text>
        <Text style={styles.rideDistance}>{item.distance_km} km</Text>
        {item.rating && (
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color={Colors.accentYellow} />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Ride History</Text>
      {loading ? <ActivityIndicator style={{ marginTop: 40 }} color={Colors.primary} size="large" /> :
        rides.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="car-outline" size={48} color={Colors.muted} />
            <Text style={styles.emptyText}>No rides yet</Text>
          </View>
        ) : (
          <FlatList data={rides} renderItem={renderRide} keyExtractor={item => item.ride_id}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
            showsVerticalScrollIndicator={false} onRefresh={loadRides} refreshing={loading} />
        )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  title: { fontSize: 28, fontWeight: '800', color: Colors.foreground, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  rideCard: { backgroundColor: Colors.cardBg, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.border },
  rideHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  rideStatus: { fontSize: 12, fontWeight: '700', color: Colors.muted, flex: 1 },
  rideFare: { fontSize: 18, fontWeight: '800', color: Colors.foreground },
  rideRoute: { marginTop: 12, gap: 6 },
  routePoint: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  routeText: { fontSize: 14, color: Colors.foreground, flex: 1 },
  rideFooter: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: Colors.border },
  rideDate: { fontSize: 13, color: Colors.muted },
  rideDistance: { fontSize: 13, color: Colors.muted },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 2, marginLeft: 'auto' },
  ratingText: { fontSize: 13, fontWeight: '700', color: '#B45309' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  emptyText: { fontSize: 16, color: Colors.muted },
});
