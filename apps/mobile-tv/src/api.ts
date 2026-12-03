import AsyncStorage from '@react-native-async-storage/async-storage';
import { CineFlowClient } from '@cineflow/api-client';
import { Platform } from 'react-native';

// Android Emulator/TV dùng 10.0.2.2 để trỏ về localhost máy Mac; thiết bị thật dùng IP LAN
const DEFAULT_HOST = Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || DEFAULT_HOST;

export const mobileApi = new CineFlowClient({
  baseUrl: API_BASE_URL,
  getToken: () => AsyncStorage.getItem('cineflow_token'),
});
