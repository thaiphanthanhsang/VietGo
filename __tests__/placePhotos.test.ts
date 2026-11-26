import { mapsPlacesToAttractions } from '../src/services/attractions/mapsAttractionList';
import { placePhotoKey } from '../src/services/placePhotos/placePhotoKey';
import {
  mapsPlaceUrl,
  nameMatchScore,
  parseMapsPlaces,
  pickMapsPlace,
  sizeGoogleThumb,
  usageMonthKey,
  type MapsPlace,
} from '../src/utils/serpMaps';

// Vị trí của địa điểm cần tìm ảnh (gần Thủ Dầu Một). 1 độ vĩ ≈ 111 km.
const SUBJECT = { name: 'Công viên Phú Cường', lat: 10.9664, lng: 106.6736 };
const near = (meters: number) => SUBJECT.lat + meters / 111000;

const place = (overrides: Partial<MapsPlace> = {}): MapsPlace => ({
  title: 'Công viên Phú Cường',
  lat: SUBJECT.lat,
  lng: SUBJECT.lng,
  thumbnail: 'https://lh3.googleusercontent.com/abc=w1000-h1000-c-n',
  ...overrides,
});

describe('nameMatchScore', () => {
  it('khớp tên riêng, bỏ qua từ chung và dấu', () => {
    expect(nameMatchScore('Công viên Phú Cường', 'Cong Vien Phu Cuong')).toBe(
      1,
    );
    expect(
      nameMatchScore('Công viên Phú Cường', 'Công Viên Khu 8 - Phú Cường'),
    ).toBe(1);
    expect(
      nameMatchScore('Xanh2GO # đường D1 - KDC Phú Hòa', 'Xanh2GO KDC Phú Hoà'),
    ).toBeCloseTo(0.75, 5);
  });

  it('không khớp khi khác tên riêng', () => {
    expect(nameMatchScore('Công viên Phú Cường', 'Công viên Hùng Vương')).toBe(
      0,
    );
    expect(nameMatchScore('Nhà tù Phú Lợi', 'Chợ Phú Lợi')).toBeCloseTo(
      0.67,
      1,
    );
  });

  it('tên toàn từ chung vẫn so bằng tất cả các từ; tên rỗng thì 0', () => {
    expect(nameMatchScore('Công viên', 'Công viên')).toBe(1);
    expect(nameMatchScore('', 'Bất kỳ')).toBe(0);
  });
});

describe('parseMapsPlaces', () => {
  const item = (overrides: Record<string, unknown> = {}) => ({
    title: 'Công Viên Phú Cường',
    place_id: 'ChIJabc',
    gps_coordinates: { latitude: 10.9664, longitude: 106.6736 },
    thumbnail: 'https://lh3.googleusercontent.com/abc=w1000-h1000-c-n',
    serpapi_thumbnail: 'https://serpapi.com/images/url/xyz.jpeg',
    ...overrides,
  });

  it('đọc local_results', () => {
    const [first] = parseMapsPlaces({ local_results: [item()] });
    expect(first).toMatchObject({
      title: 'Công Viên Phú Cường',
      lat: 10.9664,
      lng: 106.6736,
      placeId: 'ChIJabc',
    });
    expect(first.thumbnail).toContain('lh3.googleusercontent.com');
    expect(first.serpThumbnail).toContain('serpapi.com');
  });

  it('đọc place_results khi tên khớp đúng một địa điểm', () => {
    expect(
      parseMapsPlaces({ place_results: item({ title: 'Nhà tù Phú Lợi' }) }),
    ).toHaveLength(1);
  });

  it('bỏ kết quả thiếu toạ độ, ảnh không https; phản hồi sai dạng thì rỗng', () => {
    const results = parseMapsPlaces({
      local_results: [
        item({ gps_coordinates: undefined }),
        item({ thumbnail: 'http://x.com/a.jpg', serpapi_thumbnail: undefined }),
      ],
    });
    expect(results).toHaveLength(1);
    expect(results[0].thumbnail).toBeUndefined();
    expect(parseMapsPlaces(null)).toEqual([]);
    expect(parseMapsPlaces({})).toEqual([]);
  });
});

describe('pickMapsPlace', () => {
  it('chọn kết quả đúng tên và rất gần toạ độ', () => {
    expect(pickMapsPlace([place()], SUBJECT)).not.toBeNull();
    expect(pickMapsPlace([place({ lat: near(30) })], SUBJECT)).not.toBeNull();
  });

  it('bỏ kết quả đúng tên nhưng quá xa (cùng tên ở nơi khác)', () => {
    expect(pickMapsPlace([place({ lat: near(400) })], SUBJECT)).toBeNull();
    expect(pickMapsPlace([place({ lat: near(160) })], SUBJECT)).toBeNull();
  });

  it('bỏ kết quả gần nhưng khác tên (công viên khác cùng phường)', () => {
    expect(
      pickMapsPlace(
        [place({ title: 'Công viên Hùng Vương', lat: near(20) })],
        SUBJECT,
      ),
    ).toBeNull();
  });

  it('bỏ kết quả không có ảnh; dùng ảnh SerpApi nếu chỉ có ảnh đó', () => {
    expect(
      pickMapsPlace([place({ thumbnail: undefined })], SUBJECT),
    ).toBeNull();
    expect(
      pickMapsPlace(
        [
          place({
            thumbnail: undefined,
            serpThumbnail: 'https://serpapi.com/images/url/a.jpeg',
          }),
        ],
        SUBJECT,
      ),
    ).not.toBeNull();
  });

  it('nhiều kết quả cùng đạt thì lấy tên giống nhất rồi gần nhất', () => {
    const farther = place({ lat: near(100), placeId: 'xa' });
    const closer = place({ lat: near(10), placeId: 'gan' });
    expect(pickMapsPlace([farther, closer], SUBJECT)?.placeId).toBe('gan');
  });

  it('không có kết quả nào thì trả null', () => {
    expect(pickMapsPlace([], SUBJECT)).toBeNull();
  });
});

describe('sizeGoogleThumb, mapsPlaceUrl, usageMonthKey', () => {
  it('đổi đuôi kích thước của ảnh Google, giữ nguyên URL khác', () => {
    expect(
      sizeGoogleThumb('https://lh3.googleusercontent.com/abc=w1000-h1000-c-n'),
    ).toBe('https://lh3.googleusercontent.com/abc=w640-h480-c');
    expect(
      sizeGoogleThumb(
        'https://streetviewpixels-pa.googleapis.com/v1/thumbnail?x=1',
      ),
    ).toBe('https://streetviewpixels-pa.googleapis.com/v1/thumbnail?x=1');
  });

  it('tạo link trang Google Maps theo mã địa điểm', () => {
    expect(mapsPlaceUrl('ChIJabc')).toBe(
      'https://www.google.com/maps/place/?q=place_id:ChIJabc',
    );
    expect(mapsPlaceUrl(undefined)).toBeUndefined();
  });

  it('mã tháng có đủ 6 chữ số', () => {
    expect(usageMonthKey(new Date(2026, 0, 5))).toBe('202601');
    expect(usageMonthKey(new Date(2026, 10, 30))).toBe('202611');
  });
});

describe('placePhotoKey', () => {
  it('cùng một địa điểm qua nhiều đường ra cùng mã', () => {
    expect(placePhotoKey('osm:abc123')).toBe('g_abc123');
    expect(placePhotoKey('geo:abc123')).toBe('g_abc123');
    expect(placePhotoKey('abc123')).toBe('g_abc123');
    expect(placePhotoKey('Q12345')).toBe('wd_Q12345');
    expect(placePhotoKey('tp:Q12345')).toBe('wd_Q12345');
  });

  it('chỉ gồm ký tự an toàn cho Firestore và có độ dài tối đa', () => {
    expect(placePhotoKey('osm:a/b c.d')).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(placePhotoKey('x'.repeat(300))!.length).toBeLessThanOrEqual(120);
    expect(placePhotoKey('')).toBeNull();
  });
});

describe('mapsPlacesToAttractions', () => {
  const p = (overrides: Partial<MapsPlace> = {}): MapsPlace => ({
    title: 'Công viên Cầu Giấy',
    lat: 21.03,
    lng: 105.79,
    thumbnail: 'https://lh3.googleusercontent.com/abc=w1000-h1000-c-n',
    placeId: 'ChIJ1',
    type: 'Công viên',
    reviews: 500,
    ...overrides,
  });

  it('đổi sang điểm du lịch có ảnh thật, nguồn Google Maps', () => {
    const [place] = mapsPlacesToAttractions([p()]);
    expect(place).toMatchObject({
      id: 'gm:ChIJ1',
      name: 'Công viên Cầu Giấy',
      kind: 'Công viên',
      sourceLabel: 'Google Maps',
      popularity: 500,
    });
    expect(place.photo.illustrative).toBe(false);
    expect(place.photo.credit).toBe('Google Maps');
  });

  it('xếp theo số lượt đánh giá giảm dần và giới hạn số điểm', () => {
    const result = mapsPlacesToAttractions(
      [
        p({ placeId: 'a', reviews: 30 }),
        p({ placeId: 'b', reviews: 900 }),
        p({ placeId: 'c', reviews: 100 }),
      ],
      2,
    );
    expect(result.map(r => r.id)).toEqual(['gm:b', 'gm:c']);
  });

  it('bỏ điểm trùng, không ảnh, ít đánh giá, bảo tàng và tên bị loại', () => {
    const result = mapsPlacesToAttractions([
      p({ placeId: 'ok' }),
      p({ placeId: 'ok' }),
      p({ placeId: 'noPhoto', thumbnail: undefined }),
      p({ placeId: 'few', reviews: 3 }),
      p({ placeId: 'museum', type: 'Bảo tàng' }),
      p({ placeId: 'memorial', title: 'Đài tưởng niệm Liệt sĩ' }),
      p({ placeId: 'noId', thumbnail: p().thumbnail, reviews: 100 }),
    ]);
    expect(result.map(r => r.id)).toEqual(['gm:ok', 'gm:noId']);
  });

  it('chưa biết số đánh giá thì vẫn giữ', () => {
    expect(mapsPlacesToAttractions([p({ reviews: undefined })])).toHaveLength(
      1,
    );
  });
});
