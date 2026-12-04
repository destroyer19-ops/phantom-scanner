import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/context/app-context';

export default function TabsLayout() {
  const { session, restoringSession } = useApp();
  const insets = useSafeAreaInsets();

  if (restoringSession) {
    return null;
  }

  if (!session) {
    return <Redirect href="/" />;
  }

  const isViewer = session.role === 'viewer';

  const bottomInset = Math.max(insets.bottom, Platform.OS === 'web' ? 12 : 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#7C3AED',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
          height: Platform.OS === 'web' ? undefined : 64 + bottomInset,
          minHeight: 68,
          paddingBottom: bottomInset,
          paddingTop: 10,
        },
        tabBarItemStyle: {
          justifyContent: 'center',
          paddingVertical: 4,
        },
        tabBarIconStyle: {
          marginBottom: 2,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          lineHeight: 15,
          paddingBottom: 2,
        },
      }}
    >
      <Tabs.Screen
        name="scan"
        options={{
          title: 'Scan QR',
          href: isViewer ? null : undefined,
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="qr-code-outline"
              size={size}
              color={typeof color === 'string' ? color : '#64748B'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="register"
        options={{
          title: 'Walk-In',
          href: isViewer ? null : undefined,
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="person-add-outline"
              size={size}
              color={typeof color === 'string' ? color : '#64748B'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="attendees"
        options={{
          title: 'Attendees',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="people-outline"
              size={size}
              color={typeof color === 'string' ? color : '#64748B'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Analytics',
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="bar-chart-outline"
              size={size}
              color={typeof color === 'string' ? color : '#64748B'}
            />
          ),
        }}
      />
    </Tabs>
  );
}
