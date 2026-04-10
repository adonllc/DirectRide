import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../src/constants/colors';

export default function AdminLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.muted,
      tabBarStyle: {
        backgroundColor: Colors.background,
        borderTopColor: Colors.border,
        height: 60, paddingBottom: 8, paddingTop: 4,
      },
      tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
    }}>
      <Tabs.Screen name="index" options={{
        title: 'Dashboard', tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart" size={size} color={color} />,
      }} />
      <Tabs.Screen name="drivers" options={{
        title: 'Drivers', tabBarIcon: ({ color, size }) => <Ionicons name="people" size={size} color={color} />,
      }} />
    </Tabs>
  );
}
