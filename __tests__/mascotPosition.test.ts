import {
  canShowMascot,
  clampMascot,
  DEFAULT_MASCOT,
  isMascotTap,
  mascotPoint,
  parseMascotPlacement,
  snapMascot,
} from '../src/utils/mascotPosition';

const bounds = { left: 8, right: 300, top: 100, bottom: 600 };
test('clamps dragging and snaps to the nearest edge', () => {
  expect(clampMascot({ x: -900, y: 900 }, bounds)).toEqual({ x: 8, y: 600 });
  expect(snapMascot({ x: 100, y: 350 }, bounds, 'full')).toEqual({
    edge: 'left',
    y: 0.5,
    mode: 'full',
  });
  expect(snapMascot({ x: 200, y: -40 }, bounds, 'compact')).toEqual({
    edge: 'right',
    y: 0,
    mode: 'compact',
  });
});
test('normalized position survives different screen geometry', () => {
  const saved = snapMascot({ x: 300, y: 350 }, bounds, 'compact');
  expect(
    mascotPoint(saved, { left: 20, right: 600, top: 80, bottom: 280 }),
  ).toEqual({ x: 600, y: 180 });
});
test('small usable range does not produce NaN', () => {
  expect(
    snapMascot({ x: 20, y: 400 }, { ...bounds, bottom: 100 }, 'full').y,
  ).toBe(0);
});
test.each([
  null,
  {},
  { edge: 'right', y: NaN, mode: 'full' },
  { edge: 'left', y: 0.5, mode: 'bad' },
])('invalid storage uses defaults: %p', value => {
  expect(parseMascotPlacement(value)).toEqual(DEFAULT_MASCOT);
});
test('saved hidden/compact state is preserved with bounded coordinates', () => {
  expect(parseMascotPlacement({ edge: 'left', y: 2, mode: 'hidden' })).toEqual({
    edge: 'left',
    y: 1,
    mode: 'hidden',
  });
});
test('drag, long hold and cancellation cannot become chat taps', () => {
  expect(isMascotTap(100, false, false)).toBe(true);
  expect(isMascotTap(100, true, false)).toBe(false);
  expect(isMascotTap(400, false, false)).toBe(false);
  expect(isMascotTap(100, false, true)).toBe(false);
});
test('chat, maps and critical editing routes suppress the overlay', () => {
  for (const route of [
    'AIAssistant',
    'AITripPlanner',
    'Itinerary',
    'TripEditor',
    'TripPublish',
    'Map',
    'NearbyMap',
    'EditProfile',
  ])
    expect(canShowMascot(route)).toBe(false);
  expect(canShowMascot('Discover')).toBe(true);
  expect(canShowMascot('Profile')).toBe(true);
});
