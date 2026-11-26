import { useCallback, useEffect, useState } from 'react';
import { attractionsNear } from '../services/attractions/attractionsNear';
import { measure } from '../services/performance';
import type { TravelPlace } from '../types/place';
import type { Province } from '../types/province';
import { usePlacePhotos } from './usePlacePhotos';

type LoadState =
  | { status: 'loading' }
  | {
      status: 'ready';
      places: TravelPlace[];
      /** `true` khi mới có điểm từ OpenStreetMap; Wikidata (có ảnh đẹp, mô tả) còn đang tải để bổ sung. */
      isRefining: boolean;
    }
  | { status: 'error'; message: string };

/**
 * Điểm du lịch của một tỉnh, tải khi `province` đổi. `province = null` thì chưa tải gì (`status: 'idle'`).
 * Hiện danh sách OpenStreetMap ngay khi có (`isRefining: true`), rồi thay bằng bản đầy đủ khi Wikidata xong.
 * `reload` để thử lại khi lỗi.
 */
export function useProvinceAttractions(province: Province | null) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!province) return;
    let cancelled = false;
    let isFinished = false;
    setState({ status: 'loading' });

    const { quick, full, source } = attractionsNear(
      province.id,
      province.lat,
      province.lng,
      undefined,
      province.name,
    );
    // Đo từ lúc mở tới lúc có danh sách đầy đủ (trace cũ, để so sánh trước/sau).
    measure('province_attractions', async setAttribute => {
      const places = await full;
      // Gắn nguồn (firestore / firestore_stale / network) để so sánh trên Console.
      setAttribute('source', await source);
      return places;
    })
      .then(places => {
        isFinished = true;
        if (!cancelled)
          setState({ status: 'ready', places, isRefining: false });
      })
      .catch(error => {
        isFinished = true;
        if (cancelled) return;
        setState({
          status: 'error',
          message: `Không tải được điểm du lịch: ${(error as Error).message}`,
        });
      });
    // Đo riêng thời gian tới lúc người dùng thấy danh sách đầu tiên.
    measure('province_attractions_first_paint', () => quick)
      .then(places => {
        if (cancelled || isFinished || !places.length) return;
        setState({ status: 'ready', places, isRefining: true });
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [province, attempt]);

  const reload = useCallback(() => setAttempt(count => count + 1), []);

  // Điểm chưa có ảnh thật được tìm ảnh của chính địa điểm (Firestore trước, chưa có thì tìm mới và lưu lại).
  const listed = state.status === 'ready' ? state.places : NO_PLACES;
  const places = usePlacePhotos(listed);

  if (!province) return { status: 'idle' as const, reload };
  return state.status === 'ready'
    ? { ...state, places, reload }
    : { ...state, reload };
}

const NO_PLACES: TravelPlace[] = [];
