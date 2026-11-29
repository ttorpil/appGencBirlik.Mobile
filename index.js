/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { setupBackgroundMessageHandler } from './src/services/notificationService';

// Firebase, arka plan / kapalı uygulama mesajları için handler'ın
// React ağacı mount edilmeden, uygulamanın en üst seviyesinde
// kaydedilmesini şart koşar (headless JS task olarak çalışır).
setupBackgroundMessageHandler();

AppRegistry.registerComponent(appName, () => App);
