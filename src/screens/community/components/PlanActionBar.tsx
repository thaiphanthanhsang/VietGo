import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Btn } from '../../../ui/Btn';
import { Ic } from '../../../ui/Ic';
import { T } from '../../../ui/T';
import { C, F, R, S, shadow } from '../../../ui/tokens';

type PlanActionBarProps = {
  /** Lịch trình của chính mình: chỉ có nút xem và sửa. */
  isOwn: boolean;
  liked: boolean;
  isCopying: boolean;
  onEdit: () => void;
  onToggleLike: () => void;
  onUse: () => void;
};

/** Thanh hành động dưới cùng: thích và "Dùng lịch trình này" (hoặc "Xem và sửa" nếu là của mình). */
export function PlanActionBar({
  isOwn,
  liked,
  isCopying,
  onEdit,
  onToggleLike,
  onUse,
}: PlanActionBarProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: S.md,
        paddingHorizontal: S.gutter,
        paddingTop: S.md,
        paddingBottom: S.lg,
        backgroundColor: C.white,
        borderTopWidth: 1,
        borderColor: C.line,
      }}
    >
      {isOwn ? (
        <View style={{ flex: 1 }}>
          <Btn
            label="Xem và sửa lịch trình"
            icon="create-outline"
            onPress={onEdit}
          />
        </View>
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: liked }}
            onPress={onToggleLike}
            style={{
              minHeight: 52,
              paddingHorizontal: S.lg,
              borderRadius: R.l,
              borderWidth: 1,
              borderColor: C.line,
              backgroundColor: C.white,
              flexDirection: 'row',
              alignItems: 'center',
              gap: S.sm,
            }}
          >
            <Ic
              name={liked ? 'heart' : 'heart-outline'}
              size={20}
              color={liked ? C.coral : C.navy}
            />
            <T bold size={F.body} color={C.navy}>
              {liked ? 'Đã thích' : 'Thích'}
            </T>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={isCopying}
            onPress={onUse}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: 52,
              borderRadius: R.l,
              backgroundColor: C.coral,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: S.sm,
              opacity: isCopying ? 0.6 : pressed ? 0.85 : 1,
              ...shadow,
            })}
          >
            {isCopying ? (
              <ActivityIndicator color={C.white} />
            ) : (
              <>
                <T bold size={F.title} color={C.white}>
                  Dùng lịch trình này
                </T>
                <Ic name="arrow-forward" size={20} color={C.white} />
              </>
            )}
          </Pressable>
        </>
      )}
    </View>
  );
}
