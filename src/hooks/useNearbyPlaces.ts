import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getCurrentLocation,
  getLocationIfGranted,
} from '../services/locationService';
import { placesAround } from '../services/nearby';
import { attachWikidataPhotos } from '../services/nearby/wikidataPhotos';
import type { Coordinates, LocationResult } from '../types/location';
import type { NearbyPlace } from '../types/place';
import { usePlacePhotos } from './usePlacePhotos';

const NEARBY_RADIUS_M = 1500;

type NearbyState = {
  /**
   * checking: đang kiểm tra quyền · needPermission: chưa cấp quyền vị trí ·
   * loading: đang lấy vị trí hoặc tải địa điểm · ready: có dữ liệu · error: lỗi (xem `message`).
   */
  status: 'checking' | 'needPermission' | 'loading' | 'ready' | 'error';
  places: NearbyPlace[];
  /** Vị trí thật của người dùng khi `status = 'ready'`. */
  coordinates?: Coordinates;
  message?: string;
};

const INITIAL_STATE: NearbyState = { status: 'checking', places: [] };

/**
 * Địa điểm gần vị trí thật của người dùng. Lúc mở app chỉ dùng vị trí nếu đã được cấp quyền từ trước,
 * không tự bật hộp xin quyền; người dùng chủ động bấm `enableLocation` để xin quyền.
 */
export function useNearbyPlaces() {
  const [state, setState] = useState<NearbyState>(INITIAL_STATE);
  // Đánh số mỗi lần tải để bỏ qua kết quả ảnh của lần tải cũ.
  const requestId = useRef(0);
  const lastPosition = useRef<Coordinates | null>(null);

  const loadPlaces = useCallback(async (coordinates: Coordinates) => {
    lastPosition.current = coordinates;
    const currentRequest = ++requestId.current;
    setState({ status: 'loading', places: [] });
    try {
      const places = await placesAround(
        coordinates.lat,
        coordinates.lng,
        NEARBY_RADIUS_M,
      );
      setState({ status: 'ready', places, coordinates });
      // Danh sách hiện trước với khung ảnh trống; ảnh thật (Wikidata) tải sau rồi cập nhật.
      attachWikidataPhotos(places).then(changed => {
        if (changed && requestId.current === currentRequest) {
          setState(previous => ({ ...previous, places: [...places] }));
        }
      });
    } catch (error) {
      setState({
        status: 'error',
        places: [],
        message: `Không tải được địa điểm: ${(error as Error).message}`,
      });
    }
  }, []);

  const handleLocation = useCallback(
    (result: LocationResult) => {
      if (result.status === 'ok') return loadPlaces(result);
      setState({
        status: result.status === 'denied' ? 'needPermission' : 'error',
        places: [],
        message: result.message,
      });
    },
    [loadPlaces],
  );

  useEffect(() => {
    getLocationIfGranted().then(result => {
      if (result) handleLocation(result);
      else setState({ status: 'needPermission', places: [] });
    });
  }, [handleLocation]);

  /** Xin quyền vị trí (nếu cần) rồi lấy vị trí thật và tải địa điểm. */
  const enableLocation = useCallback(async () => {
    setState({ status: 'loading', places: [] });
    handleLocation(await getCurrentLocation());
  }, [handleLocation]);

  /** Thử lại: đã có vị trí thì chỉ tải lại địa điểm, chưa có thì lấy vị trí lại. */
  const retry = useCallback(() => {
    if (lastPosition.current) loadPlaces(lastPosition.current);
    else enableLocation();
  }, [loadPlaces, enableLocation]);

  // Địa điểm chưa có ảnh thật được tìm ảnh của chính địa điểm (Firestore trước, chưa có thì tìm mới).
  const places = usePlacePhotos(state.places);

  return { ...state, places, enableLocation, retry };
}
