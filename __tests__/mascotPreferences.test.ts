import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  readMascotPlacement,
  saveMascotPlacement,
} from '../src/services/mascotPreferences';
import { DEFAULT_MASCOT } from '../src/utils/mascotPosition';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));
beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

test('loads a previously persisted edge, relative height and display mode', async () => {
  const saved = { edge: 'left', y: 0.4, mode: 'compact' } as const;
  jest.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(saved));
  expect(await readMascotPlacement()).toEqual(saved);
});
test('corrupt local data does not break app startup', async () => {
  jest.mocked(AsyncStorage.getItem).mockResolvedValue('broken JSON');
  expect(await readMascotPlacement()).toEqual(DEFAULT_MASCOT);
});
test('serializes successive saves and recovers from a failed write', async () => {
  jest
    .mocked(AsyncStorage.setItem)
    .mockRejectedValueOnce(new Error('disk'))
    .mockResolvedValue(undefined);
  const first = saveMascotPlacement(DEFAULT_MASCOT);
  const last = saveMascotPlacement({ edge: 'left', y: 0.2, mode: 'hidden' });
  await Promise.all([first, last]);
  expect(AsyncStorage.setItem).toHaveBeenLastCalledWith(
    'vietgo.mascot.v1',
    JSON.stringify({ edge: 'left', y: 0.2, mode: 'hidden' }),
  );
});
