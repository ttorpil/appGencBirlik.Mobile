import axios from 'axios';

const API_BASE_URL = 'https://public-api.gencbirlik.org.tr/api/public';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export const api = {
  // Haberler
  getNews: (pageNumber: number = 1, pageSize: number = 6) =>
    apiClient.get('/corporatecontents/approved', {
      params: {
        pageNumber,
        pageSize,
        contentType: 0, // 0 = News
      },
    }),

  // Duyurular
  getAnnouncements: (pageNumber: number = 1, pageSize: number = 6) =>
    apiClient.get('/corporatecontents/approved', {
      params: {
        pageNumber,
        pageSize,
        contentType: 1, // 1 = Announcement
      },
    }),

  // Bannerlar
  getBanners: () => apiClient.get('/banners/active'),

  // Pinned Duyurular (Banner yanında)
  getPinnedAnnouncements: () =>
    apiClient.get('/corporatecontents/pinned-announcements'),

  // Haber/Duyuru Detayı
  getArticleDetails: (slug: string) =>
    apiClient.get(`/corporatecontents/slug/${slug}`),

  // Bildirim Endpoints
  registerNotificationToken: (
    deviceToken: string,
    deviceId: string,
    platform: string = 'android',
    topic: string = 'news',
  ) =>
    apiClient.post('/notifications/register-token', {
      deviceToken,
      deviceId,
      platform,
      topic,
    }),

  unregisterNotificationToken: (deviceToken: string) =>
    apiClient.delete('/notifications/unregister-token', {
      params: { deviceToken },
    }),
};

export default apiClient;
