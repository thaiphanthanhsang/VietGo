import { useCallback, useEffect, useState } from 'react';
import { attractionsNear } from '../services/attractions/attractionsNear';
import { measure } from '../services/performance';
import type { TravelPlace } from '../types/place';
import type { Province } from '../types/province';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; places: TravelPlace[] }
  | { status: 'error'; message: string };

/**
 * Điểm du lịch của một tỉnh, tải khi `province` đổi. `province = null` thì chưa tải gì (`status: 'idle'`).
 * `reload` để thử lại khi lỗi.
 */
export function useProvinceAttractions(province: Province | null) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!province) return;
    let cancelled = false;
    setState({ status: 'loading' });
    measure('province_attractions', () =>
      attractionsNear(province.id, province.lat, province.lng),
    )
      .then(places => !cancelled && setState({ status: 'ready', places }))
      .catch(
        error =>
          !cancelled &&
          setState({
            status: 'error',
            message: `Không tải được điểm du lịch: ${(error as Error).message}`,
          }),
      );
    return () => {
      cancelled = true;
    };
  }, [province, attempt]);

  const reload = useCallback(() => setAttempt(count => count + 1), []);

  return province ? { ...state, reload } : { status: 'idle' as const, reload };
}
