import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Platform-aware storage utility.
 * Uses SecureStore on native (iOS/Android) and localStorage on web.
 */

const webStorage = {
    getItemAsync: async (key: string): Promise<string | null> => {
        if (typeof window !== 'undefined' && window.localStorage) {
            return localStorage.getItem(key);
        }
        return null;
    },
    setItemAsync: async (key: string, value: string): Promise<void> => {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem(key, value);
        }
    },
    deleteItemAsync: async (key: string): Promise<void> => {
        if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.removeItem(key);
        }
    },
};

const storage = Platform.OS === 'web' ? webStorage : SecureStore;

export default storage;
