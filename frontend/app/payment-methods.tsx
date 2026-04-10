import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function PaymentMethods() {
  const router = useRouter();

  const methods = [
    { type: 'Visa', last4: '4242', expiry: '12/27', isDefault: true },
    { type: 'Mastercard', last4: '8888', expiry: '06/28', isDefault: false },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity testID="payment-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.title}>Payment Methods</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {methods.map((m, i) => (
          <View key={i} testID={`payment-method-${i}`} style={styles.card}>
            <View style={styles.cardIcon}>
              <Ionicons name="card" size={24} color={m.type === 'Visa' ? '#1A1F71' : '#EB001B'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardType}>{m.type} •••• {m.last4}</Text>
              <Text style={styles.cardExpiry}>Expires {m.expiry}</Text>
            </View>
            {m.isDefault && (
              <View style={styles.defaultBadge}>
                <Text style={styles.defaultText}>Default</Text>
              </View>
            )}
          </View>
        ))}

        <TouchableOpacity testID="add-payment-btn" style={styles.addBtn}
          onPress={() => Alert.alert('Add Payment Method', 'Enter your card details to add a new payment method.\n\nSupported: Visa, Mastercard, Amex, Discover\n\nYour card is securely processed via Stripe.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Add Card', onPress: () => Alert.alert('Coming Soon', 'Card entry will be available in the next update.') },
          ])}>
          <Ionicons name="add-circle-outline" size={22} color={Colors.primary} />
          <Text style={styles.addBtnText}>Add Payment Method</Text>
        </TouchableOpacity>

        <View style={styles.infoCard}>
          <Ionicons name="shield-checkmark" size={20} color={Colors.accentGreen} />
          <Text style={styles.infoText}>
            Your payment info is encrypted and secure. Payments go directly to your driver — DirectRide never holds your funds.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { width: 44, height: 44, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: Colors.foreground },
  content: { padding: 20, gap: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: Colors.cardBg, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border },
  cardIcon: { width: 48, height: 48, borderRadius: 12, backgroundColor: Colors.mutedBg, justifyContent: 'center', alignItems: 'center' },
  cardType: { fontSize: 16, fontWeight: '600', color: Colors.foreground },
  cardExpiry: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  defaultBadge: { backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  defaultText: { fontSize: 12, fontWeight: '700', color: Colors.accentGreen },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.primary, borderStyle: 'dashed' },
  addBtnText: { fontSize: 15, fontWeight: '600', color: Colors.primary },
  infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#F0FDF4', borderRadius: 12, padding: 14, marginTop: 8, borderWidth: 1, borderColor: '#BBF7D0' },
  infoText: { flex: 1, fontSize: 13, color: '#166534', lineHeight: 18 },
});
