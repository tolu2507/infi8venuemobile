import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { Colors, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/auth-store';

export default function AppTabs() {
  const theme = useAuthStore((state) => state.theme);
  const colors = Colors[theme];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          position: 'absolute',
          bottom: Spacing.five,
          left: Spacing.five,
          right: Spacing.five,
          height: 64,
          borderRadius: 32,
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          paddingBottom: Platform.OS === 'ios' ? 0 : 0,
          marginHorizontal:32
        },
        tabBarBackground: () => (
          <BlurView
            intensity={Platform.OS === 'ios' ? (theme === 'dark' ? 50 : 80) : 100}
            tint={theme === 'dark' ? 'dark' : 'light'}
            style={[
                StyleSheet.absoluteFill, 
                { 
                    borderRadius: 32, 
                    overflow: 'hidden', 
                    borderWidth: 1, 
                    borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' 
                }
            ]}
          />
        ),
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: 8,
        },
        tabBarIconStyle: {
          marginTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="order"
        options={{
          title: 'Orders',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
                name={focused ? 'clipboard-list' : 'clipboard-list-outline'} 
                size={24} 
                color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <MaterialCommunityIcons 
                name={focused ? 'account' : 'account-outline'} 
                size={24} 
                color={color} 
            />
          ),
        }}
      />
      {/* Hide examines/explores/signin if they are not in the main path yet */}
      <Tabs.Screen
        name="explores"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="signin"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
