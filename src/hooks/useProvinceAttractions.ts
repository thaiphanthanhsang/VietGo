import { useCallback, useEffect, useState } from 'react';
import { attractionsNear } from '../services/attractions/attractionsNear';
import type { TravelPlace } from '../types/place';
import type { Province } from '../types/province';

type State =
  | { status: 'loading' }
  | { status: 'ready'; places: TravelPlace[] }
  | { status: 'error'; message: string };

/** Điểm du lịch của một tỉnh, tải khi mở màn hình; `reload` để thử lại khi lỗi. */
export function useProvinceAttractions(province: Province) {
  const [state, setState] = useState<State>({ status: 'loading' });

  const load = useCallback(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    attractionsNear(province.id, province.lat, province.lng)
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
  }, [province.id, province.lat, province.lng]);

  useEffect(load, [load]);

  return { ...state, reload: load };
}
