import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState, useEffect } from 'react';
import {
  LayoutAnimation,
  Platform,
  StyleSheet,
  TouchableOpacity,
  UIManager,
  ActivityIndicator,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type PendingAssignmentCardProps = {
  order: any;
  onAccept: (orderId: string) => Promise<void>;
  onDecline: (orderId: string, reason?: string) => Promise<void>;
  staffRole: string;
  staffId: string;
};

export function PendingAssignmentCard({
  order,
  onAccept,
  onDecline,
  staffRole,
  staffId,
}: PendingAssignmentCardProps) {
  const [expanded, setExpanded] = useState(true); // Default to expanded for immediate visibility
  const [loadingAction, setLoadingAction] = useState<'accept' | 'decline' | null>(null);
  const [isDeclining, setIsDeclining] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const colors = useTheme();

  // Pulsing animation for the high-priority amber border
  const borderPulse = useSharedValue(0.4);

  useEffect(() => {
    borderPulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1200 }),
        withTiming(0.4, { duration: 1200 })
      ),
      -1,
      true
    );
  }, []);

  const animatedCardStyle = useAnimatedStyle(() => {
    return {
      borderColor: `rgba(245, 158, 11, ${borderPulse.value})`,
      shadowColor: '#f59e0b',
      shadowOpacity: borderPulse.value * 0.25,
    };
  });

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);
  };

  const getTimeSince = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMins = Math.floor((now.getTime() - date.getTime()) / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    return `${Math.floor(diffMins / 60)}h ${diffMins % 60}m ago`;
  };

  const handleAcceptPress = async () => {
    if (loadingAction) return;
    setLoadingAction('accept');
    try {
      await onAccept(order.id);
    } catch (err) {
      console.error('Accept pending assignment error:', err);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDeclineConfirm = async () => {
    if (loadingAction) return;
    setLoadingAction('decline');
    try {
      await onDecline(order.id, declineReason.trim() || undefined);
    } catch (err) {
      console.error('Decline pending assignment error:', err);
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <Animated.View style={[styles.card, animatedCardStyle]}>
      {/* High-priority Amber Banner */}
      <View style={styles.alertBanner}>
        <View style={styles.alertHeaderLeft}>
          <MaterialCommunityIcons name="bell-ring" size={18} color="#f59e0b" style={styles.pulseBell} />
          <ThemedText style={styles.alertText}>ASSIGNED TO YOU</ThemedText>
        </View>
        <ThemedText themeColor="textSecondary" style={styles.timeBadge}>
          {getTimeSince(order.createdAt)}
        </ThemedText>
      </View>

      <ThemedView type="backgroundElement" style={styles.header}>
        <ThemedView type="backgroundElement">
          <ThemedText type="smallBold" style={styles.orderNumber}>
            Order #{order.orderNumber}
          </ThemedText>
          <ThemedView type="backgroundElement" style={styles.tableInfoContainer}>
            <MaterialCommunityIcons name="table-furniture" size={14} color={colors.textSecondary} />
            <ThemedText themeColor="textSecondary" style={styles.tableInfo}>
              Table {order.tableNumber || 'Walk-in'}
            </ThemedText>
          </ThemedView>
        </ThemedView>

        <TouchableOpacity onPress={toggleExpand} style={styles.expandButton}>
          <ThemedText style={styles.expandText}>
            {order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'items'}
          </ThemedText>
          <MaterialCommunityIcons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
      </ThemedView>

      {expanded && (
        <ThemedView type="backgroundElement" style={styles.itemsContainer}>
          {order.items?.map((item: any, idx: number) => (
            <ThemedView type="backgroundElement" key={item.id || idx} style={styles.itemRow}>
              <ThemedView type="backgroundElement" style={styles.itemInfo}>
                <ThemedView type="backgroundElement" style={styles.itemNameContainer}>
                  <MaterialCommunityIcons name="food-outline" size={16} color={colors.text} />
                  <ThemedText type="smallBold" style={styles.itemName}>
                    {item.quantity}× {item.name}
                  </ThemedText>
                </ThemedView>
                {item.modifiers?.map((mod: string, i: number) => (
                  <ThemedText key={i} themeColor="textSecondary" style={styles.modifierText}>
                    • {mod}
                  </ThemedText>
                ))}
                {item.note ? (
                  <ThemedText style={styles.noteText}>Note: {item.note}</ThemedText>
                ) : null}
              </ThemedView>
            </ThemedView>
          ))}
        </ThemedView>
      )}

      {order.notes ? (
        <ThemedView type="backgroundElement" style={styles.orderNotes}>
          <ThemedText type="smallBold" style={styles.notesLabel}>
            Notes:
          </ThemedText>
          <ThemedText style={styles.notesContent}>{order.notes}</ThemedText>
        </ThemedView>
      ) : null}

      <ThemedView type="backgroundElement" style={styles.footer}>
        <ThemedText themeColor="textSecondary" style={styles.totalLabel}>
          Total Amount
        </ThemedText>
        <ThemedText type="subtitle" style={styles.totalAmount}>
          ${Number(order.total || 0).toFixed(2)}
        </ThemedText>
      </ThemedView>

      {/* Elegant Action Buttons inside Card */}
      {!isDeclining ? (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.btn, styles.declineBtn]}
            onPress={() => setIsDeclining(true)}
            disabled={loadingAction !== null}
          >
            <MaterialCommunityIcons name="close-circle-outline" size={16} color="#ef4444" />
            <ThemedText type="smallBold" style={styles.declineBtnText}>
              Decline
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, styles.acceptBtn]}
            onPress={handleAcceptPress}
            disabled={loadingAction !== null}
          >
            {loadingAction === 'accept' ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <MaterialCommunityIcons name="check-circle-outline" size={16} color="#ffffff" />
                <ThemedText type="smallBold" style={styles.acceptBtnText}>
                  Accept
                </ThemedText>
              </>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.declineInputContainer}>
          <ThemedText style={styles.declineLabel}>Reason for declining (optional):</ThemedText>
          <TextInput
            style={[
              styles.reasonInput,
              {
                color: colors.text,
                borderColor: 'rgba(128,128,128,0.2)',
                backgroundColor: colors.backgroundSelected,
              },
            ]}
            placeholder="e.g. Too busy, out of range..."
            placeholderTextColor={colors.textSecondary}
            value={declineReason}
            onChangeText={setDeclineReason}
          />
          <View style={styles.declineActions}>
            <TouchableOpacity
              style={[styles.declineSubBtn, styles.declineCancelBtn]}
              onPress={() => setIsDeclining(false)}
              disabled={loadingAction !== null}
            >
              <ThemedText type="smallBold" style={{ color: colors.text }}>
                Back
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.declineSubBtn, styles.declineConfirmBtn]}
              onPress={handleDeclineConfirm}
              disabled={loadingAction !== null}
            >
              {loadingAction === 'decline' ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <ThemedText type="smallBold" style={{ color: '#ffffff' }}>
                  Decline Order
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    borderWidth: 1.5,
    backgroundColor: 'rgba(245, 158, 11, 0.03)',
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 12,
    marginBottom: Spacing.three,
  },
  alertHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  pulseBell: {
    marginRight: 4,
  },
  alertText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#d97706',
    letterSpacing: 1.1,
  },
  timeBadge: {
    fontSize: 11,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: 'transparent',
    marginBottom: Spacing.two,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: '700',
  },
  tableInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.half,
    gap: Spacing.one,
    backgroundColor: 'transparent',
  },
  tableInfo: {
    fontSize: 13,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  expandText: {
    fontSize: 13,
    fontWeight: '500',
  },
  itemsContainer: {
    marginTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.08)',
    paddingTop: Spacing.two,
    backgroundColor: 'transparent',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128,128,128,0.05)',
    backgroundColor: 'transparent',
  },
  itemInfo: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  itemNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: 'transparent',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
  },
  modifierText: {
    fontSize: 12,
    marginTop: Spacing.half,
    opacity: 0.7,
  },
  noteText: {
    fontSize: 12,
    color: '#f59e0b',
    fontStyle: 'italic',
    marginTop: Spacing.one,
  },
  orderNotes: {
    backgroundColor: 'rgba(245, 158, 11, 0.06)',
    padding: Spacing.three,
    borderRadius: 12,
    marginTop: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.1)',
  },
  notesLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#f59e0b',
  },
  notesContent: {
    fontSize: 13,
    color: '#f59e0b',
    marginTop: Spacing.half,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.three,
    marginTop: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
    backgroundColor: 'transparent',
  },
  totalLabel: {
    fontSize: 13,
  },
  totalAmount: {
    fontSize: 17,
    fontWeight: '800',
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.three,
    marginTop: Spacing.four,
  },
  btn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
    elevation: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    shadowOpacity: 0.1,
  },
  declineBtn: {
    borderWidth: 1.5,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  acceptBtn: {
    backgroundColor: '#10b981',
  },
  declineBtnText: {
    color: '#ef4444',
  },
  acceptBtnText: {
    color: '#ffffff',
  },
  declineInputContainer: {
    marginTop: Spacing.three,
    padding: Spacing.two,
    borderRadius: 12,
  },
  declineLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: Spacing.two,
  },
  reasonInput: {
    borderWidth: 1,
    borderRadius: 10,
    height: 42,
    paddingHorizontal: Spacing.three,
    fontSize: 14,
    marginBottom: Spacing.three,
  },
  declineActions: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  declineSubBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  declineCancelBtn: {
    backgroundColor: 'rgba(128,128,128,0.15)',
  },
  declineConfirmBtn: {
    backgroundColor: '#ef4444',
  },
});
