/**
 * Genç Birlik - Kurumsal Uygulama
 * https://gencbirlik.org.tr
 *
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import { HomeScreen } from './src/screens/HomeScreen';
import { NewsScreen, AnnouncementsScreen } from './src/screens/ArticleListScreen';
import { BranchesScreen } from './src/screens/BranchesScreen';
import { CorporateScreen } from './src/screens/CorporateScreen';
import { StaticPageScreen } from './src/screens/StaticPageScreen';
import { DepartmentScreen } from './src/screens/DepartmentScreen';
import DetailScreen from './src/screens/DetailScreen';
import { notificationService } from './src/services/notificationService';
import { setupNotificationHandlers } from './src/services/notificationHandlers';
import { navigationRef, flushPendingNavigation } from './src/navigation/navigationRef';
import { HomeIcon, NewsIcon, AnnouncementIcon } from './src/components/TabIcons';
import { BuildingIcon, MapPinIcon } from './src/components/Icons';
import { Logo } from './src/components/Logo';
import { colors } from './src/theme';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const NewsStack = createNativeStackNavigator();
const AnnouncementsStack = createNativeStackNavigator();
const BranchesStack = createNativeStackNavigator();
const CorporateStack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.navy,
    background: colors.background,
    card: colors.navy,
    text: colors.textOnNavy,
  },
};

const stackOptions: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: colors.navy },
  headerTintColor: colors.textOnNavy,
  headerTitleAlign: 'center',
  headerTitleStyle: { fontWeight: '700', fontSize: 17 },
  headerShadowVisible: false,
  headerBackTitleVisible: false,
  contentStyle: { backgroundColor: colors.background },
};

const LogoTitle = () => <Logo variant="light" height={30} />;

function HomeStackScreen() {
  return (
    <HomeStack.Navigator screenOptions={stackOptions}>
      <HomeStack.Screen
        name="HomeMain"
        component={HomeScreen}
        options={{ headerTitle: LogoTitle }}
      />
    </HomeStack.Navigator>
  );
}

function NewsStackScreen() {
  return (
    <NewsStack.Navigator screenOptions={stackOptions}>
      <NewsStack.Screen name="NewsList" component={NewsScreen} options={{ headerTitle: LogoTitle }} />
      <NewsStack.Screen name="NewsDetail" component={DetailScreen} options={{ title: 'Haber' }} />
    </NewsStack.Navigator>
  );
}

function AnnouncementsStackScreen() {
  return (
    <AnnouncementsStack.Navigator screenOptions={stackOptions}>
      <AnnouncementsStack.Screen
        name="AnnouncementsList"
        component={AnnouncementsScreen}
        options={{ headerTitle: LogoTitle }}
      />
      <AnnouncementsStack.Screen
        name="AnnouncementDetail"
        component={DetailScreen}
        options={{ title: 'Duyuru' }}
      />
    </AnnouncementsStack.Navigator>
  );
}

function BranchesStackScreen() {
  return (
    <BranchesStack.Navigator screenOptions={stackOptions}>
      <BranchesStack.Screen
        name="BranchesList"
        component={BranchesScreen}
        options={{ headerTitle: LogoTitle }}
      />
    </BranchesStack.Navigator>
  );
}

function CorporateStackScreen() {
  return (
    <CorporateStack.Navigator screenOptions={stackOptions}>
      <CorporateStack.Screen
        name="CorporateMain"
        component={CorporateScreen}
        options={{ headerTitle: LogoTitle }}
      />
      <CorporateStack.Screen
        name="Department"
        component={DepartmentScreen}
        options={({ route }) => ({ title: (route.params as any)?.title || '' })}
      />
      <CorporateStack.Screen
        name="StaticPage"
        component={StaticPageScreen}
        options={({ route }) => ({ title: (route.params as any)?.title || '' })}
      />
    </CorporateStack.Navigator>
  );
}

type TabIconProps = { color: string; size: number };
const tabIcons = {
  Home: ({ color }: TabIconProps) => <HomeIcon color={color} />,
  News: ({ color }: TabIconProps) => <NewsIcon color={color} />,
  Announcements: ({ color }: TabIconProps) => <AnnouncementIcon color={color} />,
  Branches: ({ color }: TabIconProps) => <MapPinIcon color={color} />,
  Corporate: ({ color }: TabIconProps) => <BuildingIcon color={color} />,
};

function App() {
  useEffect(() => {
    const initializeNotifications = async () => {
      try {
        // 1. İzin
        const permissionGranted = await notificationService.requestNotificationPermission();
        console.log('Permission result:', permissionGranted);

        // 2. Ön plan / bildirimden açılma handler'ları
        //    (arka plan handler'ı index.js'te kayıtlı)
        setupNotificationHandlers();

        // 3. Token yenileme dinleyicisi
        notificationService.setupTokenRefreshListener();

        // 4. Toplu bildirim topic'i (backend kaydından bağımsız, her açılışta)
        notificationService.subscribeToTopics();

        // 5. Token'ı sunucuya kaydet
        const registered = await notificationService.registerToken(permissionGranted);
        console.log(
          registered
            ? 'Successfully registered for announcements'
            : 'Failed to register, will retry on next app start',
        );
      } catch (error) {
        console.error('Error initializing app notifications:', error);
      }
    };

    initializeNotifications();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.navy} />
      <NavigationContainer
        ref={navigationRef}
        theme={navTheme}
        onReady={flushPendingNavigation}
      >
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
            },
            tabBarActiveTintColor: colors.navy,
            tabBarInactiveTintColor: '#9AA0AE',
            tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
          }}
        >
          <Tab.Screen
            name="Home"
            component={HomeStackScreen}
            options={{ tabBarLabel: 'Anasayfa', tabBarIcon: tabIcons.Home }}
          />
          <Tab.Screen
            name="News"
            component={NewsStackScreen}
            options={{ tabBarLabel: 'Haberler', tabBarIcon: tabIcons.News }}
          />
          <Tab.Screen
            name="Announcements"
            component={AnnouncementsStackScreen}
            options={{ tabBarLabel: 'Duyurular', tabBarIcon: tabIcons.Announcements }}
          />
          <Tab.Screen
            name="Branches"
            component={BranchesStackScreen}
            options={{ tabBarLabel: 'Şubeler', tabBarIcon: tabIcons.Branches }}
          />
          <Tab.Screen
            name="Corporate"
            component={CorporateStackScreen}
            options={{ tabBarLabel: 'Kurumsal', tabBarIcon: tabIcons.Corporate }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;
