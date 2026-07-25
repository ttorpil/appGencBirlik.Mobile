# Firebase Cloud Messaging (FCM) Setup Guide

## Genel Bakış

Firebase Cloud Messaging, push notification'lar gönderip almak için kullanılır. Bu rehber, React Native uygulamasında FCM kurulumunu adım adım anlatır.

## Adım 1: Firebase Console'de Proje Oluşturma

### 1.1 Firebase Projesi Oluştur

1. [Firebase Console](https://console.firebase.google.com/) adresine gidin
2. "Proje Oluştur" tıklayın
3. Proje adını girin (örn: "gencbirlik_app")
4. Google Analytics seçeneğini yapılandırın (isteğe bağlı)

### 1.2 İOS App Ekle

1. Proje sayfasında iOS ikon tıklayın
2. Bundle ID girin: `org.gencbirlik.app` (App.tsx'te kullanılan paket adı)
3. Apple App ID register et
4. GoogleService-Info.plist dosyasını indirin
5. Dosyayı `ios/gencbirlik_app/` dizinine ekleyin

### 1.3 Android App Ekle

1. Proje sayfasında Android ikon tıklayın
2. Package name girin: `org.gencbirlik.app`
3. Signing certificate SHA-1 alın:
   ```bash
   cd android
   ./gradlew signingReport
   ```
4. SHA-1 değerini Firebase'e kopyalayın
5. google-services.json dosyasını indirin
6. Dosyayı `android/app/` dizinine ekleyin

## Adım 2: Android Kurulumu

### 2.1 build.gradle (Project-level) Güncelle

```gradle
buildscript {
  repositories {
    google()
    mavenCentral()
  }
  dependencies {
    classpath 'com.google.gms:google-services:4.4.0'
    // ... diğer dependencies
  }
}
```

### 2.2 build.gradle (App-level) Güncelle

```gradle
apply plugin: 'com.google.gms.google-services'

dependencies {
  // Firebase
  implementation 'com.google.firebase:firebase-messaging:23.4.0'
  // ... diğer dependencies
}
```

### 2.3 AndroidManifest.xml Güncelle

```xml
<manifest ...>
  <!-- ... -->

  <!-- FCM Hizmetleri -->
  <service
    android:name=".notifications.RNFirebaseMessagingService"
    android:exported="false">
    <intent-filter>
      <action android:name="com.google.firebase.MESSAGING_EVENT" />
    </intent-filter>
  </service>

  <!-- ... -->
</manifest>
```

## Adım 3: iOS Kurulumu

### 3.1 CocoaPods Güncelle

```bash
cd ios
pod install
cd ..
```

### 3.2 Xcode'da Kurulum

1. Xcode'u aç: `open ios/gencbirlik_app.xcworkspace`
2. Project Settings'e git
3. "Signing & Capabilities" sekmesine tıkla
4. "+ Capability" tıkla
5. "Push Notifications" ekle
6. "Background Modes" ekle ve "Remote Notifications" seç

### 3.3 APNs Sertifikası Oluştur

1. [Apple Developer](https://developer.apple.com/) sayfasında
2. Certificates, Identifiers & Profiles git
3. Keys kısmında yeni key oluştur
4. Apple Push Notifications service (APNs) seç
5. Firebase'e yükle

## Adım 4: Dependencies Yükle

Şu anda package.json'da tanımlanmış:

```bash
npm install
# veya
yarn install
```

Kurulu packages:

- `@react-native-firebase/app` ^19.0.0
- `@react-native-firebase/messaging` ^19.0.0

## Adım 5: Notification Handling

### 5.1 Foreground Notifications

Uygulama açıkken mesaj alındığında:

```typescript
messaging().onMessage(async remoteMessage => {
  console.log('Foreground notification received:', remoteMessage);

  // UI güncelle veya alert göster
  Alert.alert(
    remoteMessage.notification?.title || 'Yeni Bildirim',
    remoteMessage.notification?.body || '',
  );
});
```

### 5.2 Background/Quit Notifications

Uygulama kapalıyken mesaj alındığında:

```typescript
// İçinde tanımlanır
messaging().onNotificationOpenedApp(remoteMessage => {
  console.log('Notification opened app:', remoteMessage);
  // Navigation veya başka action
});

// App başlangıcında
messaging()
  .getInitialNotification()
  .then(remoteMessage => {
    if (remoteMessage) {
      console.log('App opened from quit state by notification:', remoteMessage);
    }
  });
```

## Adım 6: Testing

### 6.1 Firebase Console'den Test Gönder

1. Firebase Console > Cloud Messaging
2. "Send your first message" tıkla
3. Başlık ve açıklama gir
4. Target: iOS/Android seç
5. Test cihazını seç
6. "Review" > "Publish" tıkla

### 6.2 Token Kontrolü

```typescript
import { notificationService } from './src/services/notificationService';

// Token almak
const token = await notificationService.getDeviceToken();
console.log('Device FCM Token:', token);
```

## Sorun Giderme

### Problem: "google-services.json not found"

**Çözüm**: Google Services JSON dosyasını `android/app/` dizinine kopyala

### Problem: "GoogleService-Info.plist not found"

**Çözüm**: GoogleService-Info.plist dosyasını `ios/gencbirlik_app/` dizinine kopyala

### Problem: Token boş dönüyor

**Çözüm**:

- Notification permission'ı kontrol et
- Firebase Console'de app kaydının doğru olup olmadığını kontrol et
- Android: google-services.json düzeltilmiş mi?
- iOS: APNs sertifikası Firebase'e yüklenmiş mi?

### Problem: Foreground notification görünmüyor

**Çözüm**: Foreground handler'ı setup et (bkz. Adım 5.1)

## Notification Handler Ekleme

`src/services/notificationHandlers.ts` dosyası oluştur:

```typescript
import messaging from '@react-native-firebase/messaging';
import { Alert } from 'react-native';

export const setupNotificationHandlers = () => {
  // Foreground notification handler
  messaging().onMessage(async remoteMessage => {
    console.log('Foreground message:', remoteMessage);

    Alert.alert(
      remoteMessage.notification?.title || 'Yeni Bildirim',
      remoteMessage.notification?.body || '',
      [{ text: 'Tamam', onPress: () => {} }],
    );
  });

  // Background notification handler
  messaging().onNotificationOpenedApp(remoteMessage => {
    console.log('Notification opened app:', remoteMessage);
    // Navigation yapılabilir
  });

  // Initial notification check
  messaging()
    .getInitialNotification()
    .then(remoteMessage => {
      if (remoteMessage) {
        console.log('App opened from quit by notification:', remoteMessage);
      }
    });
};
```

App.tsx'te çağır:

```typescript
import { setupNotificationHandlers } from './src/services/notificationHandlers';

useEffect(() => {
  setupNotificationHandlers();
}, []);
```

## Push Notification Gönderme (Backend)

### C# Backend Example

```csharp
using FirebaseAdmin;
using FirebaseAdmin.Messaging;
using Google.Apis.Auth.OAuth2;

// Firebase Admin SDK initialize et
var credential = GoogleCredential
  .FromFile("path/to/serviceAccountKey.json");
FirebaseApp.Create(new AppOptions { Credential = credential });

// Message gönder
var message = new Message()
{
  Token = deviceToken,
  Notification = new Notification()
  {
    Title = "Duyuru",
    Body = "Yeni duyuru var!"
  },
  Data = new Dictionary<string, string>()
  {
    { "type", "announcement" },
    { "id", "123" }
  }
};

string response = await FirebaseMessaging.DefaultInstance
  .SendAsync(message);

Console.WriteLine("Successfully sent message: " + response);
```

## Gelecekteki Geliştirmeler

- [ ] Deep linking ile notification'dan screen'e yönlendirme
- [ ] Local notification scheduling
- [ ] Badge count yönetimi
- [ ] Bildirim kategorileri (important, normal, vb)
- [ ] Topic subscription (grup bildirimleri)

## Kaynaklar

- [Firebase React Native Docs](https://rnfirebase.io/)
- [FCM Documentation](https://firebase.google.com/docs/cloud-messaging)
- [iOS Setup Guide](https://rnfirebase.io/messaging/ios-setup)
- [Android Setup Guide](https://rnfirebase.io/messaging/android-setup)
