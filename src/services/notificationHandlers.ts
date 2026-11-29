import { Alert } from 'react-native';
import messaging, {
  FirebaseMessagingTypes,
} from '@react-native-firebase/messaging';
import { navigationRef, runWhenNavigationReady } from '../navigation/navigationRef';
import { openSitePath } from '../navigation/links';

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

      // Uygulama açıkken kullanıcıyı zorla yönlendirmek yerine seçenek sun
      const data = remoteMessage.data;
      if (notificationTarget(data)) {
        Alert.alert(title, body, [
          { text: 'Kapat', style: 'cancel' },
          { text: 'Aç', onPress: () => data && handleNotificationData(data) },
        ]);
      } else {
        Alert.alert(title, body, [{ text: 'Tamam' }]);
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

type NotificationData = { [key: string]: string | object };

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

/**
 * Bildirim verisinden uygulama içi hedef yolu çıkarır (site yolu biçiminde).
 * Desteklenen backend sözleşmesi (ikisinden biri yeterli):
 *   { url: "/haber/<slug>" | "/duyuru/<slug>" | "https://gencbirlik.org.tr/haber/<slug>" }
 *   { type: "news"|"haber"|"announcement"|"duyuru", slug: "<slug>" }
 * Slug'sız type → ilgili liste sekmesi.
 */
export const notificationTarget = (data?: NotificationData): string | undefined => {
  if (!data) {
    return undefined;
  }
  const url = str(data.url) || str(data.link) || str(data.targetUrl);
  if (url) {
    return url;
  }
  const type = str(data.type)?.toLowerCase();
  const slug = str(data.slug);
  const isAnnouncement = type === 'announcement' || type === 'duyuru';
  const isNews = type === 'news' || type === 'haber';
  if (!isAnnouncement && !isNews) {
    return undefined;
  }
  if (slug) {
    return `/${isAnnouncement ? 'duyuru' : 'haber'}/${slug}`;
  }
  return isAnnouncement ? '/duyurular' : '/haberler';
};

/** Bildirime dokunulduğunda ilgili ekranı açar. */
const handleNotificationData = (data: NotificationData) => {
  try {
    const target = notificationTarget(data);
    if (!target) {
      return;
    }
    runWhenNavigationReady(() => openSitePath(navigationRef, target));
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
