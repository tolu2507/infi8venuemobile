import { OrderCard } from '@/components/explorcard';
import { PendingAssignmentCard } from '@/components/PendingAssignmentCard';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAuthStore } from '@/store/auth-store';
import { ApiClient } from '../lib/apiclient';

export default function StaffOrdersScreen() {
    const params = useLocalSearchParams();
    // Use route params if available, otherwise fetch from storage or API
    const [staffRole, setStaffRole] = useState((params.staffRole as string) || 'WAITSTAFF');
    const [staffId, setStaffId] = useState((params.staffId as string) || '');
    const { signOut, user } = useAuthStore();
    const colors = useTheme();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        // If params didn't provide info, we could check storage here, 
        // but usually the API call returns it too.
    }, []);

    const fetchOrders = useCallback(async (showLoading = false) => {
        if (showLoading) setLoading(true);
        try {
            const data: any = await ApiClient.get('/api/order/staff-orders');
            console.log('staff orders', data);
            
            let combinedOrders: any[] = [];
            if (Array.isArray(data.pendingAssignments)) {
                const mappedPending = data.pendingAssignments.map((o: any) => ({
                    ...o,
                    isPendingAssignment: true
                }));
                combinedOrders = [...mappedPending];
            }
            if (Array.isArray(data.orders)) {
                combinedOrders = [...combinedOrders, ...data.orders];
            }
            setOrders(combinedOrders);

            if (data.role) {
                setStaffRole(data.role);
            }
            if (data.staffId) {
                setStaffId(data.staffId);
            }
        } catch (error: any) {
            console.error('Fetch Orders Error:', error);
        } finally {
            if (showLoading) setLoading(false);
            setRefreshing(false);
        }
    }, []);

    const handleAcceptAssignment = async (orderId: string) => {
        try {
            await ApiClient.post('/api/order/accept-assignment', {
                orderId,
                role: staffRole,
                staffId: staffId,
            });
            // Snappily refetch orders: it will now return in regular active orders list
            await fetchOrders();
        } catch (error: any) {
            Alert.alert('Accept Failed', error.message || 'Could not accept assignment');
        }
    };

    const handleDeclineAssignment = async (orderId: string, reason?: string) => {
        try {
            await ApiClient.post('/api/order/decline-assignment', {
                orderId,
                role: staffRole,
                staffId: staffId,
                reason,
            });
            // snappily remove from state
            setOrders((prevOrders) => prevOrders.filter((order) => order.id !== orderId));
        } catch (error: any) {
            Alert.alert('Decline Failed', error.message || 'Could not decline assignment');
        }
    };

    useEffect(() => {
        fetchOrders(true);

        // Poll for updates every 10 seconds (as a fallback for no realtime)
        const interval = setInterval(() => {
            fetchOrders();
        }, 10000);

        return () => clearInterval(interval);
    }, [fetchOrders]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchOrders();
    };

    const handleUpdateItemStatus = async (orderItemId: string, newStatus: string) => {
        try {
            await ApiClient.post('/api/order/item-status', { orderItemId, newStatus });
            // Optimized: update local state instead of full refresh
            setOrders(prevOrders =>
                prevOrders.map(order => ({
                    ...order,
                    items: order.items.map((item: any) =>
                        item.id === orderItemId ? { ...item, status: newStatus } : item
                    )
                }))
            );
        } catch (error: any) {
            Alert.alert('Update Failed', error.message || 'Could not update item status');
        }
    };

    const handleResolveWaiterCall = async (orderId: string) => {
        try {
            await ApiClient.post('/api/order/resolve-waiter-call', { orderId });
            setOrders(prevOrders =>
                prevOrders.map(order =>
                    order.id === orderId ? { ...order, waiterCallActive: false } : order
                )
            );
        } catch (error: any) {
            Alert.alert('Resolve Failed', error.message || 'Could not resolve waiter call');
        }
    };

    const handleLogout = async () => {
        try {
            await signOut();
            // Navigation will be handled by _layout.tsx
        } catch (error) {
            Alert.alert('Logout Failed', 'Please try again');
        }
    };

    if (loading && !refreshing) {
        return (
            <ThemedView style={styles.centered}>
                <ActivityIndicator size="large" />
            </ThemedView>
        );
    }

    return (
        <ThemedView type="background" style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <ThemedView type="backgroundElement" style={styles.header}>
                    <ThemedView type="backgroundElement" style={styles.userInfo}>
                        <ThemedView type="backgroundSelected" style={styles.avatar}>
                            <ThemedText type="smallBold">
                                {user?.user_metadata?.full_name?.charAt(0).toUpperCase() || 'U'}
                            </ThemedText>
                        </ThemedView>
                        <ThemedView type="backgroundElement">
                            <ThemedText type="smallBold">
                                {user?.user_metadata?.full_name || 'Staff Member'}
                            </ThemedText>
                            <ThemedText themeColor="textSecondary" style={styles.roleText}>
                                {user?.staffRole} • {orders.length} orders
                            </ThemedText>
                        </ThemedView>
                    </ThemedView>
                    <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                        <MaterialCommunityIcons name="logout" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                </ThemedView>

                <FlatList
                    data={orders}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => {
                        if (item.isPendingAssignment) {
                            return (
                                <PendingAssignmentCard
                                    order={item}
                                    staffRole={staffRole}
                                    staffId={staffId}
                                    onAccept={handleAcceptAssignment}
                                    onDecline={handleDeclineAssignment}
                                />
                            );
                        }
                        return (
                            <OrderCard
                                order={item}
                                staffRole={staffRole}
                                staffId={staffId}
                                onUpdateStatus={handleUpdateItemStatus}
                                onResolveCall={handleResolveWaiterCall}
                            />
                        );
                    }}
                    contentContainerStyle={[
                        styles.listContent,
                        orders.length === 0 && { flex: 1 }
                    ]}
                    ListEmptyComponent={
                        <ThemedView style={styles.emptyContainer}>
                            <MaterialCommunityIcons name="clock-outline" size={64} color={colors.backgroundSelected} />
                            <ThemedText style={styles.emptyTitle}>No Active Orders</ThemedText>
                            <ThemedText themeColor="textSecondary" style={styles.emptySubtitle}>
                                Pull down to refresh or wait for new orders.
                            </ThemedText>
                        </ThemedView>
                    }
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={colors.textSecondary}
                            colors={[colors.text]} // Android
                        />
                    }
                />
            </SafeAreaView>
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
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.three,
        paddingVertical: Spacing.three,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(128,128,128,0.12)',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.two,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    roleText: {
        fontSize: 12,
        marginTop: 2,
    },
    logoutButton: {
        padding: Spacing.two,
    },
    listContent: {
        padding: Spacing.three,
        paddingBottom: 120, // Extra space for floating tab bar
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: Spacing.six,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: Spacing.four,
    },
    emptySubtitle: {
        textAlign: 'center',
        marginTop: Spacing.two,
    },
});
