import { Linking } from 'react-native';

/**
 * Mở app bản đồ của máy để chỉ đường tới (lat, lng). Không tự tính lộ trình hay thời gian trong app.
 */
export const openDirections = (lat: number, lng: number) =>
  Linking.openURL(
    `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  );
