import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, Switch, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuthStore } from '@/store/auth-store';

export default function ProfileScreen() {
  const { user, theme, setTheme, signOut } = useAuthStore();

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header / Avatar Section */}
          <ThemedView  style={styles.header}>
            <ThemedView type="backgroundSelected" style={styles.avatar}>
              <ThemedText style={styles.avatarText}>
                {user?.user_metadata?.full_name?.charAt(0).toUpperCase() || 'U'}
              </ThemedText>
            </ThemedView>
            <ThemedText type="subtitle" style={styles.userName}>
              {user?.user_metadata?.full_name || 'Staff Member'}
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.userEmail}>
              {user?.email}
            </ThemedText>
          </ThemedView>

          {/* Info Section */}
          <ThemedView type="backgroundElement" style={styles.section}>
            <InfoRow 
              icon="account-outline" 
              label="Role" 
              value={user?.staffRole || 'Staff'} 
            />
            <ThemedView style={styles.divider} />
            <InfoRow 
              icon="account-outline" 
              label="Staff ID" 
              value={user?.staffId || 'Staff'} 
            />
            <ThemedView style={styles.divider} />
            <InfoRow 
              icon="storefront-outline" 
              label="Venue" 
              value={user?.venueName || 'N/A'} 
              valueStyle={styles.venueId}
            />
          </ThemedView>

          {/* Settings Section */}
          <ThemedText type="smallBold" style={styles.sectionLabel}>SETTINGS</ThemedText>
          <ThemedView type="backgroundElement" style={styles.section}>
            <ThemedView type="backgroundElement" style={styles.settingRow}>
              <ThemedView type="backgroundElement" style={styles.settingLabel}>
                <MaterialCommunityIcons 
                  name={theme === 'dark' ? 'moon-waning-crescent' : 'white-balance-sunny'} 
                  size={20} 
                  color={theme === 'dark' ? '#fff' : '#000'} 
                />
                <ThemedText style={styles.settingText}>Dark Mode</ThemedText>
              </ThemedView>
              <Switch
                value={theme === 'dark'}
                onValueChange={toggleTheme}
                trackColor={{ false: '#767577', true: '#81b0ff' }}
                thumbColor={theme === 'dark' ? '#f5dd4b' : '#f4f3f4'}
              />
            </ThemedView>
          </ThemedView>

          {/* Actions */}
          <TouchableOpacity 
            onPress={handleSignOut} 
            style={styles.logoutButton}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="logout" size={20} color="#ff4444" />
            <ThemedText style={styles.logoutText}>Sign Out</ThemedText>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function InfoRow({ icon, label, value, valueStyle }: any) {
  return (
    <ThemedView type="backgroundElement" style={styles.infoRow}>
      <ThemedView type="backgroundElement" style={styles.infoLabelGroup}>
        <MaterialCommunityIcons name={icon} size={20} color="#666" />
        <ThemedText themeColor="textSecondary" style={styles.infoLabel}>{label}</ThemedText>
      </ThemedView>
      <ThemedText style={[styles.infoValue, valueStyle]}>{value}</ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.four,
    paddingBottom: 120, // Extra space for floating tab bar
    gap: Spacing.four,
  },
  header: {
    alignItems: 'center',
    marginVertical: Spacing.four,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 13,
  },
  section: {
    borderRadius: 12,
    padding: Spacing.two,
  },
  sectionLabel: {
    marginTop: Spacing.one,
    marginLeft: Spacing.one,
    fontSize: 11,
    opacity: 0.6,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
  infoLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  infoLabel: {
    fontSize: 13,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  venueId: {
    fontSize: 11,
    fontFamily: Platform.select({ ios: 'Courier', android: 'monospace' }),
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(128,128,128,0.08)',
    marginVertical: Spacing.one,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.half,
  },
  settingLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  settingText: {
    fontSize: 14,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    marginTop: Spacing.four,
    padding: Spacing.two,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 68, 68, 0.15)',
  },
  logoutText: {
    color: '#ff4444',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
