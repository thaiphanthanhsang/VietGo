import { PermissionsAndroid, Platform } from 'react-native';
import Geolocation, {
  GeolocationError,
} from '@react-native-community/geolocation';
import type { LocationResult } from '../types/location';

// Tự chọn nhà cung cấp vị trí: ưu tiên Google Play Services, không có thì dùng Android thuần.
Geolocation.setRNConfiguration({
  skipPermissionRequests: true,
  locationProvider: 'auto',
});

const NETWORK_TIMEOUT_MS = 6000;
const GPS_TIMEOUT_MS = 10000;
const CACHED_POSITION_MAX_AGE_MS = 60000;

// Mã lỗi của Geolocation (theo chuẩn W3C).
const ERROR_PERMISSION_DENIED = 1;
const ERROR_POSITION_UNAVAILABLE = 2;
const ERROR_TIMEOUT = 3;

const FINE_LOCATION = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;

/** Đã được cấp quyền vị trí chưa (không bật hộp xin quyền). */
async function hasLocationPermission() {
  if (Platform.OS !== 'android') return true;
  return PermissionsAndroid.check(FINE_LOCATION);
}

async function requestLocationPermission() {
  if (Platform.OS !== 'android') return true;
  const result = await PermissionsAndroid.request(FINE_LOCATION);
  return result === PermissionsAndroid.RESULTS.GRANTED;
}

type PositionAttempt =
  | { ok: true; lat: number; lng: number }
  | { ok: false; error: GeolocationError };

/** Một lần đọc vị trí; `useGps = false` dùng mạng/Wi-Fi (nhanh, đỡ pin), `true` dùng GPS. */
const attemptPosition = (useGps: boolean) =>
  new Promise<PositionAttempt>(resolve => {
    Geolocation.getCurrentPosition(
      position =>
        resolve({
          ok: true,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }),
      error => resolve({ ok: false, error }),
      {
        enableHighAccuracy: useGps,
        timeout: useGps ? GPS_TIMEOUT_MS : NETWORK_TIMEOUT_MS,
        maximumAge: CACHED_POSITION_MAX_AGE_MS,
      },
    );
  });

function toErrorResult(error: GeolocationError): LocationResult {
  switch (error.code) {
    case ERROR_PERMISSION_DENIED:
      return {
        status: 'denied',
        message: 'Bạn chưa cho phép VietGo dùng vị trí.',
      };
    case ERROR_POSITION_UNAVAILABLE:
      return { status: 'off', message: 'Dịch vụ định vị trên máy đang tắt.' };
    case ERROR_TIMEOUT:
      return {
        status: 'error',
        message: 'Không lấy được vị trí (hết thời gian chờ).',
      };
    default:
      return {
        status: 'error',
        message: `Không lấy được vị trí: ${error.message}`,
      };
  }
}

/**
 * Lấy vị trí hiện tại một lần. Thử bằng mạng trước; nếu không có kết quả (ví dụ giả lập chỉ có GPS,
 * hoặc đang ở nơi sóng mạng yếu) thì thử lại bằng GPS. Không theo dõi chạy nền.
 */
async function readPosition(): Promise<LocationResult> {
  let attempt = await attemptPosition(false);
  if (
    !attempt.ok &&
    (attempt.error.code === ERROR_TIMEOUT ||
      attempt.error.code === ERROR_POSITION_UNAVAILABLE)
  ) {
    attempt = await attemptPosition(true);
  }
  if (attempt.ok) return { status: 'ok', lat: attempt.lat, lng: attempt.lng };
  return toErrorResult(attempt.error);
}

/** Xin quyền (chỉ khi đang dùng app) rồi lấy vị trí hiện tại. */
export async function getCurrentLocation(): Promise<LocationResult> {
  if (!(await requestLocationPermission())) {
    return {
      status: 'denied',
      message: 'Bạn chưa cho phép VietGo dùng vị trí.',
    };
  }
  return readPosition();
}

/** Lấy vị trí nếu đã được cấp quyền từ trước; chưa có quyền thì trả `null`. */
export async function getLocationIfGranted(): Promise<LocationResult | null> {
  if (!(await hasLocationPermission())) return null;
  return readPosition();
}
