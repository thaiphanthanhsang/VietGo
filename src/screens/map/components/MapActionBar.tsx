import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Icon, IconName } from '../../../components';
import { cardShadow, colors, fontSize, radius, spacing } from '../../../theme';

type MapActionBarProps = {
  onCommunityPress: () => void;
  onRandomPress: () => void;
  onSearchPress: () => void;
};

/** Hàng nút dưới bản đồ: Lịch trình, Ngẫu nhiên, Tìm tỉnh. */
export function MapActionBar({
  onCommunityPress,
  onRandomPress,
  onSearchPress,
}: MapActionBarProps) {
  return (
    <View style={styles.bar}>
      <PlainAction
        icon="calendar-outline"
        label="Lịch trình"
        onPress={onCommunityPress}
      />
      <PlainAction icon="shuffle" label="Ngẫu nhiên" onPress={onRandomPress} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tìm tỉnh thành"
        onPress={onSearchPress}
        style={[styles.action, styles.primaryAction]}
      >
        <Icon name="search" size={19} color={colors.white} />
        <AppText bold color={colors.white}>
          Tìm tỉnh
        </AppText>
      </Pressable>
    </View>
  );
}

function PlainAction({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.action}
    >
      <Icon name={icon} size={19} color={colors.primary} />
      <AppText bold size={fontSize.small} color={colors.navy}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    ...cardShadow,
  },
  action: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.pill,
  },
  primaryAction: { backgroundColor: colors.primary, flex: 1.1 },
});
