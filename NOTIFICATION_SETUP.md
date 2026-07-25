# Notification System - Anonim Abone Yönetimi

## Genel Bakış

Uygulama ilk açıldığında, kullanıcının giriş yapıp yapmadığına bakılmaksızın otomatik olarak genel duyuru kanalına abone olur.

## Dosya Yapısı

```
src/
├── services/
│   ├── api.ts                    # API istekleri
│   ├── notificationService.ts    # Bildirim yönetimi (FCM token)
│   └── storageService.ts         # AsyncStorage yönetimi
└── (diğer dosyalar)
```

## Temel Özellikler

### 1. Otomatik Kayıt (App Başlangıcı)

- **Zaman**: Uygulama ilk açıldığında
- **Aşama**: `App.tsx` → `useEffect` hook
- **İşlem**: Cihazı "general-announcements" kanalına otomatik olarak abone eder

### 2. Cihaz Token Yönetimi

- **Token Oluşturma**: Platform (iOS/Android) + timestamp + random string
- **Storage**: AsyncStorage'de kalıcı olarak tutulur
- **Yenileme**: Token değişirse otomatik yenilenir

### 3. Durum Takibi

AsyncStorage'de saklanan bilgiler:

- `deviceToken`: Cihaz tanıtıcısı
- `isAnonymouslyRegistered`: Abone olunup olunmadığı (true/false)
- `registeredTokenTimestamp`: Kayıt tarihi

## API Endpoints

### Token Kayıt Etme

```
POST /api/public/notifications/register-token
Body:
{
  "deviceToken": "string",
  "channels": ["news"]
}
```

### Token Kaydını Silme

```
DELETE /api/public/notifications/unregister-token?deviceToken=xxx
```

## Kullanım

### Otomatik Kayıt (Uygulama Açılışı)

```typescript
// App.tsx içinde otomatik çalışır
useEffect(() => {
  notificationService.registerToken();
}, []);
```

### Manuel Kontrol

```typescript
import { notificationService } from './src/services/notificationService';

// Token almak
const token = await notificationService.getDeviceToken();

// Kayıt durumunu kontrol etmek
const isRegistered = await notificationService.isRegistered();

// Token yenilemek
await notificationService.refreshToken();

// Token'ı silmek
await notificationService.unregisterToken();
```

## Production için Önemli Notlar

### Firebase Cloud Messaging Kurulumu ✅ (Aktif)

Uygulama **Firebase Cloud Messaging (FCM)** ile yapılandırılmıştır. Gerçek FCM token'ları kullanılıyor:

1. **Kurulu Paketler:**

   ```bash
   @react-native-firebase/app ^19.0.0
   @react-native-firebase/messaging ^19.0.0
   ```

2. **Yapılandırılmış Özellikler:**

   - ✅ Otomatik FCM token alma
   - ✅ Token refresh listener
   - ✅ Notification permission (iOS)
   - ✅ Otomatik server registration

3. **Setup İşlemleri:**

   Tam kurulum rehberi için → [FIREBASE_SETUP.md](FIREBASE_SETUP.md)

   **Yapılması Gerekenler:**

   - [ ] Firebase Console'de proje oluştur
   - [ ] iOS: GoogleService-Info.plist indir ve ekle
   - [ ] Android: google-services.json indir ve ekle
   - [ ] iOS: Xcode'da Push Notifications capability ekle
   - [ ] Android: gradle dosyalarını güncelle
   - [ ] APNs sertifikası oluştur (iOS)

4. **Notification Handler Ekleme:**

   Push mesajları alındığında işlem yapmak için:

   ```typescript
   import { setupNotificationHandlers } from './src/services/notificationHandlers';

   useEffect(() => {
     setupNotificationHandlers();
   }, []);
   ```

5. **Backend Integration:**

   C# backend'den push gönderme:

   ```csharp
   var message = new Message()
   {
     Token = deviceToken,
     Notification = new Notification()
     {
       Title = "Başlık",
       Body = "İçerik"
     }
   };
   await FirebaseMessaging.DefaultInstance.SendAsync(message);
   ```

## Hata Yönetimi

- API çağrıları başarısız olursa, uygulama devam eder
- Başarısız kayıt, uygulamanın yeniden açılmasında tekrar denenecek
- Console'da tüm işlemler log'lanır (development için)

## Güvenlik Notları

- Token yalnızca cihazda saklanır (sunucuda değil)
- Anonim kullanıcılar için güvenli subscription modeli
- Token değişirse eski token otomatik silinir

## Debugging

Console log'larını kontrol edin:

```
Initializing anonymous notification subscription...
Device token retrieved from storage: platform-123456-abc...
Device token registered successfully
Successfully registered for announcements
```

## Gelecekteki Geliştirmeler

- [ ] Kullanıcı giriş yaptığında token'ı authenticated kanallarına taşı
- [ ] Birden fazla kanal aboneliği desteği
- [ ] Token refresh stratejisi (FCM ile)
- [ ] Push notification handling
- [ ] Bildirim tercihlerinin yönetilmesi
