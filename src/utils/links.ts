import { Linking } from 'react-native';
import { feedback } from '../feedback/feedback';

/** Mở một liên kết bằng app của máy (trình duyệt, bản đồ...); không mở được thì báo cho người dùng. */
export async function openUrl(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    feedback.error('Không mở được liên kết', url);
  }
}

/** Mở app bản đồ của máy để chỉ đường tới (lat, lng). App không tự tính lộ trình hay thời gian. */
export const openDirections = (lat: number, lng: number) =>
  openUrl(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);

export const wikidataUrl = (wikidataId: string) =>
  `https://www.wikidata.org/wiki/${wikidataId}`;
