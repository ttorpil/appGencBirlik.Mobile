/* eslint-env jest */

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('react-native-device-info', () => ({
  getUniqueId: jest.fn(() => Promise.resolve('test-device-id')),
  getDeviceId: jest.fn(() => 'test-device'),
}));

jest.mock('@react-native-firebase/messaging', () => {
  const instance = {
    onMessage: jest.fn(() => jest.fn()),
    onNotificationOpenedApp: jest.fn(() => jest.fn()),
    onTokenRefresh: jest.fn(() => jest.fn()),
    getInitialNotification: jest.fn(() => Promise.resolve(null)),
    getToken: jest.fn(() => Promise.resolve('test-token')),
    deleteToken: jest.fn(() => Promise.resolve()),
    subscribeToTopic: jest.fn(() => Promise.resolve()),
    unsubscribeFromTopic: jest.fn(() => Promise.resolve()),
    requestPermission: jest.fn(() => Promise.resolve(1)),
    setBackgroundMessageHandler: jest.fn(),
  };
  const messaging = () => instance;
  messaging.AuthorizationStatus = {
    NOT_DETERMINED: -1,
    DENIED: 0,
    AUTHORIZED: 1,
    PROVISIONAL: 2,
  };
  return { __esModule: true, default: messaging };
});

jest.mock('axios', () => {
  const client = {
    get: jest.fn(() => new Promise(() => {})),
    post: jest.fn(() => Promise.resolve({ status: 200, data: { success: true } })),
    delete: jest.fn(() => Promise.resolve({ data: { success: true } })),
  };
  return { __esModule: true, default: { create: () => client } };
});
