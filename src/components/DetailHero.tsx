import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from './IconButton';
import { PlaceImage } from './PlaceImage';
import { spacing } from '../theme';
import type { PlacePhoto } from '../types/place';
import type { PlaceholderInput } from '../utils/placePlaceholder';

type DetailHeroProps = {
  photo?: PlacePhoto;
  /** Loại địa điểm, để khung thay thế (khi chưa có ảnh thật) có biểu tượng và màu đúng loại. */
  placeholder?: PlaceholderInput;
  onBack: () => void;
  height?: number;
};

/** Ảnh lớn ở đầu màn chi tiết, tràn lên sát mép trên, có nút Quay lại nằm dưới thanh trạng thái. */
export function DetailHero({
  photo,
  placeholder,
  onBack,
  height = 240,
}: DetailHeroProps) {
  const insets = useSafeAreaInsets();
  return (
    <PlaceImage
      photo={photo}
      placeholder={placeholder}
      style={{ height: height + insets.top }}
    >
      <View style={[styles.backButton, { top: insets.top + spacing.sm }]}>
        <IconButton icon="chevron-back" label="Quay lại" onPress={onBack} />
      </View>
    </PlaceImage>
  );
}

const styles = StyleSheet.create({
  backButton: { position: 'absolute', left: spacing.gutter },
});
