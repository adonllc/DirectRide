import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setError(''); setLoading(true);
    try {
      await login(email, password);
    } catch (e: any) {
      setError(e.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity testID="login-back-btn" onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.foreground} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to continue your journey</Text>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={Colors.accentRed} />
              <Text testID="login-error" style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color={Colors.muted} />
                <TextInput
                  testID="login-email-input"
                  style={styles.input}
                  placeholder="you@email.com"
                  placeholderTextColor={Colors.muted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="lock-closed-outline" size={20} color={Colors.muted} />
                <TextInput
                  testID="login-password-input"
                  style={styles.input}
                  placeholder="Enter password"
                  placeholderTextColor={Colors.muted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color={Colors.muted} />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity testID="login-submit-btn" style={styles.submitBtn} onPress={handleLogin} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitText}>Sign In</Text>}
            </TouchableOpacity>

            {/* Quick login buttons for testing */}
            <View style={styles.quickLogin}>
              <Text style={styles.quickLabel}>Quick Login (Demo)</Text>
              <View style={styles.quickRow}>
                <TouchableOpacity testID="quick-rider-btn" style={styles.quickBtn}
                  onPress={() => { setEmail('rider@test.com'); setPassword('test123'); }}>
                  <Ionicons name="person" size={16} color={Colors.primary} />
                  <Text style={styles.quickBtnText}>Rider</Text>
                </TouchableOpacity>
                <TouchableOpacity testID="quick-driver-btn" style={styles.quickBtn}
                  onPress={() => { setEmail('marcus@test.com'); setPassword('test123'); }}>
                  <Ionicons name="car" size={16} color={Colors.primary} />
                  <Text style={styles.quickBtnText}>Driver</Text>
                </TouchableOpacity>
                <TouchableOpacity testID="quick-admin-btn" style={styles.quickBtn}
                  onPress={() => { setEmail('admin@directride.com'); setPassword('admin123'); }}>
                  <Ionicons name="settings" size={16} color={Colors.primary} />
                  <Text style={styles.quickBtnText}>Admin</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity testID="goto-register-btn" onPress={() => router.push('/(auth)/register')}>
              <Text style={styles.footerLink}>Sign Up</Text>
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
  header: { marginTop: 24, marginBottom: 32 },
  title: { fontSize: 32, fontWeight: '800', color: Colors.foreground, letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: Colors.muted, marginTop: 8 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FEF2F2', padding: 12, borderRadius: 10, marginBottom: 16 },
  errorText: { color: Colors.accentRed, fontSize: 14, flex: 1 },
  form: { gap: 20 },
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
  quickLogin: { marginTop: 16, gap: 10 },
  quickLabel: { fontSize: 13, color: Colors.muted, textAlign: 'center' },
  quickRow: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  quickBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10,
    backgroundColor: '#EEF2FF', borderWidth: 1, borderColor: '#C7D2FE',
  },
  quickBtnText: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  footerText: { fontSize: 15, color: Colors.muted },
  footerLink: { fontSize: 15, fontWeight: '700', color: Colors.primary },
});
