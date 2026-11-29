import { createNavigationContainerRef } from '@react-navigation/native';

/**
 * React ağacı dışından (ör. bildirim işleyicileri) navigasyon için.
 * Navigator hazır olmadan gelen istekler kuyruğa alınır ve onReady'de çalıştırılır
 * (uygulama bildirimle soğuk açıldığında getInitialNotification navigator'dan önce dönebilir).
 */
export const navigationRef = createNavigationContainerRef<any>();

let pending: Array<() => void> = [];

export const runWhenNavigationReady = (action: () => void) => {
  if (navigationRef.isReady()) {
    action();
  } else {
    pending.push(action);
  }
};

/** NavigationContainer onReady içinde çağrılır. */
export const flushPendingNavigation = () => {
  const queue = pending;
  pending = [];
  queue.forEach(action => action());
};
