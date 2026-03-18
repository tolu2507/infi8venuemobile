import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import AppTabs from '@/components/app-tabs';
import { LottieSplashScreen } from '@/components/lottie-splash';
import { useAuthStore } from '@/store/auth-store';
import SignInScreen from './signin';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { isAuthenticated, isLoading, initialize, theme } = useAuthStore();
  const [splashComplete, setSplashComplete] = React.useState(false);

  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      // Hide the native splash screen as soon as initialization is done
      SplashScreen.hideAsync();
    }
  }, [isLoading]);

  if (isLoading) {
    return null;
  }

  return (
    <ThemeProvider value={theme === 'dark' ? DarkTheme : DefaultTheme}>
      {!splashComplete ? (
        <LottieSplashScreen onAnimationFinish={() => setSplashComplete(true)} />
      ) : isAuthenticated ? (
        <AppTabs />
      ) : (
        <SignInScreen />
      )}
    </ThemeProvider>
  );
}
