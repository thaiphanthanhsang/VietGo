import { illustrationForKind } from '../src/data/illustrations';
import { ILLUSTRATION_SETS } from '../src/data/illustrationSets';
import {
  illustrationSetKey,
  placeholderFor,
} from '../src/utils/placePlaceholder';

describe('placeholderFor', () => {
  it('chọn biểu tượng theo nhãn loại (không phân biệt dấu)', () => {
    expect(placeholderFor({ kind: 'Quán cà phê' }).icon).toBe('cafe');
    expect(placeholderFor({ kind: 'Nhà hàng / quán ăn' }).icon).toBe(
      'restaurant',
    );
    expect(placeholderFor({ kind: 'Công viên' }).icon).toBe('leaf');
    expect(placeholderFor({ kind: 'Bãi biển' }).icon).toBe('water');
    expect(placeholderFor({ kind: 'Rạp phim' }).icon).toBe('film');
    expect(placeholderFor({ kind: 'Chùa' }).icon).toBe('flag');
  });

  it('màu theo nhóm khi biết nhóm', () => {
    expect(placeholderFor({ group: 'food', kind: 'Quán cà phê' }).color).toBe(
      '#FF7164',
    );
    expect(placeholderFor({ group: 'fun', kind: 'Công viên' }).color).toBe(
      '#008D9B',
    );
    expect(placeholderFor({ group: 'checkin', kind: 'Chùa' }).color).toBe(
      '#FF9D39',
    );
  });

  it('không nhận ra loại thì dùng biểu tượng của nhóm, rồi mặc định', () => {
    expect(placeholderFor({ group: 'food', kind: 'Khác' }).icon).toBe(
      'restaurant',
    );
    expect(placeholderFor({ group: 'checkin' }).icon).toBe('camera');
    expect(placeholderFor({ kind: 'Điểm du lịch' }).icon).toBe('location');
    expect(placeholderFor().icon).toBe('location');
  });
});

describe('illustrationSetKey', () => {
  it('tên có chữ "phở" thì dùng bộ phở', () => {
    expect(
      illustrationSetKey({ name: 'Phở Bò Hà Nội', kind: 'Nhà hàng' }),
    ).toBe('pho');
    expect(illustrationSetKey({ name: 'Phố cổ', kind: 'Điểm du lịch' })).toBe(
      'sights',
    );
  });

  it('chọn bộ theo từ khoá loại, rồi theo nhóm, rồi mặc định', () => {
    expect(illustrationSetKey({ kind: 'Quán cà phê' })).toBe('cafe');
    expect(illustrationSetKey({ kind: 'Nhà hàng / quán ăn' })).toBe('food');
    expect(illustrationSetKey({ kind: 'Bãi biển' })).toBe('beach');
    expect(illustrationSetKey({ kind: 'Công viên' })).toBe('park');
    expect(illustrationSetKey({ kind: 'Khách sạn' })).toBe('hotel');
    expect(illustrationSetKey({ group: 'fun', kind: 'Khác' })).toBe('park');
    expect(illustrationSetKey({ group: 'checkin' })).toBe('sights');
    expect(illustrationSetKey()).toBe('sights');
  });

  it('mọi khoá trả về đều có bộ ảnh', () => {
    for (const kind of [
      'Quán cà phê',
      'Rạp phim',
      'Quán bar',
      'Bãi biển',
      'Núi',
      'Khách sạn',
      'Chợ',
      'Chùa',
    ]) {
      expect(
        ILLUSTRATION_SETS[illustrationSetKey({ kind })]?.length,
      ).toBeGreaterThan(0);
    }
  });
});

describe('illustrationForKind', () => {
  it('luôn là ảnh minh hoạ có nguồn, và cùng mã thì cùng ảnh', () => {
    const a = illustrationForKind({ kind: 'Quán cà phê', seed: 'abc' });
    const b = illustrationForKind({ kind: 'Quán cà phê', seed: 'abc' });
    expect(a).toEqual(b);
    expect(a.illustrative).toBe(true);
    expect(a.uri).toContain('commons.wikimedia.org');
    expect(a.credit).toBeTruthy();
  });
});
