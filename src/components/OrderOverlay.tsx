import React from 'react';
import { StyleSheet, View, Text, Dimensions, TouchableOpacity, TextInput as RNTextInput } from 'react-native';
import Animated, { 
  FadeIn, 
  FadeOut, 
  SlideInDown, 
  SlideOutDown,
  Easing
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/use-theme';
import { SwipeSlider } from './SwipeSlider';
import { Spacing } from '@/constants/theme';
import { ThemedText } from './themed-text';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OrderOverlayProps {
  order: any;
  isVisible: boolean;
  onAccept: () => void;
  onDecline: (reason?: string) => void;
  onClose: () => void;
}

export function OrderOverlay({ order, isVisible, onAccept, onDecline, onClose }: OrderOverlayProps) {
  const theme = useTheme();
  const [isDeclining, setIsDeclining] = React.useState(false);
  const [declineReason, setDeclineReason] = React.useState('');

  console.log({order})

  // Reset state when overlay becomes visible
  React.useEffect(() => {
    if (isVisible) {
      setIsDeclining(false);
      setDeclineReason('');
    }
  }, [isVisible]);

  if (!isVisible || !order) return null;

  return (
    <Animated.View 
      entering={FadeIn} 
      exiting={FadeOut} 
      style={[StyleSheet.absoluteFill, styles.container]}
    >
      <BlurView intensity={80} tint={theme.text === '#ffffff' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      
      <Animated.View 
        entering={SlideInDown.duration(3000).easing(Easing.bezier(0.33, 1, 0.68, 1))} 
        exiting={SlideOutDown.duration(2000)} 
        style={[
          styles.card, 
          { 
            backgroundColor: theme.text === '#ffffff' 
              ? 'rgba(28, 28, 30, 0.94)' 
              : 'rgba(255, 255, 255, 0.94)' 
          }
        ]}
      >
        <View style={styles.header}>
          <View>
            <ThemedText type="subtitle" style={styles.title}>New Order Received!</ThemedText>
            <ThemedText themeColor="textSecondary">Order #{order.orderNumber}</ThemedText>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="table-furniture" size={20} color={theme.textSecondary} />
            <ThemedText style={styles.infoText}>Table {order.tableNumber || 'Walk-in'}</ThemedText>
          </View>

          <View style={styles.itemsList}>
            {order.items?.map((item: any, index: number) => (
              <View key={index} style={styles.itemRow}>
                <ThemedText style={styles.itemQuantity}>{item.quantity}x</ThemedText>
                <ThemedText style={styles.itemName}>{item.name}</ThemedText>
                <ThemedText style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</ThemedText>
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <ThemedText style={styles.totalLabel}>Total Amount</ThemedText>
            <ThemedText type="subtitle" style={styles.totalAmount}>${order.total?.toFixed(2)}</ThemedText>
          </View>
        </View>

        <View style={styles.footer}>
          {isDeclining ? (
            <View style={styles.declineReasonContainer}>
              <ThemedText style={styles.declineReasonLabel}>Reason for declining:</ThemedText>
              <React.Fragment>
                {/* Replaced generic TextInput with a styled standard one since component library might not have fully identical generic one that fits here natively without importing */}
                <View style={[styles.inputWrapper, { borderColor: 'rgba(128,128,128,0.3)', backgroundColor: theme.backgroundElement }]}>
                  <Text style={{ display: 'none' }}>We need this raw TextInput for multi-line reason</Text>
                </View>
              </React.Fragment>
              <View style={[styles.reasonInputContainer, { borderColor: 'rgba(128,128,128,0.3)', backgroundColor: theme.backgroundElement }]}>
                <RNTextInput
                  style={[styles.reasonInput, { color: theme.text }]}
                  placeholder="Enter reason..."
                  placeholderTextColor={theme.textSecondary}
                  value={declineReason}
                  onChangeText={setDeclineReason}
                  multiline
                  autoFocus
                />
              </View>
              <View style={styles.declineActions}>
                <TouchableOpacity 
                  style={[styles.declineActionBtn, styles.cancelBtn]} 
                  onPress={() => setIsDeclining(false)}
                >
                  <Text style={styles.cancelBtnText}>Back</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.declineActionBtn, styles.submitDeclineBtn, !declineReason.trim() && styles.disabledBtn]} 
                  onPress={() => onDecline(declineReason)}
                  disabled={!declineReason.trim()}
                >
                  <Text style={styles.submitBtnText}>Confirm Decline</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <SwipeSlider 
              onAccept={onAccept} 
              onDecline={() => setIsDeclining(true)}
            />
          )}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 999,
    justifyContent: 'flex-end',
  },
  card: {
    width: '100%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 24,
    paddingHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
    maxHeight: SCREEN_HEIGHT * 0.85,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(128,128,128,0.1)',
  },
  content: {
    paddingHorizontal: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 18,
    fontWeight: '600',
  },
  itemsList: {
    marginBottom: 20,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemQuantity: {
    width: 30,
    fontWeight: '700',
    color: '#7c3aed',
  },
  itemName: {
    flex: 1,
    fontSize: 16,
  },
  itemPrice: {
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(128,128,128,0.1)',
    marginBottom: 20,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  totalLabel: {
    fontSize: 16,
    opacity: 0.6,
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: '800',
  },
  footer: {
    paddingBottom: 20,
    minHeight: 120,
  },
  declineReasonContainer: {
    paddingHorizontal: 12,
  },
  declineReasonLabel: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '600',
  },
  inputWrapper: {
    display: 'none',
  },
  reasonInputContainer: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 80,
    marginBottom: 16,
  },
  reasonInput: {
    fontSize: 16,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  declineActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  declineActionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    backgroundColor: 'rgba(128,128,128,0.2)',
  },
  submitDeclineBtn: {
    backgroundColor: '#ff4444',
  },
  disabledBtn: {
    opacity: 0.5,
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});
