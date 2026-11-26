// Ảnh đại diện của từng địa điểm, lưu dùng chung trên Firestore để mỗi địa điểm chỉ tốn MỘT lượt SerpApi cho mọi người:
//   placePhotos/{key}        { v: 2, name, status: 'found' | 'none', uri?, thumb?, page?, credit?, checkedAt, checkedBy }
//   serpApiUsage/{YYYYMM}    { count }   bộ đếm số lượt SerpApi đã dùng trong tháng (dùng chung, chặn khi gần hết lượt)
// `v: 2` là phiên bản dữ liệu của cách tìm bằng Google Maps. Tài liệu cũ (không có `v`, từ các cách tìm trước đây) bị
// bỏ qua và được ghi đè khi tìm lại.
import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  getFirestore,
  increment,
  query,
  serverTimestamp,
  setDoc,
  where,
} from '@react-native-firebase/firestore';
import type { PlacePhoto } from '../../types/place';
import { usageMonthKey } from '../../utils/serpMaps';
import { devLog } from './devLog';
import { placePhotoKey } from './placePhotoKey';
import type { PhotoSubject, StoredPlacePhoto } from './types';

const PHOTOS = 'placePhotos';
const USAGE = 'serpApiUsage';
const DATA_VERSION = 2;
const IN_QUERY_LIMIT = 30; // Firestore chỉ cho tối đa 30 giá trị trong một truy vấn `in`
/** Địa điểm đã tìm mà không có ảnh phù hợp thì chưa tìm lại trước hạn này (quy tắc Firestore cũng chặn sớm hơn). */
export const NONE_RETRY_AFTER_MS = 30 * 24 * 60 * 60 * 1000;
/**
 * Giữ lại một ít so với gói 250 lượt/tháng của SerpApi (kỳ tính của họ theo ngày đăng ký, không theo tháng dương lịch,
 * nên chừa dư; quy tắc Firestore chặn cứng ở 250).
 */
export const SERPAPI_MONTHLY_LIMIT = 200;

/** Đọc kết quả đã lưu của nhiều địa điểm (chia nhóm 30). Lỗi (mất mạng...) trả về bảng rỗng: chỉ là bộ nhớ đệm. */
export async function readStoredPlacePhotos(keys: string[]) {
  const stored = new Map<string, StoredPlacePhoto>();
  try {
    for (let i = 0; i < keys.length; i += IN_QUERY_LIMIT) {
      const chunk = keys.slice(i, i + IN_QUERY_LIMIT);
      const snapshot = await getDocs(
        query(
          collection(getFirestore(), PHOTOS),
          where(documentId(), 'in', chunk),
        ),
      );
      snapshot.forEach(document => {
        const data = document.data() as {
          v?: number;
          status?: string;
          uri?: string;
          thumb?: string;
          page?: string;
          credit?: string;
          checkedAt?: { toMillis: () => number } | null;
        };
        // Tài liệu của cách tìm cũ (không có `v` = 2): coi như chưa có, để tìm lại bằng Google Maps.
        if (data.v !== DATA_VERSION) return;
        if (data.status === 'found' && data.uri?.startsWith('https://')) {
          stored.set(document.id, {
            status: 'found',
            photo: {
              uri: data.uri,
              fallbackUri: data.thumb,
              page: data.page,
              credit: data.credit,
              illustrative: false,
            },
          });
        } else if (data.status === 'none') {
          stored.set(document.id, {
            status: 'none',
            checkedAtMs: data.checkedAt?.toMillis?.() ?? 0,
          });
        }
      });
    }
  } catch (error) {
    // không đọc được thì coi như chưa có
    devLog('không đọc được Firestore:', (error as Error).message);
  }
  return stored;
}

/**
 * Ghi kết quả tìm ảnh (`photo` = ảnh của địa điểm Google Maps đã chọn, hoặc `null` = không có ảnh phù hợp).
 * Quy tắc Firestore cho tạo mới, ghi đè tài liệu cũ (không có `v`), hoặc làm mới bản "không có ảnh" đã quá hạn; người
 * đến sau mà bị từ chối (đã có người ghi trước) là bình thường nên bỏ qua lỗi.
 */
export async function writeStoredPlacePhoto(
  subject: PhotoSubject,
  photo: PlacePhoto | null,
) {
  const key = placePhotoKey(subject.id);
  if (!key) return;
  try {
    await setDoc(doc(getFirestore(), PHOTOS, key), {
      v: DATA_VERSION,
      name: subject.name.slice(0, 200),
      status: photo ? 'found' : 'none',
      // Firestore không nhận `undefined`: chỉ thêm trường có giá trị.
      ...(photo && {
        uri: photo.uri,
        ...(photo.fallbackUri && { thumb: photo.fallbackUri }),
        ...(photo.page && { page: photo.page }),
        ...(photo.credit && { credit: photo.credit.slice(0, 200) }),
      }),
      checkedAt: serverTimestamp(),
      checkedBy: 'serpapi',
    });
  } catch (error) {
    devLog('không ghi được Firestore:', (error as Error).message);
  }
}

/**
 * Xin một lượt tìm trong ngân sách SerpApi dùng chung của cả ứng dụng (đếm trên Firestore). Trả `false` khi đã
 * gần hết lượt trong tháng, hoặc không kiểm tra được (lỗi mạng...): khi không chắc thì không tiêu lượt.
 */
export async function reserveSerpSearch() {
  try {
    const reference = doc(getFirestore(), USAGE, usageMonthKey(new Date()));
    const snapshot = await getDoc(reference);
    const used = snapshot.exists() ? Number(snapshot.data()?.count ?? 0) : 0;
    if (used >= SERPAPI_MONTHLY_LIMIT) {
      devLog(
        `đã dùng ${used}/${SERPAPI_MONTHLY_LIMIT} lượt SerpApi tháng này, dừng tìm ảnh mới`,
      );
      return false;
    }
    await setDoc(reference, { count: increment(1) }, { merge: true });
    return true;
  } catch (error) {
    devLog('không kiểm tra được bộ đếm lượt:', (error as Error).message);
    return false;
  }
}
