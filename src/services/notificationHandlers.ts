import { Alert } from 'react-native';
import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';

/**
 * Setup notification handlers for foreground, background, and initial notifications
 * Call this in App.tsx useEffect. Permission is requested separately by
 * notificationService.requestNotificationPermission() to avoid asking twice.
 */
export const setupNotificationHandlers = () => {
  // Handle foreground messages
  setupForegroundHandler();

  // Handle background/quit notifications
  setupBackgroundHandler();

  // Handle notification opened from quit state
  setupInitialNotificationHandler().catch(error =>
    console.error('Error handling initial notification:', error),
  );

  console.log('All notification handlers setup complete');
};

/**
 * Handle notifications when app is in foreground
 */
const setupForegroundHandler = () => {
  const unsubscribe = messaging().onMessage(
    async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
      console.log('Foreground notification received:', remoteMessage);

      const title = remoteMessage.notification?.title || 'Yeni Bildirim';
      const body = remoteMessage.notification?.body || '';

      // Show alert
      Alert.alert(title, body, [{ text: 'Tamam', onPress: () => {} }]);

      // Handle custom data
      if (remoteMessage.data) {
        console.log('Notification data:', remoteMessage.data);
        handleNotificationData(remoteMessage.data);
      }
    }
  );

  return unsubscribe;
};

/**
 * Handle notifications when app is in background
 * This is automatically handled by Firebase, but we can log it
 */
const setupBackgroundHandler = () => {
  const unsubscribe = messaging().onNotificationOpenedApp(
    (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
      console.log('Notification opened app from background:', remoteMessage);

      if (remoteMessage.data) {
        handleNotificationData(remoteMessage.data);
      }
    }
  );

  return unsubscribe;
};

/**
 * Handle notification when app is terminated and opened by notification
 */
const setupInitialNotificationHandler = async () => {
  const remoteMessage = await messaging().getInitialNotification();

  if (remoteMessage) {
    console.log(
      'Notification opened app from quit state:',
      remoteMessage
    );

    if (remoteMessage.data) {
      handleNotificationData(remoteMessage.data);
    }
  }
};

/**
 * Handle notification data and navigate accordingly
 * @param data - Notification custom data from backend
 */
const handleNotificationData = (data: {
  [key: string]: string;
}) => {
  try {
    console.log('Processing notification data:', data);

    // Example: Check notification type
    const type = data.type;
    const id = data.id;

    switch (type) {
      case 'announcement':
        console.log('Opening announcement:', id);
        // TODO: Navigate to announcement detail screen
        // navigation.navigate('Announcements', { screen: 'AnnouncementDetail', params: { id } });
        break;

      case 'news':
        console.log('Opening news:', id);
        // TODO: Navigate to news detail screen
        // navigation.navigate('News', { screen: 'NewsDetail', params: { id } });
        break;

      case 'general':
        console.log('Opening general notification');
        // TODO: Navigate to announcements list
        break;

      default:
        console.log('Unknown notification type:', type);
    }
  } catch (error) {
    console.error('Error handling notification data:', error);
  }
};

/**
 * Get FCM token for debugging/testing
 */
export const getFcmTokenForDebug = async () => {
  try {
    const token = await messaging().getToken();
    console.log('FCM Token (Debug):', token);
    return token;
  } catch (error) {
    console.error('Error getting FCM token:', error);
    return null;
  }
};
