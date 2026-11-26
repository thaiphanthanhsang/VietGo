/** Câu hỏi thường gặp hiển thị ở màn Trợ giúp. */
export const FAQ: { question: string; answer: string }[] = [
  {
    question: 'Làm sao để tạo một chuyến đi?',
    answer:
      'Vào tab Chuyến đi và bấm nút +. Điền tên, điểm đến, thời gian, số người, ngân sách; sau đó thêm địa điểm cho từng ngày và chọn chia sẻ riêng tư hoặc công khai ở bước cuối.',
  },
  {
    question: 'Làm sao để đăng lịch trình lên cộng đồng?',
    answer:
      'Ở tab Chuyến đi, bấm dấu … trên thẻ chuyến đi rồi chọn "Đăng lên cộng đồng". Chuyến đi cần có ít nhất một địa điểm. Bạn có thể gỡ khỏi cộng đồng bất cứ lúc nào cũng ở menu này.',
  },
  {
    question: '"Dùng lịch trình này" làm gì?',
    answer:
      'Nút này sao chép lịch trình của người khác thành một chuyến đi riêng tư của bạn. Bạn sửa thoải mái mà không ảnh hưởng bản gốc.',
  },
  {
    question: 'Vì sao địa điểm không có ảnh hoặc điểm đánh giá?',
    answer:
      'VietGo dùng dữ liệu mở (OpenStreetMap, Wikidata, Wikimedia Commons). Nguồn này không có điểm đánh giá, và ứng dụng không tự đặt ra số liệu giả. Địa điểm chưa có ảnh thật sẽ được tìm ảnh của chính địa điểm; chưa có thì dùng ảnh minh hoạ theo loại, ghi rõ là "Minh họa".',
  },
  {
    question: 'Bản đồ có dùng để chỉ đường hay xác định địa giới không?',
    answer:
      'Không. Bản đồ chỉ mang tính minh hoạ để khám phá. Nút "Chỉ đường" sẽ mở ứng dụng bản đồ trên máy của bạn.',
  },
  {
    question: 'VietGo dùng vị trí của tôi như thế nào?',
    answer:
      'Chỉ khi bạn đang mở ứng dụng, để gợi ý địa điểm gần bạn. Bạn có thể tắt quyền này trong Cài đặt của điện thoại.',
  },
];

/** Các nguồn dữ liệu và công nghệ được ghi nhận trong màn Trợ giúp. */
export const DATA_SOURCES: { name: string; usage: string; url: string }[] = [
  {
    name: 'OpenStreetMap',
    usage: 'Dữ liệu địa điểm © OpenStreetMap contributors',
    url: 'https://www.openstreetmap.org/copyright',
  },
  {
    name: 'Geoapify',
    usage: 'Tìm địa điểm và gợi ý gần bạn',
    url: 'https://www.geoapify.com',
  },
  {
    name: 'Wikidata',
    usage: 'Điểm du lịch nổi bật (CC0)',
    url: 'https://www.wikidata.org',
  },
  {
    name: 'Wikimedia Commons',
    usage: 'Ảnh địa điểm và tỉnh',
    url: 'https://commons.wikimedia.org',
  },
  {
    name: 'OpenFreeMap và MapLibre',
    usage: 'Bản đồ nền',
    url: 'https://openfreemap.org',
  },
];
