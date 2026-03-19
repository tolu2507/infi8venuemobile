import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    TextInput,
    TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAuthStore } from '@/store/auth-store';
import { ApiClient } from '../lib/apiclient';

export default function SignInScreen() {
    const { signIn, signOut } = useAuthStore();
    const colors = useTheme();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSignIn = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            const data: any = await ApiClient.post('/api/staff/signin', { email, password });
            console.log({ data })
            const { staffId, staffRole, venueName, user, token } = data;
            if (token && user) {
                await signIn(token, {
                    ...user, staffId,
                    staffRole,
                    venueName,
                });
                // Navigation will be handled automatically by _layout.tsx based on isAuthenticated
            } else {
                throw new Error('Authentication failed');
            }
        } catch (error: any) {
            Alert.alert('Sign In Failed', error.message || 'Unable to sign in');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ThemedView style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.inner}>
                    <ThemedView style={styles.brandingContainer}>
                        <ThemedText style={styles.brandingText}>YOUDINE</ThemedText>
                        <ThemedView style={styles.brandingUnderline} />
                    </ThemedView>

                    <ThemedView type="backgroundElement" style={styles.card}>
                        <ThemedText type="subtitle" style={styles.title}>
                            Staff Sign In
                        </ThemedText>
                        <ThemedText themeColor="textSecondary" style={styles.subtitle}>
                            Sign in to manage live orders.
                        </ThemedText>
                        <ThemedView type="backgroundElement" style={styles.inputGroup}>
                            <ThemedText type="smallBold" style={styles.label}>
                                Email
                            </ThemedText>
                            <TextInput
                                style={[styles.input, { color: colors.text }]}
                                placeholder="you@restaurant.com"
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                                placeholderTextColor={colors.textSecondary}
                            />
                        </ThemedView>

                        <ThemedView type="backgroundElement" style={styles.inputGroup}>
                            <ThemedText type="smallBold" style={styles.label}>
                                Password
                            </ThemedText>
                            <ThemedView style={styles.passwordContainer}>
                                <TextInput
                                    style={[styles.passwordInput, { color: colors.text }]}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    placeholderTextColor={colors.textSecondary}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    style={styles.eyeIcon}>
                                    <MaterialCommunityIcons
                                        name={showPassword ? 'eye-off' : 'eye'}
                                        size={22}
                                        color={colors.textSecondary}
                                    />
                                </TouchableOpacity>
                            </ThemedView>
                        </ThemedView>

                        <TouchableOpacity
                            style={[styles.button, loading && styles.buttonDisabled]}
                            onPress={handleSignIn}
                            disabled={loading}>
                            {loading ? (
                                <ActivityIndicator color={colors.background} />
                            ) : (
                                <ThemedText type="smallBold" style={[styles.buttonText, { color: colors.background }]}>
                                    Sign In
                                </ThemedText>
                            )}
                        </TouchableOpacity>
                    </ThemedView>

                    <ThemedView style={styles.footer}>
                        <ThemedText themeColor="textSecondary" style={styles.footerText}>
                            Powered by infini8hub.com
                        </ThemedText>
                    </ThemedView>
                </KeyboardAvoidingView>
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
    inner: {
        flex: 1,
        justifyContent: 'center',
        padding: Spacing.four,
    },
    card: {
        borderRadius: 12,
        padding: Spacing.four,
        borderWidth: 1,
        borderColor: 'rgba(128,128,128,0.1)',
    },
    title: {
        textAlign: 'center',
        marginBottom: Spacing.half,
        fontSize: 20,
    },
    subtitle: {
        fontSize: 13,
        textAlign: 'center',
        marginBottom: Spacing.four,
    },
    inputGroup: {
        marginBottom: Spacing.three,
    },
    label: {
        marginBottom: Spacing.one,
        fontSize: 13,
    },
    input: {
        backgroundColor: 'rgba(128,128,128,0.08)',
        borderWidth: 1,
        borderColor: 'rgba(128,128,128,0.12)',
        borderRadius: 10,
        padding: Spacing.three,
        fontSize: 15,
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(128,128,128,0.08)',
        borderWidth: 1,
        borderColor: 'rgba(128,128,128,0.12)',
        borderRadius: 10,
    },
    passwordInput: {
        flex: 1,
        paddingVertical: Spacing.three,
        paddingLeft: Spacing.three,
        fontSize: 15,
    },
    eyeIcon: {
        paddingHorizontal: Spacing.three,
        paddingVertical: Spacing.three,
    },
    button: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: Spacing.three,
        alignItems: 'center',
        marginTop: Spacing.two,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        fontWeight: 'bold',
        fontSize: 15,
    },
    brandingContainer: {
        alignItems: 'center',
        marginBottom: Spacing.six,
    },
    brandingText: {
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: 4,
    },
    brandingUnderline: {
        width: 40,
        height: 4,
        backgroundColor: '#fff',
        marginTop: Spacing.one,
        borderRadius: 2,
    },
    footer: {
        marginTop: Spacing.six,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        opacity: 0.5,
        letterSpacing: 1,
    },
});
