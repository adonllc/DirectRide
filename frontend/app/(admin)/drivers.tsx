import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AdminDrivers() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadDrivers(); }, []);

  const loadDrivers = async () => {
    try {
      const data = await api('/admin/drivers');
      setDrivers(data);
    } catch {} finally { setLoading(false); }
  };

  const approveDriver = async (userId: string) => {
    try {
      await api(`/admin/drivers/${userId}/approve`, { method: 'PUT' });
      Alert.alert('Success', 'Driver approved');
      loadDrivers();
    } catch (e: any) { Alert.alert('Error', e.message); }
  };

  const tierColor = (t: string) => {
    if (t === 'elite') return '#7C3AED';
    if (t === 'pro') return '#2563EB';
    if (t === 'basic') return '#71717A';
    return Colors.muted;
  };

  const renderDriver = ({ item }: { item: any }) => (
    <View testID={`driver-card-${item.user_id}`} style={styles.driverCard}>
      <View style={styles.driverHeader}>
        <View style={styles.driverAvatar}>
          <Ionicons name="person" size={20} color={Colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.driverName}>{item.name}</Text>
          <Text style={styles.driverEmail}>{item.email}</Text>
        </View>
        <View style={[styles.onlineIndicator, { backgroundColor: item.is_online ? Colors.accentGreen : '#D4D4D8' }]} />
      </View>

      <View style={styles.driverStats}>
        <View style={styles.driverStat}>
          <Text style={styles.statLabel}>Rating</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <Ionicons name="star" size={12} color={Colors.accentYellow} />
            <Text style={styles.statValue}>{item.rating || '5.0'}</Text>
          </View>
        </View>
        <View style={styles.driverStat}>
          <Text style={styles.statLabel}>Rides</Text>
          <Text style={styles.statValue}>{item.total_rides || 0}</Text>
        </View>
        <View style={styles.driverStat}>
          <Text style={styles.statLabel}>Earnings</Text>
          <Text style={styles.statValue}>${item.total_earnings?.toFixed(0) || 0}</Text>
        </View>
        <View style={styles.driverStat}>
          <Text style={styles.statLabel}>Plan</Text>
          <Text style={[styles.statValue, { color: tierColor(item.subscription_tier) }]}>
            {(item.subscription_tier || 'none').toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.driverFooter}>
        <Text style={styles.vehicleInfo}>{item.vehicle_info || 'No vehicle'}</Text>
        {!item.approved ? (
          <TouchableOpacity testID={`approve-driver-${item.user_id}`}
            style={styles.approveBtn} onPress={() => approveDriver(item.user_id)}>
            <Text style={styles.approveBtnText}>Approve</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.approvedBadge}>
            <Ionicons name="checkmark" size={14} color={Colors.accentGreen} />
            <Text style={styles.approvedText}>Approved</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Manage Drivers</Text>
      <Text style={styles.subtitle}>{drivers.length} registered drivers</Text>
      {loading ? <ActivityIndicator style={{ marginTop: 40 }} color={Colors.primary} size="large" /> :
        <FlatList data={drivers} renderItem={renderDriver} keyExtractor={item => item.user_id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false} onRefresh={loadDrivers} refreshing={loading} />
      }
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  title: { fontSize: 28, fontWeight: '800', color: Colors.foreground, paddingHorizontal: 20, paddingTop: 8 },
  subtitle: { fontSize: 14, color: Colors.muted, paddingHorizontal: 20, marginBottom: 16 },
  driverCard: { backgroundColor: Colors.cardBg, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.border },
  driverHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  driverAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center' },
  driverName: { fontSize: 16, fontWeight: '700', color: Colors.foreground },
  driverEmail: { fontSize: 13, color: Colors.muted },
  onlineIndicator: { width: 10, height: 10, borderRadius: 5 },
  driverStats: { flexDirection: 'row', marginTop: 12, gap: 4 },
  driverStat: { flex: 1, alignItems: 'center', backgroundColor: Colors.mutedBg, borderRadius: 8, paddingVertical: 6 },
  statLabel: { fontSize: 11, color: Colors.muted },
  statValue: { fontSize: 14, fontWeight: '700', color: Colors.foreground },
  driverFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: Colors.border },
  vehicleInfo: { fontSize: 13, color: Colors.muted },
  approveBtn: { backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  approveBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  approvedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  approvedText: { fontSize: 13, color: Colors.accentGreen, fontWeight: '600' },
});
