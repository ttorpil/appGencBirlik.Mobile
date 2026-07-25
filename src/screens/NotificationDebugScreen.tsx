/**
 * DEBUG: Notification Testing Screen
 * Bu screen sadece testing için geçici olarak kullanılır
 */

import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Alert,
    TextInput,
} from 'react-native';
import { notificationService } from '../services/notificationService';
import { getFcmTokenForDebug } from '../services/notificationHandlers';

export const NotificationDebugScreen = () => {
    const [token, setToken] = useState<string>('');
    const [isRegistered, setIsRegistered] = useState<boolean>(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadTokenInfo();
    }, []);

    const loadTokenInfo = async () => {
        try {
            setLoading(true);

            // Get FCM token
            const fcmToken = await getFcmTokenForDebug();
            if (fcmToken) {
                setToken(fcmToken);
            }

            // Check registration status
            const registered = await notificationService.isRegistered();
            setIsRegistered(registered);
        } catch (error) {
            console.error('Error loading token info:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRegisterToken = async () => {
        try {
            setLoading(true);
            const result = await notificationService.registerToken();
            Alert.alert(
                'Registration Result',
                result ? 'Token registered successfully!' : 'Failed to register token'
            );
            await loadTokenInfo();
        } catch (error) {
            Alert.alert('Error', String(error));
        } finally {
            setLoading(false);
        }
    };

    const handleUnregisterToken = async () => {
        try {
            setLoading(true);
            const result = await notificationService.unregisterToken();
            Alert.alert(
                'Unregistration Result',
                result ? 'Token unregistered successfully!' : 'Failed to unregister token'
            );
            await loadTokenInfo();
        } catch (error) {
            Alert.alert('Error', String(error));
        } finally {
            setLoading(false);
        }
    };

    const handleRefreshToken = async () => {
        try {
            setLoading(true);
            const result = await notificationService.refreshToken();
            Alert.alert(
                'Token Refresh Result',
                result ? 'Token refreshed successfully!' : 'Failed to refresh token'
            );
            await loadTokenInfo();
        } catch (error) {
            Alert.alert('Error', String(error));
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        if (token) {
            // Simple copy implementation
            Alert.alert('Token', token, [{ text: 'OK' }]);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>🧪 Notification Debug</Text>
            </View>

            {/* FCM Token Section */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>FCM Token</Text>
                <View style={styles.tokenContainer}>
                    <TextInput
                        style={styles.tokenInput}
                        value={token}
                        multiline
                        editable={false}
                        placeholder="Token will appear here..."
                    />
                    <TouchableOpacity
                        style={styles.copyButton}
                        onPress={copyToClipboard}
                    >
                        <Text style={styles.buttonText}>📋 View</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Registration Status */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Registration Status</Text>
                <View
                    style={[
                        styles.statusBox,
                        { backgroundColor: isRegistered ? '#d4edda' : '#f8d7da' },
                    ]}
                >
                    <Text
                        style={[
                            styles.statusText,
                            { color: isRegistered ? '#155724' : '#721c24' },
                        ]}
                    >
                        {isRegistered
                            ? '✅ Registered'
                            : '❌ Not Registered'}
                    </Text>
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Actions</Text>

                <TouchableOpacity
                    style={[styles.button, styles.registerButton]}
                    onPress={handleRegisterToken}
                    disabled={loading || isRegistered}
                >
                    <Text style={styles.buttonText}>📝 Register Token</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.refreshButton]}
                    onPress={handleRefreshToken}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>🔄 Refresh Token</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.unregisterButton]}
                    onPress={handleUnregisterToken}
                    disabled={loading || !isRegistered}
                >
                    <Text style={styles.buttonText}>❌ Unregister Token</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.button, styles.reloadButton]}
                    onPress={loadTokenInfo}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>🔃 Reload Info</Text>
                </TouchableOpacity>
            </View>

            {/* Instructions */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>📚 Instructions</Text>
                <Text style={styles.instructionText}>
                    1. Copy your FCM Token (View button){'\n'}
                    {'\n'}
                    2. Register it with backend API:{'\n'}
                    POST /api/public/notifications/register-token{'\n'}
                    {'\n'}
                    3. Test push notification from Firebase Console{'\n'}
                    {'\n'}
                    4. You should receive the notification{'\n'}
                </Text>
            </View>

            {/* Console Logs */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>💻 Setup Status</Text>
                <View style={styles.logsBox}>
                    <Text style={styles.logText}>
                        ✅ Firebase: Initialized{'\n'}
                        ✅ FCM Token: {token ? 'Obtained' : 'Waiting'}{'\n'}
                        ✅ Handlers: Setup{'\n'}
                        {isRegistered ? '✅' : '❌'} API Registration:{' '}
                        {isRegistered ? 'Success' : 'Pending or Failed'}{'\n'}
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        backgroundColor: '#0066cc',
        padding: 20,
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    section: {
        margin: 15,
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 10,
        color: '#333',
    },
    tokenContainer: {
        flexDirection: 'row',
        gap: 10,
    },
    tokenInput: {
        flex: 1,
        backgroundColor: '#f8f8f8',
        borderRadius: 6,
        padding: 10,
        fontFamily: 'monospace',
        fontSize: 12,
        maxHeight: 100,
        borderColor: '#ddd',
        borderWidth: 1,
    },
    copyButton: {
        backgroundColor: '#6c757d',
        padding: 10,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusBox: {
        padding: 15,
        borderRadius: 6,
        alignItems: 'center',
    },
    statusText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    button: {
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderRadius: 6,
        marginBottom: 10,
        alignItems: 'center',
    },
    registerButton: {
        backgroundColor: '#28a745',
    },
    refreshButton: {
        backgroundColor: '#17a2b8',
    },
    unregisterButton: {
        backgroundColor: '#dc3545',
    },
    reloadButton: {
        backgroundColor: '#6c757d',
    },
    buttonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    instructionText: {
        color: '#555',
        fontSize: 13,
        lineHeight: 20,
        fontFamily: 'monospace',
    },
    logsBox: {
        backgroundColor: '#f8f8f8',
        padding: 12,
        borderRadius: 6,
        borderColor: '#ddd',
        borderWidth: 1,
    },
    logText: {
        color: '#333',
        fontSize: 12,
        fontFamily: 'monospace',
        lineHeight: 18,
    },
});
