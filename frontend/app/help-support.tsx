import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function HelpSupport() {
  const router = useRouter();

  const faqs = [
    { q: 'How do I book a ride?', a: 'Open the app, set your pickup and drop-off locations, review the fare estimate, and tap "Book Ride". You\'ll be matched with the nearest available driver.' },
    { q: 'How does payment work?', a: 'Your payment goes 100% directly to the driver through our secure payment processor. DirectRide charges zero commission on rides.' },
    { q: 'What if my driver cancels?', a: 'If a driver cancels, we\'ll automatically re-match you with another available driver. You won\'t be charged for cancelled rides.' },
    { q: 'How are fares calculated?', a: 'Fares include a base fee ($2.50) + distance ($1.50/km) + time ($0.25/min). There\'s a minimum fare of $5.00. No surge pricing.' },
    { q: 'Is my ride insured?', a: 'Yes, all rides booked through DirectRide are covered by our partner insurance policy.' },
  ];

  const [expanded, setExpanded] = React.useState<number | null>(null);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity testID="help-back-btn" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
        </TouchableOpacity>
        <Text style={styles.title}>Help & Support</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Contact Options */}
        <View style={styles.contactGrid}>
          <TouchableOpacity testID="contact-chat-btn" style={styles.contactCard}
            onPress={() => Alert.alert('Live Chat', 'Connecting you to our support team...\n\nSupport hours: 24/7\nAverage response time: < 2 min', [{ text: 'OK' }])}>
            <View style={[styles.contactIcon, { backgroundColor: '#EEF2FF' }]}>
              <Ionicons name="chatbubbles" size={24} color={Colors.primary} />
            </View>
            <Text style={styles.contactLabel}>Live Chat</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="contact-email-btn" style={styles.contactCard}
            onPress={() => { Linking.openURL('mailto:support@directride.com'); }}>
            <View style={[styles.contactIcon, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="mail" size={24} color={Colors.accentGreen} />
            </View>
            <Text style={styles.contactLabel}>Email Us</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="contact-call-btn" style={styles.contactCard}
            onPress={() => { Linking.openURL('tel:+18001234567'); }}>
            <View style={[styles.contactIcon, { backgroundColor: '#FEF9C3' }]}>
              <Ionicons name="call" size={24} color="#D97706" />
            </View>
            <Text style={styles.contactLabel}>Call Us</Text>
          </TouchableOpacity>
        </View>

        {/* FAQs */}
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        {faqs.map((faq, i) => (
          <TouchableOpacity key={i} testID={`faq-${i}`} style={styles.faqCard}
            onPress={() => setExpanded(expanded === i ? null : i)}>
            <View style={styles.faqHeader}>
              <Text style={styles.faqQuestion}>{faq.q}</Text>
              <Ionicons name={expanded === i ? 'chevron-up' : 'chevron-down'} size={20} color={Colors.muted} />
            </View>
            {expanded === i && (
              <Text style={styles.faqAnswer}>{faq.a}</Text>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  backBtn: { width: 44, height: 44, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: Colors.foreground },
  content: { padding: 20, gap: 16 },
  contactGrid: { flexDirection: 'row', gap: 10 },
  contactCard: { flex: 1, alignItems: 'center', gap: 8, backgroundColor: Colors.cardBg, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: Colors.border },
  contactIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  contactLabel: { fontSize: 13, fontWeight: '600', color: Colors.foreground },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.foreground, marginTop: 4 },
  faqCard: { backgroundColor: Colors.cardBg, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: Colors.border },
  faqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  faqQuestion: { fontSize: 15, fontWeight: '600', color: Colors.foreground, flex: 1, paddingRight: 8 },
  faqAnswer: { fontSize: 14, color: Colors.muted, marginTop: 10, lineHeight: 20 },
});
