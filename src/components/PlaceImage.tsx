import React, { useState } from 'react';
import { Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { WIKIMEDIA_USER_AGENT, isWikimediaUrl } from '../constants/http';
import { illustrationForKind } from '../data/illustrations';
import type { PlacePhoto } from '../types/place';
import {
  placeholderFor,
  type PlaceholderInput,
} from '../utils/placePlaceholder';
import { colors, radius } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

type PlaceImageProps = {
  photo?: PlacePhoto;
  style?: StyleProp<ViewStyle>;
  /**
   * Thông tin địa điểm (loại, nhóm, mã) khi chưa có ảnh thật: dùng để chọn ảnh minh hoạ theo loại (có nhãn "Minh họa")
   * và khung màu dự phòng. Không truyền thì ảnh thiếu chỉ hiện khung màu.
   */
  placeholder?: PlaceholderInput;
  children?: React.ReactNode;
};

const MIN_ICON = 20;
const MAX_ICON = 56;

/**
 * Ảnh địa điểm trên nền chờ màu aqua; children là lớp phủ (nhãn, nút...). Thứ tự: ảnh thật → ảnh minh hoạ theo loại
 * (nhãn "Minh họa") → khung màu kèm biểu tượng. Mỗi ảnh lỗi (trang nguồn chặn, link hết hạn) thì thử ảnh dự phòng rồi
 * chuyển sang bước kế tiếp.
 */
export function PlaceImage({
  photo,
  style,
  placeholder,
  children,
}: PlaceImageProps) {
  // Không dùng `hasRealPhoto` (hàm kiểm tra kiểu) ở đây: nó khiến TypeScript coi `photo` là rỗng ở nhánh còn lại.
  const real: boolean = !!photo && !!photo.uri && !photo.illustrative;
  // Ảnh minh hoạ cũ đã lưu trong dữ liệu (có đường dẫn nhưng `illustrative: true`) vẫn được hiển thị như trước.
  const legacy = !real && !!photo?.uri;
  const illustration =
    !real && !legacy && placeholder
      ? illustrationForKind(placeholder)
      : undefined;
  const shown = real || legacy ? photo : illustration;

  // Đổi ảnh thì đặt lại trạng thái lỗi (theo đường dẫn).
  const [failed, setFailed] = useState<{ uri: string; level: number }>({
    uri: '',
    level: 0,
  });
  const [iconSize, setIconSize] = useState(28);
  const level = shown && failed.uri === shown.uri ? failed.level : 0;
  const uri = shown ? (level === 0 ? shown.uri : shown.fallbackUri) : undefined;
  // Nhãn "Minh họa" chỉ hiện trên ảnh minh hoạ ở chỗ hiển thị địa điểm (có `placeholder`), như bản cũ.
  const showBadge = !!uri && !real && !!placeholder;
  const empty = placeholderFor(placeholder);

  return (
    <View
      style={[styles.base, style]}
      onLayout={event => {
        const { width, height } = event.nativeEvent.layout;
        setIconSize(
          Math.round(
            Math.min(
              MAX_ICON,
              Math.max(MIN_ICON, Math.min(width, height) * 0.4),
            ),
          ),
        );
      }}
    >
      {uri ? (
        <Image
          source={{
            uri,
            headers: isWikimediaUrl(uri)
              ? { 'User-Agent': WIKIMEDIA_USER_AGENT }
              : undefined,
          }}
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
          onError={() => setFailed({ uri: shown!.uri, level: level + 1 })}
        />
      ) : (
        <View
          pointerEvents="none"
          style={[styles.empty, { backgroundColor: `${empty.color}1F` }]}
        >
          <Icon name={empty.icon} size={iconSize} color={empty.color} />
        </View>
      )}
      {children}
      {showBadge ? (
        <View pointerEvents="none" style={styles.badge}>
          <AppText size={9} color={colors.white}>
            Minh họa
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.aqua, overflow: 'hidden' },
  empty: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    backgroundColor: 'rgba(22,46,58,0.65)',
    borderRadius: radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
});
