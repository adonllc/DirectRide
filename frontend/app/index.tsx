import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../src/context/AuthContext';
import { Colors } from '../src/constants/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function Welcome() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'rider') router.replace('/(rider)');
      else if (user.role === 'driver') router.replace('/(driver)');
      else if (user.role === 'admin') router.replace('/(admin)');
    }
  }, [user, loading]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="car-sport" size={48} color={Colors.primary} />
        <Text style={styles.loadingText}>DirectRide</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <LinearGradient
            colors={[Colors.primary, '#0041D0']}
            style={styles.iconCircle}
          >
            <Ionicons name="car-sport" size={56} color="#FFF" />
          </LinearGradient>
          <Text style={styles.brand}>DirectRide</Text>
          <Text style={styles.tagline}>Ride Direct. Pay Direct.</Text>
        </View>

        {/* Value Props */}
        <View style={styles.propsSection}>
          <View style={styles.propRow}>
            <View style={[styles.propBadge, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="checkmark-circle" size={20} color={Colors.accentGreen} />
            </View>
            <View style={styles.propText}>
              <Text style={styles.propTitle}>100% Goes to Driver</Text>
              <Text style={styles.propDesc}>No ride commissions. Ever.</Text>
            </View>
          </View>
          <View style={styles.propRow}>
            <View style={[styles.propBadge, { backgroundColor: '#DBEAFE' }]}>
              <Ionicons name="shield-checkmark" size={20} color={Colors.primary} />
            </View>
            <View style={styles.propText}>
              <Text style={styles.propTitle}>Transparent Pricing</Text>
              <Text style={styles.propDesc}>See exactly where your money goes.</Text>
            </View>
          </View>
          <View style={styles.propRow}>
            <View style={[styles.propBadge, { backgroundColor: '#FEF9C3' }]}>
              <Ionicons name="flash" size={20} color={Colors.accentYellow} />
            </View>
            <View style={styles.propText}>
              <Text style={styles.propTitle}>Fast Matching</Text>
              <Text style={styles.propDesc}>Get matched with nearby drivers instantly.</Text>
            </View>
          </View>
        </View>

        {/* CTA Buttons */}
        <View style={styles.ctaSection}>
          <TouchableOpacity
            testID="get-started-btn"
            style={styles.primaryBtn}
            onPress={() => router.push('/(auth)/register')}
          >
            <Text style={styles.primaryBtnText}>Get Started</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFF" />
          </TouchableOpacity>
          <TouchableOpacity
            testID="login-btn"
            style={styles.secondaryBtn}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.secondaryBtnText}>I already have an account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { fontSize: 24, fontWeight: '700', color: Colors.primary, marginTop: 12 },
  content: { flex: 1, paddingHorizontal: 24, justifyContent: 'space-between', paddingBottom: 32 },
  heroSection: { alignItems: 'center', paddingTop: 60 },
  iconCircle: {
    width: 110, height: 110, borderRadius: 55,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
  },
  brand: { fontSize: 36, fontWeight: '800', color: Colors.foreground, marginTop: 20, letterSpacing: -1 },
  tagline: { fontSize: 18, color: Colors.muted, marginTop: 8, fontWeight: '500' },
  propsSection: { gap: 16, paddingHorizontal: 4 },
  propRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  propBadge: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  propText: { flex: 1 },
  propTitle: { fontSize: 16, fontWeight: '600', color: Colors.foreground },
  propDesc: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  ctaSection: { gap: 12 },
  primaryBtn: {
    backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 14,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  primaryBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  secondaryBtn: { paddingVertical: 16, borderRadius: 14, alignItems: 'center', backgroundColor: Colors.mutedBg },
  secondaryBtnText: { color: Colors.foreground, fontSize: 16, fontWeight: '600' },
});
