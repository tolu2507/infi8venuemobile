import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import AppTabs from '@/components/app-tabs';
import { LottieSplashScreen } from '@/components/lottie-splash';
import { OrderOverlay } from '@/components/OrderOverlay';
import { useNotifications } from '@/hooks/use-notifications';
import { ApiClient } from '@/lib/apiclient';
import { useAuthStore } from '@/store/auth-store';
import SignInScreen from './signin';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { isAuthenticated, isLoading, initialize, theme, user } = useAuthStore();
  const [splashComplete, setSplashComplete] = React.useState(false);
  const { notification, setNotification, expoPushToken } = useNotifications();
  const [activeOrder, setActiveOrder] = React.useState<any>(null);
  const [role, setRole] = React.useState<string>("");

  useEffect(() => {
    initialize();
  }, []);

  // Send push token to backend only when authenticated
  useEffect(() => {
    if (isAuthenticated && expoPushToken) {
      ApiClient.post('/api/staff/push-subscription', {
        endpoint: expoPushToken,
      })
        .then(() => console.log('Push token registered with backend!'))
        .catch((err: any) => console.error('Failed to register push token:', err));
    }
  }, [isAuthenticated, expoPushToken]);

  useEffect(() => {
    if (notification) {
      // If notification has order data, show the overlay
      const data = notification.request.content.data;
      console.log({data})
      if (data && data.order) {
        setActiveOrder(data.order);
        setRole(data.role);
      }
    }
  }, [notification]);

  const handleAccept = async () => {
    try {
      console.log('Order Accepted:', activeOrder?.orderNumber);
      await ApiClient.post('/api/order/accept-assignment', {
        orderId: activeOrder?.id || activeOrder?.orderNumber,
        role: role || "waiter",
        staffId: user?.id,
      });
    } catch (error) {
      console.error('Accept error:', error);
    } finally {
      setActiveOrder(null);
      setNotification(undefined);
    }
  };

  const handleDecline = async (reason?: string) => {
    try {
      console.log('Order Declined:', activeOrder?.orderNumber, 'Reason:', reason);
      await ApiClient.post('/api/order/decline-assignment', {
        orderId: activeOrder?.id || activeOrder?.orderNumber,
        role: role || "waiter",
        staffId: user?.staffId,
        reason: reason || "No reason provided"
      });
    } catch (error) {
      console.error('Decline error:', error);
    } finally {
      setActiveOrder(null);
      setNotification(undefined);
    }
  };

  useEffect(() => {
    if (!isLoading) {
      SplashScreen.hideAsync();
    }
  }, [isLoading]);

  if (isLoading) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={theme === 'dark' ? DarkTheme : DefaultTheme}>
        {!splashComplete ? (
          <LottieSplashScreen onAnimationFinish={() => setSplashComplete(true)} />
        ) : isAuthenticated ? (
          <AppTabs />
        ) : (
          <SignInScreen />
        )}
        {isAuthenticated && (
          <OrderOverlay
            isVisible={!!activeOrder}
            order={activeOrder}
            onAccept={handleAccept}
            onDecline={handleDecline}
            onClose={() => setActiveOrder(null)}
          />
        )}
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
