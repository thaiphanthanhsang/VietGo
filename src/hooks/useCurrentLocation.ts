import { useCallback, useEffect, useState } from 'react';
import {
  getCurrentLocation,
  getLocationIfGranted,
} from '../services/locationService';
import type { Coordinates, LocationResult } from '../types/location';

/**
 * Vị trí hiện tại của người dùng. Lúc mở chỉ lấy nếu đã được cấp quyền từ trước (không tự bật hộp xin quyền);
 * gọi `requestLocation` để chủ động xin quyền. `message` là lý do khi không lấy được vị trí.
 */
export function useCurrentLocation() {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const apply = useCallback((result: LocationResult | null) => {
    if (!result) return;
    if (result.status === 'ok') {
      setCoordinates({ lat: result.lat, lng: result.lng });
      setMessage(null);
    } else {
      setMessage(result.message);
    }
  }, []);

  useEffect(() => {
    getLocationIfGranted().then(apply);
  }, [apply]);

  const requestLocation = useCallback(
    async () => apply(await getCurrentLocation()),
    [apply],
  );

  return { coordinates, message, requestLocation };
}
