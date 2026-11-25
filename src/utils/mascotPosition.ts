export type MascotPlacement = {
  edge: 'left' | 'right';
  /** Fraction of the usable vertical range; survives rotation and resizing. */
  y: number;
  mode: 'full' | 'compact' | 'hidden';
};
export type MascotBounds = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};
export const DEFAULT_MASCOT: MascotPlacement = {
  edge: 'right',
  y: 0.72,
  mode: 'full',
};
export const MASCOT_HOLD_MS = 280;
export const MASCOT_SLOP = 8;
const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export function parseMascotPlacement(value: unknown): MascotPlacement {
  const saved = value as Partial<MascotPlacement> | null;
  if (
    !saved ||
    !['left', 'right'].includes(saved.edge ?? '') ||
    !['full', 'compact', 'hidden'].includes(saved.mode ?? '') ||
    typeof saved.y !== 'number' ||
    !Number.isFinite(saved.y)
  )
    return { ...DEFAULT_MASCOT };
  return { edge: saved.edge!, y: clamp(saved.y, 0, 1), mode: saved.mode! };
}
export function mascotPoint(saved: MascotPlacement, bounds: MascotBounds) {
  return {
    x: saved.edge === 'left' ? bounds.left : bounds.right,
    y: bounds.top + saved.y * (bounds.bottom - bounds.top),
  };
}
export function clampMascot(
  point: { x: number; y: number },
  bounds: MascotBounds,
) {
  return {
    x: clamp(point.x, bounds.left, bounds.right),
    y: clamp(point.y, bounds.top, bounds.bottom),
  };
}
export function snapMascot(
  point: { x: number; y: number },
  bounds: MascotBounds,
  mode: MascotPlacement['mode'],
): MascotPlacement {
  const next = clampMascot(point, bounds);
  return {
    edge: next.x < (bounds.left + bounds.right) / 2 ? 'left' : 'right',
    y:
      bounds.bottom > bounds.top
        ? (next.y - bounds.top) / (bounds.bottom - bounds.top)
        : 0,
    mode,
  };
}
export function isMascotTap(
  elapsed: number,
  moved: boolean,
  cancelled: boolean,
) {
  return elapsed < MASCOT_HOLD_MS && !moved && !cancelled;
}

/** Forms, maps, chat and editing flows keep their action area unobstructed. */
export function canShowMascot(route: string) {
  return [
    'Discover',
    'TripList',
    'CommunityList',
    'Profile',
    'ProvinceDetail',
    'Help',
    'Notifications',
    'CommunityStats',
    'Settings',
  ].includes(route);
}
