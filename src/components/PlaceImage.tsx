import React from 'react';
import { Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { colors, radius } from '../theme';
import { WIKIMEDIA_USER_AGENT, isWikimediaUrl } from '../constants/http';
import type { PlacePhoto } from '../types/place';

type PlaceImageProps = {
  photo?: PlacePhoto;
  style?: StyleProp<ViewStyle>;
  /** Hiện nhãn "Minh họa" trên ảnh minh hoạ để không bị hiểu là ảnh của chính địa điểm. */
  showIllustrativeBadge?: boolean;
  children?: React.ReactNode;
};

/** Ảnh địa điểm trên nền chờ màu aqua; children là lớp phủ (nhãn, nút...). */
export function PlaceImage({
  photo,
  style,
  showIllustrativeBadge = true,
  children,
}: PlaceImageProps) {
  const showBadge = showIllustrativeBadge && photo?.illustrative;

  return (
    <View style={[styles.base, style]}>
      {photo ? (
        <Image
          source={{
            uri: photo.uri,
            headers: isWikimediaUrl(photo.uri)
              ? { 'User-Agent': WIKIMEDIA_USER_AGENT }
              : undefined,
          }}
          resizeMode="cover"
          style={StyleSheet.absoluteFill}
        />
      ) : null}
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
