import { launchImageLibrary } from 'react-native-image-picker';

/** Cạnh dài nhất của ảnh đại diện sau khi thu nhỏ (px). */
const AVATAR_MAX_SIZE = 256;
const AVATAR_QUALITY = 0.7;
/** Giới hạn độ dài chuỗi ảnh để tài liệu Firestore luôn nhỏ (tài liệu tối đa 1 MB). */
const MAX_DATA_URI_LENGTH = 250000;

export type PickAvatarResult =
  | { status: 'picked'; dataUri: string }
  | { status: 'cancelled' }
  | { status: 'error'; message: string };

/**
 * Mở thư viện ảnh của máy để chọn một ảnh làm ảnh đại diện. Ảnh được thu nhỏ còn tối đa 256 px
 * và trả về dạng data URI (chuỗi) để lưu thẳng vào Firestore.
 */
export async function pickAvatarImage(): Promise<PickAvatarResult> {
  const result = await launchImageLibrary({
    mediaType: 'photo',
    selectionLimit: 1,
    maxWidth: AVATAR_MAX_SIZE,
    maxHeight: AVATAR_MAX_SIZE,
    quality: AVATAR_QUALITY,
    includeBase64: true,
  });

  if (result.didCancel) return { status: 'cancelled' };
  if (result.errorCode) {
    return {
      status: 'error',
      message: result.errorMessage ?? 'Không mở được thư viện ảnh.',
    };
  }
  const asset = result.assets?.[0];
  if (!asset?.base64) {
    return { status: 'error', message: 'Không đọc được ảnh đã chọn.' };
  }
  const dataUri = `data:${asset.type ?? 'image/jpeg'};base64,${asset.base64}`;
  if (dataUri.length > MAX_DATA_URI_LENGTH) {
    return {
      status: 'error',
      message: 'Ảnh quá lớn, hãy chọn ảnh khác.',
    };
  }
  return { status: 'picked', dataUri };
}
