import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function TermsPrivacy() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity testID="terms-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.title}>Terms & Privacy</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Terms of Service */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="document-text" size={22} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Terms of Service</Text>
          </View>
          <Text style={styles.updated}>Last updated: January 2026</Text>
          <Text style={styles.paragraph}>
            By using DirectRide, you agree to these terms. DirectRide operates as a technology marketplace connecting riders with independent driver-partners.
          </Text>
          <Text style={styles.subTitle}>1. Marketplace Model</Text>
          <Text style={styles.paragraph}>
            DirectRide is a platform, not a transportation provider. Drivers are independent contractors who set their own schedules. The platform facilitates connections and provides tools.
          </Text>
          <Text style={styles.subTitle}>2. Payment Terms</Text>
          <Text style={styles.paragraph}>
            Ride payments flow directly from riders to drivers. DirectRide does not hold passenger funds. The platform charges drivers a subscription fee for access to the marketplace.
          </Text>
          <Text style={styles.subTitle}>3. Subscription Access</Text>
          <Text style={styles.paragraph}>
            Drivers must maintain an active subscription to receive ride requests. Subscriptions auto-renew monthly. Cancellation takes effect at the end of the billing period.
          </Text>
          <Text style={styles.subTitle}>4. User Conduct</Text>
          <Text style={styles.paragraph}>
            Users must maintain respectful behavior. Violations may result in account suspension. Both riders and drivers are subject to the community rating system.
          </Text>
        </View>

        {/* Privacy Policy */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="lock-closed" size={22} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Privacy Policy</Text>
          </View>
          <Text style={styles.updated}>Last updated: January 2026</Text>
          <Text style={styles.subTitle}>Data We Collect</Text>
          <Text style={styles.paragraph}>
            We collect information you provide (name, email, phone) and usage data (ride history, location during rides, app interactions) to provide and improve our services.
          </Text>
          <Text style={styles.subTitle}>How We Use Your Data</Text>
          <Text style={styles.paragraph}>
            Your data is used to: match you with drivers/riders, process payments, provide customer support, improve our services, and ensure safety.
          </Text>
          <Text style={styles.subTitle}>Data Sharing</Text>
          <Text style={styles.paragraph}>
            We share relevant information between riders and drivers during a ride (name, location). We do not sell personal data to third parties.
          </Text>
          <Text style={styles.subTitle}>Your Rights</Text>
          <Text style={styles.paragraph}>
            You can request access to, correction of, or deletion of your personal data at any time by contacting our support team.
          </Text>
        </View>

        <View style={styles.footerCard}>
          <Ionicons name="shield-checkmark" size={20} color={Colors.accentGreen} />
          <Text style={styles.footerText}>
            DirectRide is committed to protecting your privacy and maintaining transparent business practices.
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
  content: { padding: 20, gap: 20, paddingBottom: 40 },
  section: { gap: 8 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: Colors.foreground },
  updated: { fontSize: 13, color: Colors.muted, fontStyle: 'italic' },
  subTitle: { fontSize: 16, fontWeight: '700', color: Colors.foreground, marginTop: 8 },
  paragraph: { fontSize: 14, color: Colors.muted, lineHeight: 22 },
  footerCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#F0FDF4', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#BBF7D0' },
  footerText: { flex: 1, fontSize: 13, color: '#166534', lineHeight: 18 },
});
