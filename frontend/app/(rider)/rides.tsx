import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function RiderRides() {
  const router = useRouter();
  const [rides, setRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ratingRide, setRatingRide] = useState<any>(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [ratingLoading, setRatingLoading] = useState(false);

  useEffect(() => { loadRides(); }, []);

  const loadRides = async () => {
    setLoading(true);
    try { const data = await api('/rides/history'); setRides(data); }
    catch {} finally { setLoading(false); }
  };

  const submitRating = async () => {
    if (!ratingRide) return;
    setRatingLoading(true);
    try {
      await api(`/rides/${ratingRide.ride_id}/rate`, {
        method: 'POST',
        body: JSON.stringify({ rating: ratingValue, review: reviewText }),
      });
      Alert.alert('Thanks!', 'Rating submitted.');
      setRatingRide(null); setRatingValue(5); setReviewText('');
      loadRides();
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setRatingLoading(false); }
  };

  const statusColor = (s: string) => {
    if (s === 'completed') return Colors.accentGreen;
    if (s === 'cancelled') return Colors.accentRed;
    if (s === 'in_progress') return Colors.primary;
    return Colors.accentYellow;
  };

  const renderRide = ({ item }: { item: any }) => (
    <TouchableOpacity testID={`ride-card-${item.ride_id}`} style={styles.rideCard}
      activeOpacity={0.7} onPress={() => router.push(`/ride/${item.ride_id}` as any)}>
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
        <Text style={styles.rideDistance}>{item.distance_km} km • {Math.round(item.duration_min)} min</Text>
        {item.rating ? (
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color={Colors.accentYellow} />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        ) : item.status === 'completed' ? (
          <TouchableOpacity testID={`rate-ride-${item.ride_id}`} style={styles.rateBtn}
            onPress={(e) => { e.stopPropagation(); setRatingRide(item); }}>
            <Ionicons name="star-outline" size={14} color={Colors.primary} />
            <Text style={styles.rateBtnText}>Rate</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Ride History</Text>
      {loading ? <ActivityIndicator style={{ marginTop: 40 }} color={Colors.primary} size="large" /> :
        rides.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="car-outline" size={48} color={Colors.muted} />
            <Text style={styles.emptyText}>No rides yet</Text>
            <Text style={styles.emptySubtext}>Book your first ride to get started!</Text>
          </View>
        ) : (
          <FlatList data={rides} renderItem={renderRide} keyExtractor={item => item.ride_id}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
            showsVerticalScrollIndicator={false} onRefresh={loadRides} refreshing={loading} />
        )}

      {/* Rating Modal */}
      <Modal visible={!!ratingRide} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Rate This Ride</Text>
            {ratingRide && (
              <Text style={styles.modalRoute}>
                {ratingRide.pickup?.address} → {ratingRide.dropoff?.address}
              </Text>
            )}
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(s => (
                <TouchableOpacity key={s} testID={`history-star-${s}`} onPress={() => setRatingValue(s)}>
                  <Ionicons name={s <= ratingValue ? 'star' : 'star-outline'} size={36}
                    color={s <= ratingValue ? Colors.accentYellow : Colors.muted} />
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={styles.reviewInput} placeholder="Leave a review (optional)"
              placeholderTextColor={Colors.muted} value={reviewText} onChangeText={setReviewText}
              multiline numberOfLines={3} />
            <TouchableOpacity testID="submit-history-rating" style={styles.submitBtn}
              onPress={submitRating} disabled={ratingLoading}>
              {ratingLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitBtnText}>Submit Rating</Text>}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setRatingRide(null); setRatingValue(5); setReviewText(''); }}>
              <Text style={styles.skipText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  rideDistance: { fontSize: 13, color: Colors.muted, flex: 1 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ratingText: { fontSize: 13, fontWeight: '700', color: '#B45309' },
  rateBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EEF2FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  rateBtnText: { fontSize: 13, fontWeight: '600', color: Colors.primary },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
  emptyText: { fontSize: 18, fontWeight: '600', color: Colors.foreground },
  emptySubtext: { fontSize: 14, color: Colors.muted },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, alignItems: 'center' },
  modalTitle: { fontSize: 22, fontWeight: '800', color: Colors.foreground },
  modalRoute: { fontSize: 14, color: Colors.muted, marginTop: 4, textAlign: 'center' },
  starsRow: { flexDirection: 'row', gap: 8, marginVertical: 20 },
  reviewInput: { width: '100%', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 14, fontSize: 15, color: Colors.foreground, backgroundColor: Colors.mutedBg, minHeight: 80, textAlignVertical: 'top' },
  submitBtn: { width: '100%', backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  skipText: { fontSize: 15, color: Colors.muted, marginTop: 12 },
});
