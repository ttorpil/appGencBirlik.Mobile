/**
 * Genç Birlik - Kurumsal Uygulama
 * https://gencbirlik.org.tr
 *
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from './src/screens/HomeScreen';
import { NewsScreen } from './src/screens/NewsScreen';
import { AnnouncementsScreen } from './src/screens/AnnouncementsScreen';
import { ContactScreen } from './src/screens/ContactScreen';
import DetailScreen from './src/screens/DetailScreen';
import { notificationService, setupBackgroundMessageHandler } from './src/services/notificationService';
import { setupNotificationHandlers } from './src/services/notificationHandlers';
import {
  HomeIcon,
  NewsIcon,
  AnnouncementIcon,
  ContactIcon,
} from './src/components/TabIcons';
import { Logo } from './src/components/Logo';
import messaging from '@react-native-firebase/messaging';

const Tab = createBottomTabNavigator();
const NewsStack = createNativeStackNavigator();
const AnnouncementsStack = createNativeStackNavigator();

function NewsStackScreen() {
  return (
    <NewsStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#0066cc',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
      }}
    >
      <NewsStack.Screen
        name="NewsList"
        component={NewsScreen}
        options={{ title: 'Haberler' }}
      />
      <NewsStack.Screen
        name="NewsDetail"
        component={DetailScreen}
        options={{ title: 'Haber Detayı' }}
      />
    </NewsStack.Navigator>
  );
}

function AnnouncementsStackScreen() {
  return (
    <AnnouncementsStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#0066cc',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
      }}
    >
      <AnnouncementsStack.Screen
        name="AnnouncementsList"
        component={AnnouncementsScreen}
        options={{ title: 'Duyurular' }}
      />
      <AnnouncementsStack.Screen
        name="AnnouncementDetail"
        component={DetailScreen}
        options={{ title: 'Duyuru Detayı' }}
      />
    </AnnouncementsStack.Navigator>
  );
}

function App() {
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // =====================================
        // 1. PERMISSION REQUEST
        // =====================================
        console.log('Requesting notification permission...');
        const permissionGranted = await notificationService.requestNotificationPermission();
        console.log('Permission result:', permissionGranted);

        // =====================================
        // 2. BACKGROUND MESSAGE HANDLER
        // =====================================
        setupBackgroundMessageHandler();

        // =====================================
        // 3. NOTIFICATION HANDLERS (UI)
        // =====================================
        setupNotificationHandlers();

        // =====================================
        // 4. TOKEN REFRESH LISTENER
        // =====================================
        notificationService.setupTokenRefreshListener();

        // =====================================
        // 5. REGISTER TOKEN WITH SERVER
        // =====================================
        console.log('Registering notification token...');
        const registered = await notificationService.registerToken(permissionGranted);

        if (registered) {
          console.log('Successfully registered for announcements');
        } else {
          console.log('Failed to register, will retry on next app start');
        }
      } catch (error) {
        console.error('Error initializing app notifications:', error);
      }
    };

    initializeApp();

    // =====================================
    // FOREGROUND MESSAGE HANDLER
    // =====================================
    const unsubscribeOnMessage = messaging().onMessage(async (remoteMessage) => {
      console.log('Foreground message received:', remoteMessage);
    });

    // =====================================
    // INITIAL NOTIFICATION (App closed)
    // =====================================
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          console.log('App started from notification:', remoteMessage);
        }
      })
      .catch((error) => {
        console.error('Error getting initial notification:', error);
      });

    // =====================================
    // NOTIFICATION OPENED APP (Background)
    // =====================================
    const unsubscribeOnNotificationOpenedApp = messaging().onNotificationOpenedApp(
      (remoteMessage) => {
        if (remoteMessage) {
          console.log('Notification opened app:', remoteMessage);
        }
      },
    );

    // Cleanup
    return () => {
      unsubscribeOnMessage();
      unsubscribeOnNotificationOpenedApp();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: true,
            headerStyle: {
              backgroundColor: '#0066cc',
              elevation: 4,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 3,
            },
            headerTintColor: '#fff',
            headerTitleAlign: 'center',
            headerTitle: () => <Logo />,
            tabBarStyle: {
              backgroundColor: '#fff',
              borderTopColor: '#ddd',
              borderTopWidth: 1,
              paddingBottom: 4,
              paddingTop: 4,
            },
            tabBarActiveTintColor: '#0066cc',
            tabBarInactiveTintColor: '#999',
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: '500',
              marginTop: -2,
            },
          })}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{
              title: 'Anasayfa',
              tabBarLabel: 'Anasayfa',
              tabBarIcon: ({ color }) => <HomeIcon color={color} />,
            }}
          />
          <Tab.Screen
            name="News"
            component={NewsStackScreen}
            options={{
              title: 'Haberler',
              tabBarLabel: 'Haberler',
              tabBarIcon: ({ color }) => <NewsIcon color={color} />,
              headerShown: false,
            }}
          />
          <Tab.Screen
            name="Announcements"
            component={AnnouncementsStackScreen}
            options={{
              title: 'Duyurular',
              tabBarLabel: 'Duyurular',
              tabBarIcon: ({ color }) => <AnnouncementIcon color={color} />,
              headerShown: false,
            }}
          />
          <Tab.Screen
            name="Contact"
            component={ContactScreen}
            options={{
              title: 'İletişim',
              tabBarLabel: 'İletişim',
              tabBarIcon: ({ color }) => <ContactIcon color={color} />,
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
