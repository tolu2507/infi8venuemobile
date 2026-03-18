import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  StyleSheet,
  TouchableOpacity,
  UIManager,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type OrderCardProps = {
  order: any;
  onUpdateStatus: (itemId: string, status: string) => void;
  onResolveCall: (orderId: string) => void;
  staffRole: string;
  staffId: string;
};

export function OrderCard({ order, onUpdateStatus, onResolveCall, staffRole, staffId }: OrderCardProps) {
  const [expanded, setExpanded] = useState(false);
  const colors = useTheme();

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

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ThemedView type="backgroundElement" style={styles.header}>
        <ThemedView type="backgroundElement">
          <ThemedText type="smallBold" style={styles.orderNumber}>Order #{order.orderNumber}</ThemedText>
          <ThemedView type="backgroundElement" style={styles.tableInfoContainer}>
            <MaterialCommunityIcons name="table-furniture" size={14} color={colors.textSecondary} />
            <ThemedText themeColor="textSecondary" style={styles.tableInfo}>
              Table {order.tableNumber || 'Walk-in'}
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.dot}>•</ThemedText>
            <MaterialCommunityIcons name="clock-outline" size={14} color={colors.textSecondary} />
            <ThemedText themeColor="textSecondary" style={styles.tableInfo}>
              {getTimeSince(order.createdAt)}
            </ThemedText>
          </ThemedView>
        </ThemedView>
        <ThemedView type="backgroundElement" style={styles.statusBadge}>
          <ThemedText type="code" style={styles.statusText}>{order.status.replace('_', ' ')}</ThemedText>
        </ThemedView>
      </ThemedView>

      {order.waiterCallActive && (
        <ThemedView  style={styles.alertBanner}>
          <MaterialCommunityIcons name="bell-ring" size={20} color="#92400e" />
          <ThemedText style={styles.alertText}>
            Waiter called ({order.waiterCallCount}x)
          </ThemedText>
        </ThemedView>
      )}

      <TouchableOpacity onPress={toggleExpand} style={styles.expandButton}>
        <ThemedText style={styles.expandText}>
          {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
        </ThemedText>
        <MaterialCommunityIcons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.textSecondary}
        />
      </TouchableOpacity>

      {expanded && (
        <ThemedView type="backgroundElement" style={styles.itemsContainer}>
          {order.items.map((item: any, idx: number) => (
            <ThemedView type="backgroundElement" key={item.id || idx} style={styles.itemRow}>
              <ThemedView type="backgroundElement" style={styles.itemInfo}>
                <ThemedView type="backgroundElement" style={styles.itemNameContainer}>
                  <MaterialCommunityIcons name="food-outline" size={16} color={colors.text} />
                  <ThemedText type="smallBold" style={styles.itemName}>
                    {item.quantity}× {item.name}
                  </ThemedText>
                </ThemedView>
                {item.modifiers?.map((mod: string, i: number) => (
                  <ThemedText key={i} themeColor="textSecondary" style={styles.modifierText}>• {mod}</ThemedText>
                ))}
                {item.note ? (
                  <ThemedText style={styles.noteText}>Note: {item.note}</ThemedText>
                ) : null}
              </ThemedView>

              <ThemedView type="backgroundElement" style={styles.itemActions}>
                <ThemedText themeColor="textSecondary" style={styles.itemStatus}>{item.status}</ThemedText>
                <ThemedView type="backgroundElement" style={styles.actionButtons}>
                  {/* Action buttons mapping logic here */}
                  {staffRole === 'KITCHEN' && order.chefId === staffId && item.status === 'NEW' && (
                    <TouchableOpacity
                      onPress={() => onUpdateStatus(item.id, 'PREPARING')}
                      style={[styles.actionButton, { backgroundColor: colors.text }]}
                    >
                      <MaterialCommunityIcons name="play-circle-outline" size={14} color={colors.background} style={styles.buttonIcon} />
                      <ThemedText type="smallBold" style={[styles.actionButtonText, { color: colors.background }]}>Start</ThemedText>
                    </TouchableOpacity>
                  )}
                  {staffRole === 'KITCHEN' && order.chefId === staffId && item.status === 'PREPARING' && (
                    <TouchableOpacity
                      onPress={() => onUpdateStatus(item.id, 'READY')}
                      style={[styles.actionButton, styles.readyButton]}
                    >
                      <MaterialCommunityIcons name="check-circle-outline" size={14} color="#fff" style={styles.buttonIcon} />
                      <ThemedText type="smallBold" style={[styles.actionButtonText, { color: '#fff' }]}>Ready</ThemedText>
                    </TouchableOpacity>
                  )}
                  {staffRole === 'WAITSTAFF' && order.waiterId === staffId && item.status === 'READY' && (
                    <TouchableOpacity
                      onPress={() => onUpdateStatus(item.id, 'SERVED')}
                      style={[styles.actionButton, styles.serveButton]}
                    >
                      <MaterialCommunityIcons name="room-service-outline" size={14} color="#fff" style={styles.buttonIcon} />
                      <ThemedText type="smallBold" style={[styles.actionButtonText, { color: '#fff' }]}>Serve</ThemedText>
                    </TouchableOpacity>
                  )}
                </ThemedView>
              </ThemedView>
            </ThemedView>
          ))}
        </ThemedView>
      )}

      {order.notes ? (
        <ThemedView type="backgroundElement" style={styles.orderNotes}>
          <ThemedText type="smallBold" style={styles.notesLabel}>Notes:</ThemedText>
          <ThemedText style={styles.notesContent}>{order.notes}</ThemedText>
        </ThemedView>
      ) : null}

      <ThemedView type="backgroundElement" style={styles.footer}>
        <ThemedText themeColor="textSecondary" style={styles.totalLabel}>Total</ThemedText>
        <ThemedText type="subtitle" style={styles.totalAmount}>${order.total.toFixed(2)}</ThemedText>
      </ThemedView>

      {order.waiterCallActive && staffRole === 'WAITSTAFF' && (
        <TouchableOpacity
          onPress={() => onResolveCall(order.id)}
          style={styles.resolveButton}
        >
          <ThemedText type="smallBold" style={styles.resolveButtonText}>Mark Resolved</ThemedText>
        </TouchableOpacity>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.12)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.three,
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
  },
  tableInfo: {
    fontSize: 13,
  },
  dot: {
    marginHorizontal: Spacing.one,
    opacity: 0.3,
  },
  statusBadge: {
    backgroundColor: 'rgba(128,128,128,0.1)',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.15)',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    padding: Spacing.two,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.25)',
    marginBottom: Spacing.two,
  },
  alertText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f59e0b',
    marginLeft: Spacing.one,
  },
  expandButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
  },
  expandText: {
    fontSize: 13,
    fontWeight: '500',
  },
  itemsContainer: {
    marginTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
    paddingTop: Spacing.two,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128,128,128,0.08)',
  },
  itemInfo: {
    flex: 1,
  },
  itemNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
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
  itemActions: {
    alignItems: 'flex-end',
    marginLeft: Spacing.three,
  },
  itemStatus: {
    fontSize: 10,
    marginBottom: 2,
    opacity: 0.6,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    backgroundColor: '#fff',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonIcon: {
    marginRight: Spacing.one,
  },
  readyButton: {
    backgroundColor: '#7c3aed',
  },
  serveButton: {
    backgroundColor: '#10b981',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  orderNotes: {
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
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
    borderTopColor: 'rgba(128,128,128,0.15)',
  },
  totalLabel: {
    fontSize: 13,
  },
  totalAmount: {
    fontSize: 17,
    fontWeight: '800',
  },
  resolveButton: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: Spacing.three,
    alignItems: 'center',
    marginTop: Spacing.four,
  },
  resolveButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
