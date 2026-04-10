import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Modal, TextInput, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { api } from '../../src/api';
import { Colors } from '../../src/constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function DriverProfile() {
  const { user, logout, refreshUser } = useAuth();
  const router = useRouter();
  const [showEdit, setShowEdit] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editVehicle, setEditVehicle] = useState(user?.vehicle_info || '');
  const [editLicense, setEditLicense] = useState(user?.license_number || '');
  const [saving, setSaving] = useState(false);

  const handleLogout = async () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: async () => {
        await logout();
        router.replace('/');
      }},
    ]);
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      await api('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: editName, phone: editPhone,
          vehicle_info: editVehicle, license_number: editLicense,
        }),
      });
      await refreshUser();
      Alert.alert('Success', 'Profile updated!');
      setShowEdit(false);
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setSaving(false); }
  };

  const openEdit = () => {
    setEditName(user?.name || '');
    setEditPhone(user?.phone || '');
    setEditVehicle(user?.vehicle_info || '');
    setEditLicense(user?.license_number || '');
    setShowEdit(true);
  };

  const menuItems = [
    { icon: 'car', label: 'Vehicle Info', value: user?.vehicle_info || 'Tap to set' },
    { icon: 'card', label: 'License', value: user?.license_number || 'Tap to set' },
    { icon: 'call', label: 'Phone', value: user?.phone || 'Tap to set' },
    { icon: 'shield-checkmark', label: 'Approved', value: user?.approved ? 'Yes' : 'Pending', color: user?.approved ? Colors.accentGreen : Colors.accentRed },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={Colors.primary} />
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.infoRow}>
            <View style={styles.infoBadge}>
              <Ionicons name="star" size={14} color={Colors.accentYellow} />
              <Text style={styles.infoText}>{user?.rating || '5.0'}</Text>
            </View>
            <View style={styles.infoBadge}>
              <Ionicons name="car" size={14} color={Colors.primary} />
              <Text style={styles.infoText}>{user?.total_rides || 0} rides</Text>
            </View>
            <View style={styles.infoBadge}>
              <Ionicons name="diamond" size={14} color="#7C3AED" />
              <Text style={styles.infoText}>{(user?.subscription_tier || 'None').toUpperCase()}</Text>
            </View>
          </View>
          <TouchableOpacity testID="edit-profile-btn" style={styles.editBtn} onPress={openEdit}>
            <Ionicons name="create-outline" size={16} color={Colors.primary} />
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.menuSection}>
          {menuItems.map((item) => (
            <TouchableOpacity key={item.label} testID={`menu-${item.label.toLowerCase().replace(/\s/g, '-')}`}
              style={styles.menuItem} onPress={openEdit} activeOpacity={0.6}>
              <Ionicons name={item.icon as any} size={22} color={Colors.primary} />
              <Text style={styles.menuText}>{item.label}</Text>
              <Text style={[styles.menuValue, item.color ? { color: item.color } : {}]}>{item.value}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.menuSection}>
          <TouchableOpacity testID="driver-menu-payment" style={styles.menuItem}
            onPress={() => router.push('/payment-methods' as any)} activeOpacity={0.6}>
            <Ionicons name="wallet" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>Payout Settings</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
          </TouchableOpacity>
          <TouchableOpacity testID="driver-menu-help" style={styles.menuItem}
            onPress={() => router.push('/help-support' as any)} activeOpacity={0.6}>
            <Ionicons name="help-circle" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
          </TouchableOpacity>
          <TouchableOpacity testID="driver-menu-terms" style={styles.menuItem}
            onPress={() => router.push('/terms-privacy' as any)} activeOpacity={0.6}>
            <Ionicons name="document-text" size={22} color={Colors.primary} />
            <Text style={styles.menuText}>Terms & Privacy</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity testID="driver-logout-btn" style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={Colors.accentRed} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={showEdit} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Profile</Text>
                <TouchableOpacity testID="close-edit-btn" onPress={() => setShowEdit(false)}>
                  <Ionicons name="close" size={24} color={Colors.foreground} />
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Full Name</Text>
                  <TextInput testID="edit-name-input" style={styles.fieldInput} value={editName}
                    onChangeText={setEditName} placeholder="Your name" placeholderTextColor={Colors.muted} />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Phone</Text>
                  <TextInput testID="edit-phone-input" style={styles.fieldInput} value={editPhone}
                    onChangeText={setEditPhone} placeholder="Phone number" placeholderTextColor={Colors.muted}
                    keyboardType="phone-pad" />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Vehicle Info</Text>
                  <TextInput testID="edit-vehicle-input" style={styles.fieldInput} value={editVehicle}
                    onChangeText={setEditVehicle} placeholder="e.g. Toyota Camry 2024" placeholderTextColor={Colors.muted} />
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>License Number</Text>
                  <TextInput testID="edit-license-input" style={styles.fieldInput} value={editLicense}
                    onChangeText={setEditLicense} placeholder="e.g. DL123456" placeholderTextColor={Colors.muted} />
                </View>
                <TouchableOpacity testID="save-profile-btn" style={styles.saveBtn} onPress={saveProfile} disabled={saving}>
                  {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },
  header: { alignItems: 'center', paddingVertical: 24, borderBottomWidth: 1, borderBottomColor: Colors.border },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  name: { fontSize: 22, fontWeight: '800', color: Colors.foreground },
  email: { fontSize: 14, color: Colors.muted, marginTop: 4 },
  infoRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  infoBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.mutedBg, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  infoText: { fontSize: 13, fontWeight: '600', color: Colors.foreground },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 12, backgroundColor: '#EEF2FF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  editBtnText: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  menuSection: { paddingHorizontal: 20, paddingTop: 16 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border },
  menuText: { flex: 1, fontSize: 16, fontWeight: '500', color: Colors.foreground },
  menuValue: { fontSize: 14, color: Colors.muted },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 32, marginHorizontal: 20, paddingVertical: 14, borderRadius: 12, backgroundColor: '#FEF2F2' },
  logoutText: { fontSize: 16, fontWeight: '600', color: Colors.accentRed },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 22, fontWeight: '800', color: Colors.foreground },
  fieldGroup: { marginBottom: 16 },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: Colors.foreground, marginBottom: 6 },
  fieldInput: { backgroundColor: Colors.mutedBg, borderRadius: 12, padding: 14, fontSize: 16, color: Colors.foreground, borderWidth: 1, borderColor: Colors.border },
  saveBtn: { backgroundColor: Colors.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
