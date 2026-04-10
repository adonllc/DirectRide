import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { api } from '../../src/api';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

const PLANS = {
  basic: { icon: 'car', color: '#71717A', features: ['Accept rides', 'Basic support', 'Standard visibility'] },
  pro: { icon: 'rocket', color: '#2563EB', features: ['Priority matching', 'Analytics dashboard', 'Email support', 'Boosted visibility'] },
  elite: { icon: 'diamond', color: '#7C3AED', features: ['Top priority matching', 'Full analytics + AI', '24/7 support', 'Max visibility', 'Fleet tools'] },
};

export default function Subscription() {
  const { user, refreshUser } = useAuth();
  const [plans, setPlans] = useState<any>({});
  const [mySub, setMySub] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [plansData, subData] = await Promise.all([
        api('/subscriptions/plans'),
        api('/subscriptions/my'),
      ]);
      setPlans(plansData);
      setMySub(subData);
    } catch {} finally { setLoading(false); }
  };

  const handleCheckout = async (plan: string) => {
    setCheckoutLoading(plan);
    try {
      const origin = process.env.EXPO_PUBLIC_BACKEND_URL || '';
      const data = await api('/subscriptions/checkout', {
        method: 'POST',
        body: JSON.stringify({ plan, origin_url: origin }),
      });
      if (data.url) {
        await Linking.openURL(data.url);
      }
    } catch (e: any) {
      alert(e.message);
    } finally { setCheckoutLoading(''); }
  };

  if (loading) return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );

  const currentTier = user?.subscription_tier;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <Text style={styles.title}>Subscription Plans</Text>
        <Text style={styles.subtitle}>Choose your plan to start earning</Text>

        {mySub && mySub.status === 'active' && (
          <View style={styles.currentPlan}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.accentGreen} />
            <View style={{ flex: 1 }}>
              <Text style={styles.currentPlanTitle}>Active: {(mySub.plan || '').toUpperCase()}</Text>
              <Text style={styles.currentPlanExpiry}>
                Expires: {mySub.expires_at ? new Date(mySub.expires_at).toLocaleDateString() : 'N/A'}
              </Text>
            </View>
          </View>
        )}

        {Object.entries(plans).map(([key, plan]: [string, any]) => {
          const meta = (PLANS as any)[key] || {};
          const isCurrent = currentTier === key;
          return (
            <View key={key} testID={`plan-card-${key}`}
              style={[styles.planCard, isCurrent && { borderColor: meta.color, borderWidth: 2 }]}>
              {key === 'pro' && <View style={styles.popularBadge}><Text style={styles.popularText}>POPULAR</Text></View>}
              <View style={styles.planHeader}>
                <Ionicons name={meta.icon || 'car'} size={28} color={meta.color || Colors.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planPrice}>${plan.price}<Text style={styles.planPeriod}>/month</Text></Text>
                </View>
              </View>
              <View style={styles.features}>
                {plan.features?.map((f: string, i: number) => (
                  <View key={i} style={styles.featureRow}>
                    <Ionicons name="checkmark" size={16} color={Colors.accentGreen} />
                    <Text style={styles.featureText}>{f}</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity testID={`subscribe-${key}-btn`}
                style={[styles.subscribeBtn, { backgroundColor: isCurrent ? Colors.mutedBg : (meta.color || Colors.primary) }]}
                onPress={() => !isCurrent && handleCheckout(key)}
                disabled={isCurrent || checkoutLoading === key}>
                {checkoutLoading === key ? <ActivityIndicator color="#FFF" /> :
                  <Text style={[styles.subscribeBtnText, isCurrent && { color: Colors.muted }]}>
                    {isCurrent ? 'Current Plan' : 'Subscribe'}
                  </Text>}
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  title: { fontSize: 28, fontWeight: '800', color: Colors.foreground, paddingHorizontal: 20, paddingTop: 8 },
  subtitle: { fontSize: 15, color: Colors.muted, paddingHorizontal: 20, marginTop: 4, marginBottom: 16 },
  currentPlan: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, padding: 14, backgroundColor: '#F0FDF4', borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#BBF7D0' },
  currentPlanTitle: { fontSize: 15, fontWeight: '700', color: '#166534' },
  currentPlanExpiry: { fontSize: 13, color: '#166534', opacity: 0.7, marginTop: 2 },
  planCard: { marginHorizontal: 16, marginBottom: 12, backgroundColor: Colors.cardBg, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: Colors.border, position: 'relative' },
  popularBadge: { position: 'absolute', top: -1, right: 16, backgroundColor: Colors.primary, paddingHorizontal: 10, paddingVertical: 4, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  popularText: { color: '#FFF', fontSize: 10, fontWeight: '800' },
  planHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  planName: { fontSize: 18, fontWeight: '700', color: Colors.foreground },
  planPrice: { fontSize: 28, fontWeight: '800', color: Colors.foreground },
  planPeriod: { fontSize: 14, fontWeight: '400', color: Colors.muted },
  features: { marginTop: 12, gap: 6 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featureText: { fontSize: 14, color: Colors.foreground },
  subscribeBtn: { marginTop: 14, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  subscribeBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
