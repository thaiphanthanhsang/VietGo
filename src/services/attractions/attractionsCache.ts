// Bộ nhớ đệm dùng chung cho điểm du lịch của tỉnh, lưu trên Firestore:
//   provinceAttractions/{provinceId}   { places: TravelPlace[], updatedAt }
// Điểm du lịch của một tỉnh gần như không đổi nên chỉ người đầu tiên mở tỉnh phải gọi Wikidata và
// Geoapify (chậm); những người sau đọc thẳng từ đây (vài trăm mili giây).
import {
  doc,
  getDoc,
  getFirestore,
  serverTimestamp,
  setDoc,
} from '@react-native-firebase/firestore';
import type { TravelPlace } from '../../types/place';

const COLLECTION = 'provinceAttractions';
/** Bản lưu còn dưới hạn này thì dùng thẳng, không gọi lại API. */
// 30 ngày: điểm du lịch của một tỉnh gần như không đổi, và mỗi lần làm mới tốn lượt SerpApi (Google Maps, gói miễn phí
// chỉ 250 lượt/tháng).
export const ATTRACTIONS_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export type CachedAttractions = {
  places: TravelPlace[];
  /** `true` khi còn trong hạn dùng. Bản hết hạn vẫn trả về để dùng tạm nếu gọi API lỗi. */
  isFresh: boolean;
};

const ref = (provinceId: string) => doc(getFirestore(), COLLECTION, provinceId);

/**
 * Đọc bản lưu của một tỉnh. Trả `null` khi chưa có hoặc đọc lỗi (mất mạng, chưa đăng nhập...):
 * bộ nhớ đệm chỉ để tăng tốc nên lỗi ở đây không được làm hỏng việc tải dữ liệu.
 */
export async function readCachedAttractions(
  provinceId: string,
): Promise<CachedAttractions | null> {
  try {
    const snapshot = await getDoc(ref(provinceId));
    if (!snapshot.exists()) return null;
    const data = snapshot.data() as {
      places?: TravelPlace[];
      updatedAt?: { toMillis: () => number } | null;
    };
    if (!Array.isArray(data.places) || !data.places.length) return null;
    const updatedMs = data.updatedAt?.toMillis?.() ?? 0;
    return {
      places: data.places,
      isFresh: Date.now() - updatedMs < ATTRACTIONS_TTL_MS,
    };
  } catch {
    return null;
  }
}

/** Ghi bản lưu cho một tỉnh. Lỗi (ví dụ chưa có quyền ghi) chỉ bỏ qua, không báo người dùng. */
export async function writeCachedAttractions(
  provinceId: string,
  places: TravelPlace[],
) {
  if (!places.length) return;
  try {
    await setDoc(ref(provinceId), {
      // Firestore không nhận `undefined`: loại các trường trống bằng một vòng JSON.
      places: JSON.parse(JSON.stringify(places)),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Không ghi được thì lần sau gọi API lại, không ảnh hưởng người dùng hiện tại.
  }
}
