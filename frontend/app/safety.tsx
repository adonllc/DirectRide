import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function Safety() {
  const router = useRouter();

  const features = [
    { icon: 'shield-checkmark', title: 'Ride Insurance', desc: 'All rides are covered by our partner insurance up to $1M.', color: Colors.accentGreen },
    { icon: 'call', title: 'Emergency SOS', desc: 'Tap the SOS button during any ride to alert emergency contacts and local authorities.', color: Colors.accentRed },
    { icon: 'location', title: 'Live Trip Sharing', desc: 'Share your real-time trip status with friends and family.', color: Colors.primary },
    { icon: 'person-circle', title: 'Driver Verification', desc: 'All drivers undergo background checks and KYC verification before approval.', color: '#7C3AED' },
    { icon: 'star', title: 'Community Ratings', desc: 'Two-way rating system ensures accountability for both riders and drivers.', color: Colors.accentYellow },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity testID="safety-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.title}>Safety</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heroBanner}>
          <Ionicons name="shield" size={36} color={Colors.primary} />
          <Text style={styles.heroTitle}>Your Safety is Our Priority</Text>
          <Text style={styles.heroDesc}>DirectRide is built with safety at its core. Every ride is protected.</Text>
        </View>

        {features.map((f, i) => (
          <View key={i} testID={`safety-feature-${i}`} style={styles.featureCard}>
            <View style={[styles.featureIcon, { backgroundColor: `${f.color}15` }]}>
              <Ionicons name={f.icon as any} size={24} color={f.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
          </View>
        ))}

        <TouchableOpacity testID="emergency-contacts-btn" style={styles.emergencyBtn}
          onPress={() => Alert.alert('Emergency Contacts', 'Manage your emergency contacts who will be notified during SOS events.\n\nCurrent contacts: None set', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Add Contact', onPress: () => Alert.alert('Added', 'Emergency contact management will be available in the next update.') },
          ])}>
          <Ionicons name="people" size={20} color={Colors.accentRed} />
          <Text style={styles.emergencyBtnText}>Manage Emergency Contacts</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { width: 44, height: 44, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: Colors.foreground },
  content: { padding: 20, gap: 14 },
  heroBanner: { backgroundColor: '#EEF2FF', borderRadius: 16, padding: 24, alignItems: 'center', gap: 8, marginBottom: 4 },
  heroTitle: { fontSize: 20, fontWeight: '800', color: Colors.foreground, textAlign: 'center' },
  heroDesc: { fontSize: 14, color: Colors.muted, textAlign: 'center', lineHeight: 20 },
  featureCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, backgroundColor: Colors.cardBg, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border },
  featureIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  featureTitle: { fontSize: 16, fontWeight: '700', color: Colors.foreground },
  featureDesc: { fontSize: 13, color: Colors.muted, marginTop: 4, lineHeight: 18 },
  emergencyBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, backgroundColor: '#FEF2F2', marginTop: 4 },
  emergencyBtnText: { fontSize: 15, fontWeight: '600', color: Colors.accentRed },
});
