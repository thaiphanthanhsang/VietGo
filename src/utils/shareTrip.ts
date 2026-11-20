import { Alert, Share } from 'react-native';
import { getProvinceById } from '../data/provinces';
import type { Trip } from '../types/trip';
import { formatDaysLabel } from './tripDates';

/** Mở bảng chia sẻ của hệ điều hành với một dòng giới thiệu lịch trình. */
export function shareTrip(trip: Trip) {
  const province = getProvinceById(trip.provinceId);
  return Share.share({
    message: `${trip.title} – lịch trình ${formatDaysLabel(
      trip.dayCount,
    )} ở ${province?.name ?? ''} trên VietGo`,
  }).catch(() => Alert.alert('Không mở được chia sẻ'));
}
