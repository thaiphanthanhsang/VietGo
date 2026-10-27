export type Coordinates = { lat: number; lng: number };

export type LocationResult =
  | ({ status: 'ok' } & Coordinates)
  | { status: 'denied' | 'off' | 'error'; message: string };
