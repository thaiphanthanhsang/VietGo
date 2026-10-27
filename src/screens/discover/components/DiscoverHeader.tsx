import React from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton, Logo } from '../../../components';
import { spacing } from '../../../theme';

/** Đầu trang Khám phá: logo bên trái, nút thông báo bên phải. */
export function DiscoverHeader({
  onNotificationsPress,
}: {
  onNotificationsPress: () => void;
}) {
  return (
    <View style={styles.row}>
      <Logo />
      <IconButton
        icon="notifications-outline"
        label="Thông báo"
        onPress={onNotificationsPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
});
