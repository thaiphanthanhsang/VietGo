import React from 'react';
import { Pressable, View } from 'react-native';
import { IconName } from '../components/Icon';
import { Ic } from './Ic';
import { T } from './T';
import { C, F, S } from './tokens';

type ListRowProps = {
  icon: IconName;
  /** Màu icon; mặc định teal. */
  iconColor?: string;
  label: string;
  /** Dòng giải thích nhỏ dưới nhãn. */
  note?: string;
  /** Giá trị hiện bên phải (ví dụ số lượng hoặc phiên bản). */
  value?: string;
  /** Hành động nguy hiểm (đăng xuất, xoá): nhãn màu đỏ. */
  danger?: boolean;
  /** Không có thì dòng chỉ để xem (không có mũi tên). */
  onPress?: () => void;
};

/** Một dòng trong danh sách cài đặt/menu: icon, nhãn, giá trị và mũi tên. */
export function ListRow({
  icon,
  iconColor = C.primary,
  label,
  note,
  value,
  danger = false,
  onPress,
}: ListRowProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={{
        minHeight: 56,
        borderBottomWidth: 1,
        borderColor: C.line,
        flexDirection: 'row',
        alignItems: 'center',
        gap: S.md,
        paddingVertical: S.sm,
      }}
    >
      <Ic name={icon} size={22} color={danger ? C.red : iconColor} />
      <View style={{ flex: 1 }}>
        <T bold size={F.body} color={danger ? C.red : C.navy}>
          {label}
        </T>
        {note ? (
          <T size={F.caption} color={C.muted}>
            {note}
          </T>
        ) : null}
      </View>
      {value ? (
        <T size={F.small} color={C.muted}>
          {value}
        </T>
      ) : null}
      {onPress ? <Ic name="chevron-forward" size={17} color={C.muted} /> : null}
    </Pressable>
  );
}
