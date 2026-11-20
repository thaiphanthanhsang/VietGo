import React from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText, IconButton } from '../../../components';
import { colors, fontSize, spacing } from '../../../theme';

const BANNER = require('../../../assets/images/hanoi-banner.jpg');

/** Ảnh gốc rộng gấp 3 lần cao; khung cắt thấp hơn để chừa chỗ cho chữ. */
const IMAGE_RATIO = 3;
const FRAME_RATIO = 2.4;

/** Phần SearchBar đè lên mép dưới banner bao nhiêu (dp). */
export const BANNER_OVERLAP = 24;

/**
 * Đầu trang Khám phá: ảnh Hồ Gươm (đã có logo VietGo), tiêu đề, phụ đề
 * và nút thông báo nằm đè lên ảnh.
 */
export function DiscoverHeader({
  onNotificationsPress,
}: {
  onNotificationsPress: () => void;
}) {
  const { width } = useWindowDimensions();
  const frameHeight = width / FRAME_RATIO;

  return (
    <View style={{ width, height: frameHeight }}>
      {/* Căn trái để giữ logo; phần thừa bên phải bị cắt. */}
      <Image
        source={BANNER}
        accessibilityLabel="VietGo, Hồ Gươm"
        style={[
          styles.image,
          { height: frameHeight, width: frameHeight * IMAGE_RATIO },
        ]}
        resizeMode="cover"
      />

      <View style={styles.bell}>
        <IconButton
          icon="notifications-outline"
          label="Thông báo"
          onPress={onNotificationsPress}
        />
      </View>

      <View style={styles.text}>
        <AppText bold size={fontSize.heading1} color={colors.navy}>
          Khám phá Việt Nam
        </AppText>
        <AppText size={fontSize.small} color={colors.navy}>
          Địa điểm đẹp • Ăn ngon • Trải nghiệm thú vị
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { position: 'absolute', left: 0, top: 0 },
  bell: { position: 'absolute', top: spacing.md, right: spacing.gutter },
  text: {
    position: 'absolute',
    left: spacing.gutter,
    top: '38%',
    gap: 2,
  },
});
