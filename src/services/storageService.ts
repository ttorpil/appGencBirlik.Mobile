import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';

/**
 * Device identifier and registration management
 */
export const storageKeys = {
  DEVICE_TOKEN: 'deviceToken',
  IS_ANONYMOUSLY_REGISTERED: 'isAnonymouslyRegistered',
  REGISTERED_TOKEN_TIMESTAMP: 'registeredTokenTimestamp',
  USER_ID: 'userId',
  DEVICE_ID: 'deviceId',
};

// In-memory mirror of AsyncStorage reads so repeat lookups in the same
// session (e.g. isAnonymouslyRegistered checked from multiple call sites)
// skip the native bridge round trip.
const memoryCache = new Map<string, string | null>();

export const storageService = {
  /**
   * Get a value from AsyncStorage
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      let value: string | null;
      if (memoryCache.has(key)) {
        value = memoryCache.get(key) ?? null;
      } else {
        value = await AsyncStorage.getItem(key);
        memoryCache.set(key, value);
      }
      if (!value) return null;

      try {
        return JSON.parse(value) as T;
      } catch {
        return value as unknown as T;
      }
    } catch (error) {
      console.error(`Error getting storage value for key ${key}:`, error);
      return null;
    }
  },

  /**
   * Get multiple values from AsyncStorage in a single bridge call
   */
  async getMultiple(keys: string[]): Promise<Record<string, string | null>> {
    const uncached = keys.filter(key => !memoryCache.has(key));
    if (uncached.length > 0) {
      const pairs = await AsyncStorage.multiGet(uncached);
      pairs.forEach(([key, value]) => memoryCache.set(key, value));
    }
    return Object.fromEntries(
      keys.map(key => [key, memoryCache.get(key) ?? null]),
    );
  },

  /**
   * Set a value in AsyncStorage
   */
  async set<T>(key: string, value: T): Promise<boolean> {
    try {
      const stringValue =
        typeof value === 'string' ? value : JSON.stringify(value);
      await AsyncStorage.setItem(key, stringValue);
      memoryCache.set(key, stringValue);
      return true;
    } catch (error) {
      console.error(`Error setting storage value for key ${key}:`, error);
      return false;
    }
  },

  /**
   * Set multiple values in AsyncStorage in a single bridge call
   */
  async setMultiple(entries: [string, string][]): Promise<boolean> {
    try {
      await AsyncStorage.multiSet(entries);
      entries.forEach(([key, value]) => memoryCache.set(key, value));
      return true;
    } catch (error) {
      console.error('Error setting multiple storage values:', error);
      return false;
    }
  },

  /**
   * Remove a value from AsyncStorage
   */
  async remove(key: string): Promise<boolean> {
    try {
      await AsyncStorage.removeItem(key);
      memoryCache.delete(key);
      return true;
    } catch (error) {
      console.error(`Error removing storage value for key ${key}:`, error);
      return false;
    }
  },

  /**
   * Clear all storage
   */
  async clear(): Promise<boolean> {
    try {
      await AsyncStorage.clear();
      memoryCache.clear();
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  },

  /**
   * Check if device is registered as anonymous user
   */
  async isAnonymouslyRegistered(): Promise<boolean> {
    const value = await this.get<string>(storageKeys.IS_ANONYMOUSLY_REGISTERED);
    return value === 'true';
  },

  /**
   * Mark device as registered
   */
  async markAsRegistered(): Promise<boolean> {
    return this.set(storageKeys.IS_ANONYMOUSLY_REGISTERED, 'true');
  },

  /**
   * Clear registration status
   */
  async clearRegistration(): Promise<boolean> {
    return this.remove(storageKeys.IS_ANONYMOUSLY_REGISTERED);
  },

  async getDeviceId(): Promise<string> {
    const deviceId = await DeviceInfo.getUniqueId();

    console.log('Device ID:', deviceId);

    return deviceId;
  },
};
