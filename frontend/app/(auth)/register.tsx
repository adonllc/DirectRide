import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'rider' | 'driver'>('rider');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleRegister = async () => {
    if (!name || !email || !password) { setError('Please fill in all fields'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setError(''); setLoading(true);
    try {
      await register(email, password, name, role);
    } catch (e: any) {
      setError(e.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity testID="register-back-btn" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Join the fair ride revolution</Text>
          </View>

          {/* Role Selection */}
          <View style={styles.roleSection}>
            <Text style={styles.label}>I am a...</Text>
            <View style={styles.roleRow}>
              <TouchableOpacity testID="role-rider-btn"
                style={[styles.roleCard, role === 'rider' && styles.roleCardActive]}
                onPress={() => setRole('rider')}>
                <Ionicons name="person" size={28} color={role === 'rider' ? Colors.primary : Colors.muted} />
                <Text style={[styles.roleText, role === 'rider' && styles.roleTextActive]}>Rider</Text>
                <Text style={styles.roleDesc}>Book rides</Text>
              </TouchableOpacity>
              <TouchableOpacity testID="role-driver-btn"
                style={[styles.roleCard, role === 'driver' && styles.roleCardActive]}
                onPress={() => setRole('driver')}>
                <Ionicons name="car-sport" size={28} color={role === 'driver' ? Colors.primary : Colors.muted} />
                <Text style={[styles.roleText, role === 'driver' && styles.roleTextActive]}>Driver</Text>
                <Text style={styles.roleDesc}>Earn 100%</Text>
              </TouchableOpacity>
            </View>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={Colors.accentRed} />
              <Text testID="register-error" style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color={Colors.muted} />
                <TextInput testID="register-name-input" style={styles.input} placeholder="Your full name"
                  placeholderTextColor={Colors.muted} value={name} onChangeText={setName} />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color={Colors.muted} />
                <TextInput testID="register-email-input" style={styles.input} placeholder="you@email.com"
                  placeholderTextColor={Colors.muted} value={email} onChangeText={setEmail}
                  keyboardType="email-address" autoCapitalize="none" />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color={Colors.muted} />
                <TextInput testID="register-password-input" style={styles.input} placeholder="Min 6 characters"
                  placeholderTextColor={Colors.muted} value={password} onChangeText={setPassword}
                  secureTextEntry />
              </View>
            </View>

            <TouchableOpacity testID="register-submit-btn" style={styles.submitBtn} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitText}>Create Account</Text>}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity testID="goto-login-btn" onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.footerLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 32 },
  backBtn: { marginTop: 8, width: 44, height: 44, justifyContent: 'center' },
  header: { marginTop: 16, marginBottom: 24 },
  title: { fontSize: 32, fontWeight: '800', color: Colors.foreground, letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: Colors.muted, marginTop: 8 },
  roleSection: { marginBottom: 24, gap: 8 },
  roleRow: { flexDirection: 'row', gap: 12 },
  roleCard: {
    flex: 1, padding: 16, borderRadius: 14, borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', gap: 4, backgroundColor: Colors.cardBg,
  },
  roleCardActive: { borderColor: Colors.primary, backgroundColor: '#EEF2FF' },
  roleText: { fontSize: 16, fontWeight: '700', color: Colors.muted },
  roleTextActive: { color: Colors.primary },
  roleDesc: { fontSize: 12, color: Colors.muted },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FEF2F2', padding: 12, borderRadius: 10, marginBottom: 16 },
  errorText: { color: Colors.accentRed, fontSize: 14, flex: 1 },
  form: { gap: 16 },
  inputGroup: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.foreground },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.mutedBg, borderRadius: 12, paddingHorizontal: 14, height: 52,
    borderWidth: 1, borderColor: Colors.border,
  },
  input: { flex: 1, fontSize: 16, color: Colors.foreground },
  submitBtn: {
    backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 14,
    alignItems: 'center', marginTop: 8,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  submitText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  footerText: { fontSize: 15, color: Colors.muted },
  footerLink: { fontSize: 15, fontWeight: '700', color: Colors.primary },
});
