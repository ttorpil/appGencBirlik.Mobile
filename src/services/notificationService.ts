import { PermissionsAndroid, Platform, Alert, Linking } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { api } from './api';
import { storageService, storageKeys } from './storageService';

/** Paneldeki "Toplu Bildirim" bu topic'e gönderir. */
export const NOTIFICATION_TOPIC = 'news';

/**
 * Notification Service
 * Manages FCM token registration for anonymous users
 */
export const notificationService = {
  /**
   * Get or create a device identifier
   * Gets the FCM token from Firebase Cloud Messaging
   */
  async getDeviceToken(permissionAlreadyGranted = false): Promise<string> {
    try {
      // Check if token already stored locally
      let token = await storageService.get<string>(storageKeys.DEVICE_TOKEN);

      if (token) {
        console.log('Device token retrieved from storage:', token);
        return token;
      }

      // Get FCM token from Firebase
      token = await this.getFcmToken(permissionAlreadyGranted);

      if (token) {
        // Store token for future use
        await storageService.set(storageKeys.DEVICE_TOKEN, token);
        console.log('FCM token retrieved and stored:', token);
        return token;
      }

      throw new Error('Failed to get FCM token');
    } catch (error) {
      console.error('Error getting device token:', error);
      throw error;
    }
  },

  /**
   * Get FCM token from Firebase Cloud Messaging
   * @param permissionAlreadyGranted - skip the permission request if the
   * caller already resolved it (avoids a redundant native round trip)
   */
  async getFcmToken(permissionAlreadyGranted = false): Promise<string> {
    try {
      if (!permissionAlreadyGranted) {
        const authStatus = await messaging().requestPermission();
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (!enabled) {
          console.warn('Notification permission not granted');
          return '';
        }
      }

      // Get the FCM token
      const fcmToken = await messaging().getToken();
      console.log('FCM token obtained:', fcmToken);
      return fcmToken;
    } catch (error) {
      console.error('Error getting FCM token:', error);
      throw error;
    }
  },

  /**
   * Register device token with the server
   * Automatically subscribes to general announcements channel
   * @param permissionAlreadyGranted - skip the permission request if the
   * caller already resolved it (avoids a redundant native round trip)
   */
  async registerToken(permissionAlreadyGranted = false): Promise<boolean> {
    try {
      // Check if already registered
      const isRegistered = await storageService.get<string>(
        storageKeys.IS_ANONYMOUSLY_REGISTERED,
      );

      if (isRegistered === 'true') {
        console.log('Device already registered anonymously');
        return true;
      }

      // Get device token and device ID in parallel
      const [deviceToken, deviceId] = await Promise.all([
        this.getDeviceToken(permissionAlreadyGranted),
        storageService.getDeviceId(),
      ]);

      if (!deviceToken) {
        console.error('No device token available');
        return false;
      }

      if (!deviceId) {
        console.error('No device ID available');
        return false;
      }

      // Register token with server
      try {
        console.log('Registering token with device ID:', deviceId); // ← DEBUG log

        const response = await api.registerNotificationToken(
          deviceToken,
          deviceId,
          Platform.OS,
          NOTIFICATION_TOPIC,
        );

        if (response && (response.status === 200 || response.status === 201)) {
          // Mark as registered (single batched write instead of two)
          // deviceId itself is already persisted by storageService.getDeviceId()
          await storageService.setMultiple([
            [storageKeys.IS_ANONYMOUSLY_REGISTERED, 'true'],
            [storageKeys.REGISTERED_TOKEN_TIMESTAMP, Date.now().toString()],
          ]);

          console.log(
            'Device token registered successfully with device ID:',
            deviceId,
          );
          return true;
        }

        console.warn('Registration failed with status:', response?.status);
        return false;
      } catch (apiError: any) {
        console.error('API error during registration:', {
          message: apiError.message,
          response: apiError.response?.data,
          status: apiError.response?.status,
          deviceId: deviceId,
        });
        return false;
      }
    } catch (error) {
      console.error('Error registering device token:', error);
      return false;
    }
  },

  /**
   * Panelden gelen toplu bildirimler için FCM topic aboneliği.
   * Backend kaydından bağımsızdır ve her açılışta çağrılır (idempotent);
   * token yenilense de abonelik böylece tazelenir.
   */
  async subscribeToTopics(): Promise<boolean> {
    try {
      await messaging().subscribeToTopic(NOTIFICATION_TOPIC);
      console.log(`Subscribed to topic: ${NOTIFICATION_TOPIC}`);
      return true;
    } catch (error) {
      console.error('Error subscribing to topic:', error);
      return false;
    }
  },

  /**
   * Refresh device token
   * Call when token changes (e.g., FCM token refresh)
   */
  async refreshToken(): Promise<boolean> {
    try {
      // Get new token
      const newToken = await this.getFcmToken();
      const oldToken = await storageService.get<string>(
        storageKeys.DEVICE_TOKEN,
      );

      if (oldToken && oldToken !== newToken) {
        // Unregister old token
        await this.unregisterToken(oldToken);

        // Store new token
        await storageService.set(storageKeys.DEVICE_TOKEN, newToken);

        // Register new token
        return this.registerToken();
      }

      return true;
    } catch (error) {
      console.error('Error refreshing token:', error);
      return false;
    }
  },

  /**
   * Unregister device token
   */
  async unregisterToken(deviceToken?: string): Promise<boolean> {
    try {
      const token =
        deviceToken ||
        (await storageService.get<string>(storageKeys.DEVICE_TOKEN));

      if (!token) {
        console.log('No token to unregister');
        return true;
      }

      await api.unregisterNotificationToken(token);

      // Clear registration flag
      await storageService.remove(storageKeys.IS_ANONYMOUSLY_REGISTERED);
      console.log('Device token unregistered successfully');

      return true;
    } catch (error) {
      console.error('Error unregistering device token:', error);
      // Don't throw - allow app to continue
      return false;
    }
  },

  /**
   * Check if device is registered
   */
  async isRegistered(): Promise<boolean> {
    try {
      const isRegistered = await storageService.get<string>(
        storageKeys.IS_ANONYMOUSLY_REGISTERED,
      );
      return isRegistered === 'true';
    } catch (error) {
      console.error('Error checking registration status:', error);
      return false;
    }
  },

  /**
   * Get stored device token
   */
  async getStoredToken(): Promise<string | null> {
    try {
      return await storageService.get<string>(storageKeys.DEVICE_TOKEN);
    } catch (error) {
      console.error('Error getting stored token:', error);
      return null;
    }
  },

  /**
   * Setup Firebase token refresh listener
   * Call this once in App.tsx to listen for token changes
   */
  setupTokenRefreshListener(): void {
    try {
      messaging().onTokenRefresh(async (token: string) => {
        console.log('FCM Token refreshed:', token);

        // Update stored token
        await storageService.set(storageKeys.DEVICE_TOKEN, token);

        // Re-register with new token if already registered
        const isRegistered = await storageService.get<string>(
          storageKeys.IS_ANONYMOUSLY_REGISTERED,
        );
        if (isRegistered === 'true') {
          console.log('Re-registering with new FCM token');
          await this.registerToken();
        }
      });

      console.log('FCM token refresh listener setup complete');
    } catch (error) {
      console.error('Error setting up token refresh listener:', error);
    }
  },

  /**
   * Request notification permission and get FCM token
   * Call on app start for iOS
   */
  async requestNotificationPermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        const authStatus = await messaging().requestPermission();
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (enabled) {
          console.log('iOS notification permission granted');
          return true;
        } else {
          console.log('iOS notification permission denied');
          Alert.alert(
            'Bildirim İzni',
            'Bildirimleri almak için ayarlardan izin vermelisiniz',
            [
              {
                text: 'İptal',
                onPress: () => console.log('Dismissed'),
              },
              {
                text: 'Ayarlara Git',
                onPress: () => Linking.openSettings(),
              },
            ],
          );
          return false;
        }
      } else {
        // Android 12 (API 32) ve altında bildirim izni çalışma zamanında
        // istenmez; uygulama kurulduğunda verilmiş sayılır.
        if (Number(Platform.Version) < 33) {
          return true;
        }

        const checkPermission = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );

        if (!checkPermission) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
            {
              title: 'Bildirim İzni',
              message: 'Önemli bildirimleri almak için izin verin',
              buttonNeutral: 'Sonra Sor',
              buttonNegative: 'İptal',
              buttonPositive: 'İzin Ver',
            },
          );

          if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            console.log('Android notification permission granted');
            return true;
          } else {
            console.log('Android notification permission denied');
            Alert.alert(
              'Bildirim İzni',
              'Bildirimleri almak için ayarlardan izin vermelisiniz',
              [
                {
                  text: 'İptal',
                  onPress: () => console.log('Dismissed'),
                },
                {
                  text: 'Ayarlara Git',
                  onPress: () => Linking.openSettings(),
                },
              ],
            );
            return false;
          }
        }
        return true;
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  },
};

// Push notification kütüphanesi olmadan, sadece Firebase ile handle et
export const setupBackgroundMessageHandler = (): void => {
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Background message handled!', remoteMessage);
    // Firebase zaten native notification gösterecek
  });
};
