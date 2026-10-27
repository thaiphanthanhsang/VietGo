import { useCallback, useEffect, useRef, useState } from 'react';
import { SAMPLE_LOCATION } from '../constants/locations';
import {
  getCurrentLocation,
  getLocationIfGranted,
} from '../services/locationService';
import { placesAround } from '../services/nearby';
import { attachWikidataPhotos } from '../services/nearby/wikidataPhotos';
import type { Coordinates, LocationResult } from '../types/location';
import type { NearbyPlace } from '../types/place';

const NEARBY_RADIUS_M = 1500;

type NearbyState = {
  /**
   * checking: đang kiểm tra quyền · needPermission: chưa cấp quyền vị trí ·
   * loading: đang lấy vị trí hoặc tải địa điểm · ready: có dữ liệu · error: lỗi (xem `message`).
   */
  status: 'checking' | 'needPermission' | 'loading' | 'ready' | 'error';
  places: NearbyPlace[];
  message?: string;
  /** `true` khi đang dùng vị trí mẫu thay cho vị trí thật của người dùng. */
  isSampleLocation: boolean;
};

const INITIAL_STATE: NearbyState = {
  status: 'checking',
  places: [],
  isSampleLocation: false,
};

/**
 * Địa điểm gần vị trí hiện tại của người dùng. Lúc mở app chỉ dùng vị trí nếu đã được cấp quyền từ trước,
 * không tự bật hộp xin quyền; người dùng chủ động bấm `enableLocation` để xin quyền.
 */
export function useNearbyPlaces() {
  const [state, setState] = useState<NearbyState>(INITIAL_STATE);
  // Đánh số mỗi lần tải để bỏ qua kết quả ảnh của lần tải cũ.
  const requestId = useRef(0);
  const lastPosition = useRef<{
    coordinates: Coordinates;
    isSample: boolean;
  } | null>(null);

  const loadPlaces = useCallback(
    async (coordinates: Coordinates, isSample = false) => {
      lastPosition.current = { coordinates, isSample };
      const currentRequest = ++requestId.current;
      setState({ status: 'loading', places: [], isSampleLocation: isSample });
      try {
        const places = await placesAround(
          coordinates.lat,
          coordinates.lng,
          NEARBY_RADIUS_M,
        );
        setState({ status: 'ready', places, isSampleLocation: isSample });
        // Danh sách đã hiện bằng ảnh minh hoạ; ảnh thật (Wikidata) tải sau rồi cập nhật.
        attachWikidataPhotos(places).then(changed => {
          if (changed && requestId.current === currentRequest) {
            setState(previous => ({ ...previous, places: [...places] }));
          }
        });
      } catch (error) {
        console.warn('[VietGo] Tải địa điểm lỗi:', (error as Error).message);
        setState({
          status: 'error',
          places: [],
          isSampleLocation: isSample,
          message: `Không tải được địa điểm: ${(error as Error).message}`,
        });
      }
    },
    [],
  );

  const handleLocation = useCallback(
    (result: LocationResult) => {
      if (result.status === 'ok') return loadPlaces(result);
      setState({
        status: result.status === 'denied' ? 'needPermission' : 'error',
        places: [],
        message: result.message,
        isSampleLocation: false,
      });
    },
    [loadPlaces],
  );

  useEffect(() => {
    getLocationIfGranted().then(result => {
      if (result) handleLocation(result);
      else setState({ ...INITIAL_STATE, status: 'needPermission' });
    });
  }, [handleLocation]);

  /** Xin quyền vị trí (nếu cần) rồi tải địa điểm. */
  const enableLocation = useCallback(async () => {
    setState({ ...INITIAL_STATE, status: 'loading' });
    handleLocation(await getCurrentLocation());
  }, [handleLocation]);

  /** Xem thử với vị trí mẫu (Quận 1, TP.HCM) khi không có vị trí thật. */
  const useSampleLocation = useCallback(
    () => loadPlaces(SAMPLE_LOCATION, true),
    [loadPlaces],
  );

  /** Thử lại: đã có vị trí thì chỉ tải lại địa điểm, chưa có thì lấy vị trí lại. */
  const retry = useCallback(() => {
    const last = lastPosition.current;
    if (last) loadPlaces(last.coordinates, last.isSample);
    else enableLocation();
  }, [loadPlaces, enableLocation]);

  return { ...state, enableLocation, useSampleLocation, retry };
}
