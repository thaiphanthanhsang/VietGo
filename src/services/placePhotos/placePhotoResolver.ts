// Tìm ảnh đại diện cho địa điểm chưa có ảnh thật bằng Google Maps (SerpApi). Thứ tự tiết kiệm lượt (gói miễn phí
// 250 lượt/tháng):
//   1. Bộ nhớ trong phiên (`known`, `inFlight`): cùng địa điểm không tìm hai lần trong một lần mở app.
//   2. Firestore (`placePhotos`) dùng chung cho mọi người dùng: đã có ảnh → dùng luôn, KHÔNG gọi SerpApi; đã tìm mà
//      không có ảnh (còn trong 30 ngày) → bỏ qua.
//   3. Địa điểm mới: xin một lượt trong ngân sách tháng dùng chung (`reserveSerpSearch`), tìm tên địa điểm quanh toạ
//      độ của nó trên Google Maps, chọn kết quả đúng tên và gần toạ độ, lấy ảnh đại diện của kết quả đó rồi ghi vào
//      Firestore cho người sau. Không có kết quả đúng thì ghi "không có ảnh".
// Không dùng AI: kết quả Google Maps đã gắn với đúng một địa điểm (tên, toạ độ) nên chỉ cần so tên và khoảng cách.
// Lỗi tạm thời (mất mạng, hết lượt...) KHÔNG được ghi vào Firestore: lần sau thử lại.
import { hasRealPhoto } from '../../data/noPhoto';
import type { PlacePhoto } from '../../types/place';
import {
  describeNearest,
  mapsPlaceToPhoto,
  pickMapsPlace,
} from '../../utils/serpMaps';
import { devLog } from './devLog';
import { placePhotoKey } from './placePhotoKey';
import {
  NONE_RETRY_AFTER_MS,
  readStoredPlacePhotos,
  reserveSerpSearch,
  writeStoredPlacePhoto,
} from './placePhotoStore';
import { canSearchWeb, searchMapsPlaces } from './serpApiClient';
import type { PhotoSubject } from './types';

/** Tối đa số địa điểm mới được tìm trong một lần mở app (mỗi cái tốn 1 lượt SerpApi). */
const MAX_SEARCHES_PER_SESSION = 12;
/** Số địa điểm tối đa xét trong một danh sách (những địa điểm đầu danh sách là những cái người dùng thấy trước). */
const MAX_SUBJECTS = 30;
/** Số địa điểm được tìm cùng lúc (toàn app): ảnh nào về trước hiện trước. */
const MAX_PARALLEL_SEARCHES = 3;

let searchesThisSession = 0;
/** Hết ngân sách tháng: không xin thêm lượt trong phiên này. */
let budgetExhausted = false;
/** Kết quả đã biết trong phiên: ảnh, hoặc `null` = không có / không tìm được (không thử lại trong phiên). */
const known = new Map<string, PlacePhoto | null>();
/** Chưa tìm (màn hình đã đóng, hết lượt phiên hoặc hết ngân sách tháng): không phải "không có ảnh", không được ghi nhớ. */
const SKIPPED = Symbol('skipped');
const inFlight = new Map<string, Promise<PlacePhoto | null | typeof SKIPPED>>();

// Hàng đợi `MAX_PARALLEL_SEARCHES` chỗ dùng chung cho mọi danh sách (tỉnh, gần bạn, chi tiết...), vào trước chạy trước.
let activeSearches = 0;
const waiting: (() => void)[] = [];
async function withSearchSlot<T>(task: () => Promise<T>) {
  if (activeSearches >= MAX_PARALLEL_SEARCHES) {
    await new Promise<void>(resolve => waiting.push(resolve));
  }
  activeSearches += 1;
  try {
    return await task();
  } finally {
    activeSearches -= 1;
    waiting.shift()?.();
  }
}

async function searchAndStore(
  subject: PhotoSubject,
): Promise<PlacePhoto | null> {
  const places = await searchMapsPlaces(subject.name, subject.lat, subject.lng);
  const picked = pickMapsPlace(places, {
    name: subject.name,
    lat: subject.lat,
    lng: subject.lng,
  });
  devLog(
    subject.name,
    '→',
    places.length,
    'kết quả Maps →',
    picked ? `chọn "${picked.title}"` : 'không có kết quả đúng tên và vị trí',
  );
  if (!picked && places.length) {
    // Cho biết kết quả gần nhất là gì (cách bao nhiêu mét, tên giống bao nhiêu) để chỉnh ngưỡng nếu cần.
    devLog(
      subject.name,
      '→ gần nhất:',
      JSON.stringify(describeNearest(places, subject)),
    );
  }
  const photo = picked ? mapsPlaceToPhoto(picked) : null;
  // Ghi cả "không có ảnh" để người sau khỏi tốn lượt.
  await writeStoredPlacePhoto(subject, photo);
  return photo;
}

/**
 * Tìm ảnh cho các địa điểm trong `subjects` chưa có ảnh thật. Gọi `onPhoto(key, photo)` mỗi khi có ảnh mới
 * (từ Firestore hoặc vừa tìm được). `isCancelled()` để dừng khi màn hình đóng.
 */
export async function resolvePlacePhotos(
  subjects: PhotoSubject[],
  onPhoto: (key: string, photo: PlacePhoto) => void,
  isCancelled: () => boolean,
  options: { readOnly?: boolean } = {},
) {
  const pending: { subject: PhotoSubject; key: string }[] = [];
  for (const subject of subjects.slice(0, MAX_SUBJECTS)) {
    const key = placePhotoKey(subject.id);
    if (!key || !subject.name || hasRealPhoto(subject.photo)) continue;
    const cached = known.get(key);
    if (cached) onPhoto(key, cached);
    else if (cached === undefined) pending.push({ subject, key });
  }
  if (!pending.length) return;
  devLog('chưa có ảnh:', pending.map(item => item.subject.name).join(' | '));

  // 1. Firestore trước: đã có ảnh của địa điểm thì dùng ngay, không tốn lượt SerpApi nào.
  const stored = await readStoredPlacePhotos(pending.map(item => item.key));
  const records = Array.from(stored.values());
  devLog(
    `${pending.length} địa điểm chưa có ảnh; bản ghi Firestore: ${
      records.filter(r => r.status === 'found').length
    } có ảnh, ${
      records.filter(r => r.status === 'none').length
    } "không có ảnh"`,
  );
  if (isCancelled()) return;
  const toSearch: typeof pending = [];
  for (const item of pending) {
    const record = stored.get(item.key);
    if (record?.status === 'found') {
      known.set(item.key, record.photo);
      onPhoto(item.key, record.photo);
    } else if (
      record?.status === 'none' &&
      Date.now() - record.checkedAtMs < NONE_RETRY_AFTER_MS
    ) {
      known.set(item.key, null);
    } else {
      toSearch.push(item);
    }
  }

  // `readOnly` (danh sách tìm kiếm...) hoặc chưa có khoá SerpApi: chỉ dùng ảnh đã có, không tìm mới.
  if (options.readOnly || !canSearchWeb()) return;

  // 2. Địa điểm mới: tìm song song (tối đa `MAX_PARALLEL_SEARCHES` cùng lúc), cái nào xong trước hiện trước.
  const searchOne = async ({
    subject,
    key,
  }: {
    subject: PhotoSubject;
    key: string;
  }) => {
    let task = inFlight.get(key);
    if (!task) {
      task = withSearchSlot(async () => {
        // Kiểm tra lại khi tới lượt: màn hình có thể đã đóng, hoặc đã hết lượt tìm của phiên / của tháng.
        if (
          isCancelled() ||
          budgetExhausted ||
          searchesThisSession >= MAX_SEARCHES_PER_SESSION
        )
          return SKIPPED;
        if (!(await reserveSerpSearch())) {
          budgetExhausted = true;
          return SKIPPED;
        }
        searchesThisSession += 1;
        return searchAndStore(subject);
      }).finally(() => inFlight.delete(key));
      inFlight.set(key, task);
    }
    try {
      const photo = await task;
      if (photo === SKIPPED) return;
      known.set(key, photo);
      if (photo && !isCancelled()) onPhoto(key, photo);
    } catch (error) {
      // Lỗi tạm thời (mạng, hết lượt...): không ghi Firestore và không ghi nhớ "không có ảnh", để lần mở sau thử lại.
      if (__DEV__)
        console.warn(
          '[placePhotos]',
          subject.name,
          (error as Error).message.slice(0, 140),
        );
    }
  };
  await Promise.all(toSearch.map(searchOne));
}
