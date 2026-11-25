import type { TravelPlace } from '../types/place';
import { removeAccents } from './text';
import { distanceInMeters } from './distance';

/** Classify trusted source metadata, never an AI-supplied activity label. */
export function aiPlaceRole(
  place: TravelPlace,
): 'experience' | 'food' | 'stay' | 'unknown' {
  const metadata = place as TravelPlace & {
    categories?: string[];
    group?: string;
  };
  const kind = removeAccents(place.kind).toLowerCase();
  if (
    /hotel|hostel|accommodation|khach san|nha nghi|resort|homestay/.test(
      kind,
    ) ||
    metadata.categories?.some(c => c.startsWith('accommodation'))
  )
    return 'stay';
  if (
    metadata.categories?.some(c => c.startsWith('catering')) ||
    metadata.group === 'food' ||
    /cafe|ca phe|nha hang|quan an|an uong|am thuc|do an|bar|pub|restaurant/.test(
      kind,
    )
  )
    return 'food';
  if (
    metadata.categories?.some(c =>
      /^(tourism|entertainment|leisure|natural|beach|commercial.shopping_mall|commercial.marketplace)/.test(
        c,
      ),
    ) ||
    /du lich|tham quan|check.in|vui choi|bao tang|cong vien|bai bien|thac|nui|ho nuoc|di tich|den|chua|dinh|lang|vuon|museum|park|temple|pagoda|attraction|beach|market|cho|trung tam thuong mai/.test(
      kind,
    )
  )
    return 'experience';
  return 'unknown';
}

/** Conservative planning estimate, not road routing or live traffic. */
export function aiTravelMinutes(from: TravelPlace, to: TravelPlace): number {
  return Math.max(
    15,
    Math.ceil(
      (distanceInMeters(from.lat, from.lng, to.lat, to.lng) / 1000 / 20) * 60,
    ) + 10,
  );
}
