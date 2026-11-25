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
  unreadCount = 0,
}: {
  onNotificationsPress: () => void;
  /** Số thông báo chưa đọc; lớn hơn 0 thì hiện chấm đỏ trên chuông. */
  unreadCount?: number;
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
          label={
            unreadCount > 0 ? `Thông báo, ${unreadCount} chưa đọc` : 'Thông báo'
          }
          onPress={onNotificationsPress}
        />
        {unreadCount > 0 ? (
          <View pointerEvents="none" style={styles.badge}>
            <AppText bold size={10} color={colors.white}>
              {unreadCount > 9 ? '9+' : String(unreadCount)}
            </AppText>
          </View>
        ) : null}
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
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.coral,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bell: { position: 'absolute', top: spacing.md, right: spacing.gutter },
  text: {
    position: 'absolute',
    left: spacing.gutter,
    top: '38%',
    gap: 2,
  },
});
