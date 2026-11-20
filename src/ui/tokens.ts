// Thông số giao diện của luồng chuyến đi, chép nguyên từ bản cũ (theme.ts của dự án Expo)
// để màn hình giống bản thiết kế 100%: cỡ chữ cũ nhỏ hơn thang chữ chung của app một bậc.

export const C = {
  primary: '#008D9B',
  primarySoft: '#E3F6F5',
  coral: '#FF7164',
  navy: '#162E3A',
  text: '#1F3440',
  muted: '#8498A0',
  subtle: '#A9B7BB',
  cream: '#FFFCF7',
  bg: '#F8FAFC',
  white: '#FFFFFF',
  line: '#E8EFED',
  aqua: '#DEF4F2',
  orange: '#FF9D39',
  green: '#16A77C',
  red: '#E65368',
};

export const R = {
  s: 12,
  m: 17,
  l: 22,
  xl: 28,
  card: 18,
  sheet: 26,
  pill: 999,
};

/** Khoảng cách theo lưới 4/8/12/16/24; `gutter` là lề ngang màn hình. */
export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, gutter: 20 };

/** Thang cỡ chữ của bản cũ. */
export const F = {
  caption: 11,
  small: 12,
  body: 13,
  title: 15,
  h3: 17,
  h2: 20,
  h1: 24,
  logo: 28,
};

/** Vùng chạm tối thiểu cho nút icon. */
export const HIT = 44;

export const shadow = {
  shadowColor: '#173E47',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.07,
  shadowRadius: 18,
  elevation: 2,
};

/** Ô nhập/ô chọn nền xám nhạt của form chuyến đi. */
export const fieldBox = {
  minHeight: 52,
  borderRadius: R.l,
  backgroundColor: '#F2F4F2',
  paddingHorizontal: S.lg,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: S.sm,
};
