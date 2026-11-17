import React from 'react';
import { Pressable, View } from 'react-native';
import { IconName } from '../../../components';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { C, F, S } from '../../../ui/tokens';

type NotificationItemProps = {
  icon: IconName;
  /** Màu nền tròn quanh icon. */
  tint: string;
  title: string;
  detail: string;
  onPress: () => void;
};

/** Một thông báo: icon tròn, nội dung chính và dòng phụ; bấm để mở lịch trình liên quan. */
export function NotificationItem({
  icon,
  tint,
  title,
  detail,
  onPress,
}: NotificationItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: S.md,
        paddingVertical: S.md,
        borderBottomWidth: 1,
        borderColor: C.line,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: tint,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ic name={icon} size={20} color={C.white} />
      </View>
      <View style={{ flex: 1 }}>
        <T bold size={F.body} color={C.navy} lines={2}>
          {title}
        </T>
        <T size={F.small} color={C.muted} lines={1}>
          {detail}
        </T>
      </View>
      <Ic name="chevron-forward" size={17} color={C.muted} />
    </Pressable>
  );
}
