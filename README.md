# VietGo

Ứng dụng du lịch Việt Nam cho giới trẻ. Người dùng có thể **khám phá địa điểm**, **lên lịch trình chuyến đi theo từng ngày** và **chia sẻ lịch trình** của mình để người khác xem, thích và sao chép về dùng.

- Nền tảng: React Native 0.88 (không dùng Expo), TypeScript.
- Backend: Firebase (Authentication, Firestore, Performance Monitoring).
- Dữ liệu địa điểm: Geoapify (OpenStreetMap), Wikidata, Wikimedia Commons.

> Ảnh chụp màn hình: thêm vào thư mục `docs/screenshots/` rồi dẫn link tại đây.

## Mục lục

1. [Ứng dụng làm được gì](#ứng-dụng-làm-được-gì)
2. [Đối chiếu yêu cầu đề bài](#đối-chiếu-yêu-cầu-đề-bài)
3. [Công nghệ sử dụng](#công-nghệ-sử-dụng)
4. [Ứng dụng hoạt động như thế nào](#ứng-dụng-hoạt-động-như-thế-nào)
5. [Dữ liệu trên Firestore](#dữ-liệu-trên-firestore)
6. [Các kỹ thuật tối ưu hiệu năng](#các-kỹ-thuật-tối-ưu-hiệu-năng)
7. [Đo hiệu năng bằng Firebase Performance Monitoring](#đo-hiệu-năng-bằng-firebase-performance-monitoring)
8. [Cài đặt và chạy ứng dụng](#cài-đặt-và-chạy-ứng-dụng)
9. [Cấu trúc thư mục](#cấu-trúc-thư-mục)
10. [Quy ước viết mã](#quy-ước-viết-mã)
11. [Hạn chế đã biết](#hạn-chế-đã-biết)
12. [Xử lý sự cố](#xử-lý-sự-cố)
13. [Giải thích thuật ngữ](#giải-thích-thuật-ngữ)
14. [Nguồn dữ liệu và ghi công](#nguồn-dữ-liệu-và-ghi-công)

---

## Ứng dụng làm được gì

Ứng dụng có **21 màn hình**, chia thành 5 tab chính ở thanh điều hướng phía dưới và các màn hình phụ mở ra từ đó.

### Đăng nhập (2 màn hình)

| Màn hình | Người dùng làm được gì |
| --- | --- |
| Đăng nhập | Đăng nhập bằng email và mật khẩu, hoặc bằng tài khoản Google. Có chức năng quên mật khẩu. |
| Đăng ký | Tạo tài khoản mới bằng tên, email, mật khẩu. |

Chưa đăng nhập thì chỉ thấy hai màn hình này; đăng nhập xong mới vào được 5 tab chính.

### Tab Khám phá

| Màn hình | Người dùng làm được gì |
| --- | --- |
| Khám phá | Xem ảnh banner, ô tìm kiếm, ba nút nhanh (Cà phê, Ăn uống, Check-in), danh sách "Gợi ý gần bạn" và "Đi đâu cuối tuần?". |
| Tìm kiếm | Gõ từ khoá để tìm địa điểm; kết quả chia thành "gần bạn" và "mọi nơi"; lọc theo nhóm. |
| Địa điểm gần bạn | Xem các địa điểm quanh vị trí hiện tại trên bản đồ và trong danh sách; lọc theo cà phê, ăn uống, check-in. |
| Chi tiết tỉnh | Xem giới thiệu tỉnh, các điểm du lịch, chỗ ăn, quán cà phê và lịch trình của cộng đồng ở tỉnh đó. |
| Chi tiết địa điểm | Xem ảnh, mô tả, địa chỉ, giờ mở cửa và nguồn dữ liệu của một địa điểm. |

### Tab Bản đồ

| Màn hình | Người dùng làm được gì |
| --- | --- |
| Bản đồ | Xem bản đồ Việt Nam, chọn vùng (Bắc, Trung, Nam) để phóng to, chạm vào một tỉnh để xem điểm du lịch, tìm tỉnh theo tên, hoặc chọn ngẫu nhiên một tỉnh. |

### Tab Chuyến đi

| Màn hình | Người dùng làm được gì |
| --- | --- |
| Chuyến đi | Xem các chuyến đi của mình, lọc theo trạng thái, mở menu để sửa, đăng công khai hoặc xoá. |
| Tạo / Sửa chuyến đi | Nhập tên, chọn điểm đến, ngày đi, số ngày, số người, ngân sách, mục đích và giới thiệu. |
| Lịch trình theo ngày | Mỗi chuyến đi có nhiều ngày, mỗi ngày có nhiều điểm dừng. Có thể thêm, sửa, xoá điểm dừng; **kéo thả để đổi thứ tự**; tối ưu lộ trình; xem tổng chi phí và quãng đường dự kiến. |
| Thêm địa điểm | Chọn địa điểm từ gợi ý theo tỉnh của chuyến đi hoặc tìm kiếm; lọc theo nhóm; danh sách tải dần 10 mục một lần. |
| Đăng công khai | Kiểm tra danh sách việc cần làm trước khi đăng, rồi chọn chế độ riêng tư hoặc công khai. |

### Tab Cộng đồng

| Màn hình | Người dùng làm được gì |
| --- | --- |
| Cộng đồng | Xem lịch trình do người dùng khác chia sẻ. Chọn tỉnh, lọc theo số ngày và ngân sách, sắp xếp theo mới nhất hoặc phổ biến, thích lịch trình, chia sẻ. Kéo xuống để làm mới, cuộn để tải thêm. |
| Chi tiết lịch trình | Xem toàn bộ lịch trình theo ngày, chi phí, kinh nghiệm; thích, chia sẻ, hoặc bấm **"Dùng lịch trình này"** để sao chép về tài khoản của mình. |
| Thống kê cộng đồng | Xem tổng số lịch trình, tổng lượt thích, số lịch trình được thích và các lịch trình nổi bật. |

### Tab Cá nhân

| Màn hình | Người dùng làm được gì |
| --- | --- |
| Cá nhân | Xem hồ sơ, đổi ảnh đại diện, đi tới các mục bên dưới, đăng xuất. |
| Sửa hồ sơ | Đổi tên hiển thị và ảnh đại diện. |
| Cài đặt, Trợ giúp | Cài đặt ứng dụng và câu hỏi thường gặp. |
| Thông báo | Xem lượt thích mới trên các lịch trình bạn đã đăng công khai. |

### Nguyên tắc nội dung

- **Không có đánh giá hay số sao giả.** Chỉ hiển thị số liệu thật: lượt thích, số ngày, số điểm dừng, ngân sách.
- Địa điểm chưa có ảnh thật được tìm ảnh của chính địa điểm (xem mục "Ảnh địa điểm tự tìm"; ảnh tìm từ web chỉ dành cho bản demo). Chưa có thì dùng **ảnh minh hoạ theo loại**, luôn gắn nhãn "Minh họa" kèm tác giả và giấy phép; nếu ảnh minh hoạ không tải được thì hiện khung màu kèm biểu tượng đúng loại.
- Nút nào chưa làm xong thì ghi rõ "sắp có", không để nút bấm không phản hồi.
- Bản đồ chỉ để minh hoạ vị trí tương đối, không dùng để chỉ đường.

---

## Đối chiếu yêu cầu đề bài

| Yêu cầu của đề | Ứng dụng đã làm | Tìm trong mã |
| --- | --- | --- |
| Ít nhất 20 màn hình | 21 màn hình (xem phần trên) | `src/screens/` |
| Firestore thời gian thực | Dùng `onSnapshot` cho: chuyến đi của tôi, chi tiết một chuyến đi và các ngày của nó, lượt thích của tôi, top lịch trình công khai ở màn Thống kê. Có người thích hoặc dữ liệu đổi là màn hình tự cập nhật, không cần tải lại. | `src/services/tripService.ts` |
| Tối ưu truy vấn: bộ lọc, chỉ mục, phân trang | Bộ lọc (`where`) theo trạng thái và tỉnh, sắp xếp (`orderBy`), phân trang bằng con trỏ (`startAfter` + `limit`), chỉ mục tổng hợp. Mỗi lần chỉ đọc 10 lịch trình. | `fetchPublicTripsPage`, `usePagedPublicTrips`, mục [Chỉ mục](#chỉ-mục-firestore-cần-tạo) |
| Lazy loading (tải dần) | Cuộn tới cuối danh sách thì tải trang tiếp; nút "Tải thêm"; điểm du lịch hiện 10 mục một lần; chỗ ăn và quán cà phê chỉ tải khi mở đúng tab. | `usePagedPublicTrips`, `usePageSlice`, `ProvinceContent` |
| Batch (ghi nhiều tài liệu một lúc) | `writeBatch` khi thích, tạo chuyến đi, sao chép lịch trình, đổi số ngày, xoá chuyến đi. | `tripService.ts` |
| Caching (lưu tạm) | Hai lớp: lưu trong bộ nhớ 2 phút cho trang cộng đồng và số lượng theo tỉnh; lưu dùng chung trên Firestore cho điểm du lịch của tỉnh (hạn 30 ngày). | `publicTripsCache.ts`, `attractionsCache.ts` |
| Firebase Performance Monitoring | Các "trace" tuỳ biến đo thời gian những thao tác chính. | `src/services/performance.ts` |
| Ít nhất 2 tính năng AI | Đã có AI Assistant và AI Trip Planner; đang xác minh runtime sau sửa lỗi. | Xem phần Firebase AI Logic. |
| Bài thuyết trình 10–15 slide | Làm riêng, ngoài kho mã này. | |

---

## Công nghệ sử dụng

| Mảng | Thư viện | Dùng để làm gì |
| --- | --- | --- |
| Framework | React Native 0.88, React 19, TypeScript | Viết ứng dụng cho Android (và iOS) bằng một bộ mã |
| Điều hướng | React Navigation 7 (native-stack, bottom-tabs) | Chuyển màn hình, 5 tab với thanh tab tự thiết kế |
| Tài khoản và dữ liệu | `@react-native-firebase/app`, `auth`, `firestore` | Đăng nhập, lưu chuyến đi, thời gian thực |
| Đo hiệu năng | `@react-native-firebase/perf` | Ghi thời gian các thao tác lên Firebase Console |
| Đăng nhập Google | `@react-native-google-signin/google-signin` | Nút "Đăng nhập bằng Google" |
| Vị trí | `@react-native-community/geolocation` | Lấy vị trí hiện tại để gợi ý gần bạn |
| Chọn ảnh | `react-native-image-picker` | Chọn ảnh đại diện |
| Bản đồ | `react-native-webview` chạy MapLibre, nền OpenFreeMap | Bản đồ không cần khoá API |
| Biểu tượng | `@react-native-vector-icons/ionicons` | Icon |
| Biến môi trường | `react-native-config` | Đọc khoá API từ file `.env` |

Thanh tab, phần kéo thả đổi thứ tự điểm dừng và các bảng trượt đều tự viết bằng `Animated` và `PanResponder` có sẵn của React Native, không thêm thư viện.

---

## Ứng dụng hoạt động như thế nào

### Các lớp trong ứng dụng

Mã được chia theo lớp để dễ hiểu và dễ sửa. Mỗi lớp chỉ nói chuyện với lớp ngay bên dưới nó:

```
Màn hình (src/screens)        Chỉ lo hiển thị và nhận thao tác của người dùng
        │
        ▼
Hook (src/hooks)              Gom logic dùng lại: tải dữ liệu, trạng thái đang tải/lỗi/xong
        │
        ▼
Dịch vụ (src/services)        Nơi duy nhất gọi Firebase và các API bên ngoài
        │
        ▼
Firebase / Geoapify / Wikidata
```

Nhờ vậy màn hình không biết dữ liệu đến từ đâu; muốn đổi nguồn dữ liệu chỉ cần sửa lớp dịch vụ.

### Ví dụ 1: khi bạn bấm "Thích" một lịch trình

1. Màn hình gọi hook `useTripLikes`.
2. Hook gọi hàm `setTripLiked` trong `tripService.ts`.
3. Hàm này dùng **một batch** làm hai việc cùng lúc: ghi (hoặc xoá) tài liệu `users/{uid}/likes/{tripId}` và tăng (hoặc giảm) `likeCount` của chuyến đi đi 1.
4. Vì là một batch nên hai việc hoặc cùng thành công hoặc cùng thất bại, số lượt thích không bao giờ lệch với danh sách "đã thích" của người dùng.
5. Màn hình đang nghe `onSnapshot` nên tự cập nhật.

### Ví dụ 2: khi bạn mở màn Cộng đồng

1. Hook `usePagedPublicTrips` kiểm tra **bộ nhớ tạm 2 phút**. Có sẵn thì hiện ngay, không gọi mạng.
2. Chưa có thì hỏi Firestore đúng **10 lịch trình** (lọc công khai, theo tỉnh nếu có, sắp xếp theo cách đã chọn).
3. Kéo gần tới cuối danh sách thì hỏi tiếp 10 lịch trình kế bằng con trỏ `startAfter` (không tải lại 10 cái đã có).
4. Mọi lần tải đều được ghi thời gian bằng trace `community_first_page` / `community_next_page`.

### Ví dụ 3: khi bạn mở một tỉnh để xem điểm du lịch

1. Ứng dụng đọc `provinceAttractions/{tỉnh}` trên Firestore. Nếu có và còn mới (dưới 30 ngày), dùng luôn: chỉ mất vài trăm mili giây.
2. Nếu chưa có, ứng dụng hỏi **hai nguồn cùng lúc**: Wikidata (ảnh đẹp, có mô tả, nhưng chậm) và OpenStreetMap qua Geoapify (nhanh hơn).
3. Danh sách từ OpenStreetMap hiện trước; khi Wikidata trả lời xong thì thay bằng danh sách đầy đủ.
4. Kết quả được ghi lại vào `provinceAttractions/{tỉnh}` cho người sau.

---

## Dữ liệu trên Firestore



### Âm thanh và rung cho thông báo trong app

Mỗi thông báo (toast; hộp thoại chỉ khi báo lỗi) kèm **rung** và **âm thanh** theo loại: thành công (ting cao nhẹ), thông tin (tiếng ngắn dịu), cảnh báo (hai nhịp), lỗi (hai nốt trầm đi xuống, rung dài hơn), có người thích (hai nốt vui đi lên). Cách làm nằm ở `src/feedback/`:
- `alertPlan.ts` (dùng chung): kiểu rung và âm của từng loại, giới hạn tần suất (âm cách nhau ≥ 1,5 giây, rung ≥ 0,5 giây) để thông báo liên tiếp không kêu dồn dập.
- `feedbackAlert.ts` (mỗi dự án một bản): React Native dùng `Vibration` và `react-native-sound` (module native, **phải build lại app Android** sau khi cài; cần quyền `VIBRATE`); Expo dùng `expo-haptics` và `expo-audio`. Chưa có phần native thì không có tiếng nhưng app không lỗi.
- Công tắc **Cài đặt, Âm thanh và rung** (mặc định bật, lưu trên máy). Âm theo công tắc im lặng của điện thoại.
- Tệp âm thanh `src/assets/sounds/*.wav` do dự án tự tổng hợp (sóng sin tắt dần), không dính bản quyền.

Giới hạn: chỉ hoạt động khi app đang mở. Thông báo đẩy khi app đã tắt cần máy chủ (Cloud Functions, gói Blaze). iPhone chỉ rung một nhịp cố định trong bản React Native.

### Ảnh địa điểm tự tìm (Google Maps qua SerpApi, bản demo)

Địa điểm chưa có ảnh thật (OpenStreetMap không có thẻ ảnh, Wikidata không có ảnh chính) được tìm ảnh trong `src/services/placePhotos`. Gói miễn phí của SerpApi chỉ có **250 lượt/tháng**, nên mọi bước đều tránh gọi trùng:

1. **Bộ nhớ trong phiên:** cùng một địa điểm không tìm hai lần trong một lần mở app.
2. **Firestore `placePhotos/{mã}` (dùng chung):** địa điểm đã có ảnh thì dùng ngay, **không tốn lượt**. Đã tìm mà không có kết quả phù hợp thì bỏ qua 30 ngày. Tài liệu cũ không có `v: 2` (từ các cách tìm trước đây) bị bỏ qua và được ghi đè khi tìm lại.
3. **Danh sách điểm du lịch của tỉnh** cũng có nguồn Google Maps: mỗi tỉnh tìm "điểm tham quan" và "công viên" (2 lượt, ~20 điểm nổi tiếng nhất xếp theo số lượt đánh giá, có sẵn ảnh thật), ghép trước Wikidata và OpenStreetMap, lưu Firestore 30 ngày dùng chung nên mỗi tỉnh chỉ tốn vài lượt một lần.
3. **Địa điểm mới:** xin một lượt trong **bộ đếm tháng dùng chung** (`serpApiUsage`, dừng ở 200 lượt, chừa dư cho kỳ tính của SerpApi), rồi tìm **tên địa điểm quanh toạ độ của nó** bằng `google_maps` (1 lượt). Chọn kết quả **đúng tên (so từ đặc trưng, bỏ dấu) và gần toạ độ** (trong 40 m nếu tên giống vừa phải, trong 150 m nếu tên giống nhiều), lấy ảnh đại diện Google Maps của kết quả đó rồi ghi vào Firestore cho người sau. Không có kết quả đúng thì ghi "không có ảnh".
4. Không dùng AI: kết quả Google Maps đã gắn với đúng một địa điểm (tên, toạ độ), nên chỉ cần so tên và khoảng cách bằng code.
5. Giới hạn thêm: tối đa 12 địa điểm mới mỗi lần mở app, 3 địa điểm tìm cùng lúc. SerpApi còn tự cache cùng một truy vấn 1 giờ (không tính lượt). Lỗi tạm thời (mất mạng, hết lượt) không được ghi vào Firestore.
6. Kết quả tìm kiếm chỉ dùng ảnh đã lưu, không tìm mới.

Cài đặt: tạo khoá ở https://serpapi.com/, đặt `SERPAPI_API_KEY` trong `.env` (RN, cần build lại app Android vì react-native-config đọc lúc build) hoặc `EXPO_PUBLIC_SERPAPI_API_KEY` (Expo, và trong biến môi trường EAS khi `eas update`). Không có khoá thì app vẫn chạy, chỉ không tìm ảnh mới (vẫn đọc ảnh đã lưu).

Hạn chế và rủi ro (chỉ chấp nhận cho bản demo):
- **Khoá API nằm trong ứng dụng** nên có thể bị trích ra và dùng hết lượt. Bản thương mại phải chuyển việc gọi sang Cloud Function.
- **Bản quyền:** ảnh là ảnh người dùng đóng góp trên Google Maps, không có giấy phép dùng lại. Không dùng cho bản thương mại.
- Địa điểm không có trên Google Maps (hoặc OSM ghi toạ độ lệch nhiều) sẽ không có ảnh.
- Quy tắc Firestore chỉ kiểm tra hình thức (đường dẫn https), không kiểm tra được ảnh có đúng địa điểm hay không.
- Link ảnh Google có thể hết hạn; app tự dùng ảnh dự phòng, cả hai lỗi thì hiện khung trống.

### Các collection

```
users/{uid}                       Hồ sơ người dùng (tên hiển thị, email)
  likes/{tripId}                  Các lịch trình mà người này đã thích
profiles/{uid}                    Ảnh đại diện (chuỗi ảnh nhỏ), mọi người đã đăng nhập xem được
trips/{tripId}                    Thông tin chung của một chuyến đi
  days/day-{n}                    Lịch trình của ngày thứ n: chủ đề và các điểm dừng
provinceAttractions/{provinceId}  Bản lưu dùng chung: điểm du lịch của một tỉnh
placePhotos/{key}                 Ảnh đại diện của một địa điểm (đường dẫn ảnh, trang Google Maps)
serpApiUsage/{YYYYMM}             Bộ đếm số lượt SerpApi đã dùng trong tháng (dùng chung)
```

### Một tài liệu `trips` trông như thế nào

```
{
  ownerId: "uid của chủ chuyến đi",
  ownerName: "Lan",
  title: "Hà Nội 3 ngày ăn chơi",
  provinceId: "ha-noi",
  startDate: "2026-12-12",
  dayCount: 3,
  people: 2,
  budgetPerPerson: 2000000,
  purposes: ["food", "chill"],
  description: "...",
  tips: ["Đi sớm để tránh đông", "..."],
  visibility: "public",        // hoặc "private"
  completed: false,
  stopCount: 8,                // tổng số điểm dừng của mọi ngày
  previewPhotos: [ ... ],      // tối đa 4 ảnh của các điểm dừng đầu
  likeCount: 12,
  postedAt: 1764000000000,     // thời điểm đăng công khai; null nếu chưa đăng
  ...
}
```

### Một tài liệu `days/day-1` trông như thế nào

```
{
  dayNumber: 1,
  theme: "Khám phá trung tâm",
  stops: [
    { id, name, time: "08:30", durationMin: 90, cost: 50000, note, lat, lng, kind, photo },
    ...
  ]
}
```

### Vì sao thiết kế như vậy

- **Các ngày tách thành tài liệu con** để sửa một ngày không phải ghi lại cả chuyến đi.
- **`stopCount` và `previewPhotos` nằm sẵn trong `trips`** để thẻ ở màn Cộng đồng hiện được "8 địa điểm" và vài ảnh mà không phải mở từng ngày ra đọc. Nếu không, mỗi thẻ sẽ tốn thêm vài lần đọc nữa (vấn đề "N+1 truy vấn").
- **Thích được lưu ở hai nơi** (`likeCount` trên chuyến đi, `likes` của người dùng) vì hai việc khác nhau: số tổng để sắp xếp và hiển thị, danh sách riêng để biết bạn đã thích gì.

### Quy tắc bảo mật (nói bằng lời)

Toàn bộ quy tắc nằm trong [firestore.rules](firestore.rules). Tóm tắt:

- **`users`, `likes`:** chỉ chính chủ đọc và ghi.
- **`profiles`:** người đã đăng nhập đọc được; chỉ chính chủ ghi; ảnh phải nhỏ (dưới khoảng 300 KB) để tài liệu không phình to.
- **`trips`:** đọc được nếu chuyến đi công khai hoặc bạn là chủ. Chỉ chủ mới sửa và xoá được. **Người khác chỉ được tăng hoặc giảm đúng 1 lượt thích** của chuyến công khai, không sửa được gì khác.
- **`days`:** quyền đọc và ghi theo chuyến đi cha.
- **`placePhotos`:** người đã đăng nhập đọc được. Chỉ tạo mới khi chưa có (không ghi đè ảnh đã có); bản "không có ảnh" chỉ làm mới được sau 30 ngày. Chỉ nhận đúng các trường, đường dẫn https, thời điểm do máy chủ đặt.
- **`serpApiUsage`:** mỗi lần chỉ được tăng đúng 1 và không quá 250.
- **`provinceAttractions`:** người đã đăng nhập đọc được; ghi bị ràng buộc về hình thức (chỉ hai trường `places` và `updatedAt`, tối đa 60 địa điểm, thời điểm do máy chủ đặt).
- Mọi thứ khác bị chặn mặc định.

---

## Các kỹ thuật tối ưu hiệu năng

### 1. Phân trang bằng con trỏ

**Vấn đề:** nếu tải mọi lịch trình công khai về máy rồi mới lọc và sắp xếp, ứng dụng chậm dần theo số lượng lịch trình và tốn lượt đọc.

**Cách làm:** mỗi lần chỉ hỏi Firestore 10 lịch trình, đã lọc và sắp xếp sẵn ở phía máy chủ. Trang kế tiếp bắt đầu ngay sau tài liệu cuối của trang trước (`startAfter`).

- Bộ lọc tỉnh và cách sắp xếp (mới nhất, phổ biến) được đẩy xuống truy vấn.
- Bộ lọc số ngày và ngân sách áp dụng trên các trang đã tải.
- Kéo xuống ở đầu danh sách để làm mới.

### 2. Đếm và cộng gộp ngay trên máy chủ

**Vấn đề:** muốn hiện "Hà Nội có 25 lịch trình" hay "tổng lượt thích" mà tải hết tài liệu về rồi đếm thì rất tốn.

**Cách làm:** dùng `getCountFromServer` và `getAggregateFromServer`. Firestore tự đếm và cộng rồi chỉ trả về con số, không tải tài liệu nào về máy. Dùng cho số lịch trình theo từng tỉnh và các số liệu ở màn Thống kê.

Top lịch trình ở màn Thống kê dùng `onSnapshot` kèm `limit(3)`, nên chỉ đọc đúng 3 tài liệu mỗi khi có thay đổi.

### 3. Hai lớp cache

| Lớp | Lưu ở đâu | Bao lâu | Lưu gì | Khi nào xoá |
| --- | --- | --- | --- | --- |
| Bộ nhớ ứng dụng | RAM của ứng dụng | 2 phút | Trang cộng đồng, số lượng theo tỉnh | Mất khi tắt app; tự xoá khi có ghi vào lịch trình công khai (sửa, đổi chế độ xem, xoá, làm mới số điểm) để không hiện dữ liệu cũ |
| Cache dùng chung | Firestore (`provinceAttractions`) | 30 ngày | Điểm du lịch của từng tỉnh | Hết hạn thì tải lại; gọi API lỗi mà còn bản cũ thì dùng tạm bản cũ |

Cache dùng chung là điểm đáng chú ý: điểm du lịch của một tỉnh gần như không đổi, nên chỉ người **đầu tiên** mở tỉnh phải chờ gọi Wikidata và OpenStreetMap (chậm). Mọi người sau đọc thẳng từ Firestore.

Chỉ ghi cache khi **cả ba nguồn** (Google Maps, Wikidata, OpenStreetMap) đều trả được dữ liệu. Nhờ vậy một lần Wikidata chậm hay lỗi không làm cả tỉnh bị kẹt với một danh sách nghèo trong 30 ngày.

### 4. Hiện sớm, bổ sung sau

Truy vấn Wikidata thường chậm. Thay vì bắt người dùng chờ, danh sách từ OpenStreetMap (nhanh) hiện trước, kèm dòng "Đang bổ sung thêm ảnh và mô tả...", rồi tự thay bằng danh sách đầy đủ khi Wikidata xong. Wikidata chờ tối đa 12 giây; quá hạn thì chỉ dùng OpenStreetMap.

### 5. Tải dần danh sách

Danh sách điểm du lịch, chỗ ăn, quán cà phê và danh sách ở màn Thêm địa điểm chỉ hiện 10 mục một lần, kèm nút "Tải thêm (10/45)". Quán ăn và quán cà phê chỉ được tải khi bạn mở đúng tab cần.

### 6. Batch (ghi nhiều tài liệu một lúc)

Những thao tác cần ghi vào nhiều tài liệu đều dùng `writeBatch`, nghĩa là **hoặc ghi hết hoặc không ghi gì**:

| Thao tác | Ghi những gì trong một batch |
| --- | --- |
| Thích / bỏ thích | Tài liệu `likes` và `likeCount` của chuyến đi |
| Tạo chuyến đi | Tất cả các ngày trống của chuyến đi |
| "Dùng lịch trình này" | Sao chép mọi ngày sang chuyến đi mới |
| Đổi số ngày | Thêm các ngày mới hoặc xoá các ngày thừa |
| Xoá chuyến đi | Xoá mọi ngày của chuyến đi |

### Chỉ mục Firestore cần tạo

**Chỉ mục là gì?** Khi truy vấn vừa lọc vừa sắp xếp trên nhiều trường, Firestore cần một "mục lục" riêng để trả kết quả nhanh. Chưa tạo thì truy vấn báo lỗi `FAILED_PRECONDITION`.

**Cách tạo đơn giản nhất:** chạy ứng dụng, mở màn tương ứng; trong log sẽ có lỗi kèm một đường dẫn. Mở đường dẫn đó trên trình duyệt và bấm tạo.

| Truy vấn | Các trường của chỉ mục (theo thứ tự) |
| --- | --- |
| Cộng đồng, mọi tỉnh, mới nhất | `visibility` tăng, `postedAt` giảm |
| Cộng đồng, mọi tỉnh, phổ biến | `visibility` tăng, `likeCount` giảm |
| Cộng đồng, một tỉnh, mới nhất | `visibility` tăng, `provinceId` tăng, `postedAt` giảm |
| Cộng đồng, một tỉnh, phổ biến | `visibility` tăng, `provinceId` tăng, `likeCount` giảm |
| Thống kê: đếm lịch trình đã có lượt thích | `visibility` tăng, `likeCount` tăng |

Danh sách này được suy ra từ các truy vấn trong mã; tên và hướng sắp xếp chính xác do Firestore gợi ý trong log.

---

## Đo hiệu năng bằng Firebase Performance Monitoring

Ứng dụng ghi thời gian những thao tác quan trọng bằng "trace" tuỳ biến, xem được tại Firebase Console → Release & Monitor → Performance → Custom traces. Mỗi trace có thể kèm thuộc tính (ví dụ lấy từ mạng hay từ cache) để lọc và so sánh.

| Trace | Đo cái gì | Thuộc tính |
| --- | --- | --- |
| `community_first_page` | Tải trang đầu của Cộng đồng | `scope` (tỉnh), `sort`, `source` (mạng hoặc cache) |
| `community_next_page` | Tải các trang tiếp theo | |
| `community_stats` | Tải màn Thống kê | |
| `search_places` | Tìm kiếm địa điểm | |
| `province_attractions` | Tải điểm du lịch của tỉnh tới khi đủ dữ liệu | `source`: `firestore`, `firestore_stale` hoặc `network` |
| `province_attractions_first_paint` | Tới lúc thấy danh sách đầu tiên | |
| `attractions_firestore_read` | Đọc cache trên Firestore | `result`: `hit`, `stale` hoặc `miss` |
| `attractions_wikidata`, `attractions_osm` | Từng nguồn dữ liệu bên ngoài | |

**Gợi ý khi xem kết quả:** lọc `province_attractions` theo `source` để so sánh thời gian khi lấy từ Firestore với khi gọi API bên ngoài; lọc `community_first_page` theo `source` để thấy tác dụng của cache.

Mọi trace đi qua hàm `measure` trong `src/services/performance.ts`. Việc đo bị lỗi (ví dụ máy không có Google Play Services) không bao giờ làm hỏng thao tác đang được đo.

Lưu ý: khi chạy bản debug (qua Metro), thời gian khởi động app lớn hơn nhiều so với bản release vì JavaScript được nạp từ máy tính; không nên dùng số `_app_start` của bản debug để đánh giá.

---

## Cài đặt và chạy ứng dụng

### Yêu cầu

- Node.js 22.11 trở lên
- JDK 17
- Android SDK, cùng giả lập hoặc điện thoại Android bật USB debugging
- (Chỉ khi chạy iOS) máy Mac có Xcode và CocoaPods

Hướng dẫn chuẩn bị môi trường: [React Native – Set Up Your Environment](https://reactnative.dev/docs/set-up-your-development-environment).

### Bước 1: Cài thư viện

```sh
npm install
```

### Bước 2: Tạo file `.env`

Sao chép file mẫu rồi điền giá trị của bạn:

```sh
cp .env.example .env
```

| Biến | Ý nghĩa | Lấy ở đâu |
| --- | --- | --- |
| `GEOAPIFY_API_KEY` | Khoá API Geoapify (địa điểm, tìm kiếm) | https://myprojects.geoapify.com |
| `GOOGLE_WEB_CLIENT_ID` | Web client ID để đăng nhập Google | Firebase console → Authentication → Sign-in method → Google → Web SDK configuration |

**Quan trọng:** file `.env` không được commit lên Git, và **không điền khoá thật vào `.env.example`** (file này được commit).

### Bước 3: Cấu hình Firebase

1. Tạo dự án trên Firebase console. Bật **Authentication** (Email/Password và Google) và **Firestore**.
2. Thêm ứng dụng Android vào dự án, tải `google-services.json` và đặt vào `android/app/` (file này không được commit).
3. Thêm mã SHA-1 của ứng dụng vào Firebase để đăng nhập Google hoạt động.
4. Mở file [firestore.rules](firestore.rules), chép toàn bộ nội dung vào Firebase console → Firestore → Rules, rồi bấm **Publish**.
5. Tạo các chỉ mục ở mục [Chỉ mục Firestore cần tạo](#chỉ-mục-firestore-cần-tạo).

### Bước 4: Chạy

```sh
npm start          # bật Metro (máy chủ phát mã JavaScript)
npm run android    # build và chạy trên Android
```

Chạy trên iOS (cần máy Mac), lần đầu:

```sh
bundle install
bundle exec pod install --project-directory=ios
npm run ios
```

### Các lệnh thường dùng

| Lệnh | Tác dụng |
| --- | --- |
| `npm start` | Chạy Metro bundler |
| `npm run android` | Build và chạy trên Android |
| `npm run ios` | Build và chạy trên iOS |
| `npm run lint` | Kiểm tra phong cách mã bằng ESLint |
| `node node_modules/typescript/bin/tsc --noEmit` | Kiểm tra kiểu TypeScript |

### Sau khi sửa mã, cần làm gì?

| Bạn vừa sửa | Việc cần làm |
| --- | --- |
| Mã TypeScript trong `src/` | Lưu file; ứng dụng tự tải lại. Nếu không, nhấn `R` trong cửa sổ Metro. |
| `.env` | Build lại ứng dụng (`npm run android`) vì `react-native-config` đọc lúc build. |
| Thêm hoặc bớt thư viện có mã native | Build lại ứng dụng. |
| `firestore.rules` | Chép lại lên Firebase console và Publish. |

---

### Build và chạy bằng PowerShell trên Windows

1. Chuẩn bị `android/app/google-services.json` của ứng dụng Firebase Android có
   package name `com.vietgo.app`. File `.env` chỉ cung cấp các biến cho
   `react-native-config`, không thay thế file cấu hình Firebase này.
   Nếu build báo `:app:processDebugGoogleServices` / `File google-services.json is missing`,
   cần bổ sung file thật của dự án Firebase trước khi build tiếp.
2. Trong thư mục gốc, kiểm tra TypeScript bằng `npx.cmd tsc --noEmit`.
   Dùng đuôi `.cmd` để tránh lỗi PowerShell chặn `npm.ps1` / `npx.ps1`;
   không cần thay đổi Execution Policy.
3. Build APK debug, không mở ứng dụng hay Metro:

   ```powershell
   cd D:\Mobile\VietGo\android
   .\gradlew.bat :app:assembleDebug --console=plain --no-daemon
   ```

   APK được tạo tại `android/app/build/outputs/apk/debug/app-debug.apk`.
   `--no-daemon` giúp tiến trình Gradle dành cho lần build này tự dừng khi hoàn tất.
   Không bỏ qua `processDebugGoogleServices` khi build bản dùng để chạy ứng dụng.
4. Để tự chạy, mở giả lập hoặc kết nối điện thoại, sau đó dùng hai terminal tại
   thư mục gốc dự án:

   ```powershell
   # Terminal 1: Metro (giữ terminal này mở)
   npm.cmd start
   ```

   ```powershell
   # Terminal 2: build, cài đặt và mở ứng dụng
   npm.cmd run android -- --no-packager
   ```

   Khi muốn dừng Metro, nhấn `Ctrl+C` ở terminal 1.

Nếu gặp `Unable to delete directory` tại `build/intermediates/cxx` và log
`configure_stdout.txt` / `configure_stderr.txt` đang bị khóa, dừng lệnh
`run-android` hoặc build Gradle đang chạy ở terminal khác bằng `Ctrl+C`.
Chỉ chạy một lệnh build tại một thời điểm, sau đó chạy lại `assembleDebug`.
Không cần xóa toàn bộ cache hay cài lại dependencies cho lỗi khóa file này.

## Cấu trúc thư mục

```
src/
  assets/       Hình ảnh dùng trong ứng dụng
  components/   Thành phần giao diện dùng chung, mỗi thành phần một file
                (AppText, Button, AnimatedSheet, ProvincePickerModal, ...)
  constants/    Hằng số: tên app, cấu hình HTTP, chuyến đi, nội dung trợ giúp
  context/      React context (AuthContext: trạng thái đăng nhập toàn app)
  feedback/     Hệ thống thông báo của app: thông báo nhỏ tự biến mất (toast) và hộp thoại xác nhận
  data/         Dữ liệu tĩnh: danh sách tỉnh/thành, ảnh tỉnh, bộ ảnh minh hoạ theo loại, tiện ích ảnh Commons
  hooks/        Hook dùng lại: useAuth, useMyTrips, usePagedPublicTrips,
                useProvinceAttractions, useKeyboardLift, ...
  map/          HTML bản đồ, kiểu dữ liệu và vùng miền
  navigation/   Điều hướng: Root (chọn luồng) → Auth | MainTab (5 tab) và thanh tab tự thiết kế
  screens/      Màn hình, chia theo tính năng: auth, discover, map, nearby, search,
                province, place, trips, community, stats, profile, notifications
  services/     Nơi duy nhất gọi Firebase và API ngoài: auth, trip, user, profile,
                attractions, geoapify, wikimedia, performance, ...
  theme/        Màu, khoảng cách, bo góc, cỡ chữ, đổ bóng
  types/        Kiểu dữ liệu dùng ở nhiều nơi
  ui/           Thành phần giao diện nhỏ (Avatar, Card, Chip, tokens, ...)
  utils/        Hàm thuần: kiểm tra dữ liệu nhập, dịch lỗi Firebase, định dạng ngày/tiền/khoảng cách
android/        Mã dự án Android
ios/            Mã dự án iOS
firestore.rules Quy tắc bảo mật Firestore
```

---

## Quy ước viết mã

- **Màn hình không gọi Firebase trực tiếp.** Mọi truy cập dữ liệu đi qua `src/services`.
- **Logic dùng lại được tách thành hook** trong `src/hooks`.
- **Mỗi thành phần giao diện một file.**
- **Báo cho người dùng bằng `feedback`** (`src/feedback`), không dùng `Alert.alert` của hệ thống: `feedback.success/error/warning/info` cho thông báo nhỏ, `feedback.confirm` cho câu hỏi xác nhận.
- **Màu, khoảng cách, cỡ chữ lấy từ token** trong `src/theme` và `src/ui/tokens`, không viết cứng.
- Bảng màu chính: xanh teal, kem và san hô; không dùng màu tím.
- Nút chưa làm thì ghi rõ "sắp có".
- **Không commit khoá bí mật:** `.env` và `google-services.json` nằm ngoài Git.
- Chạy `npm run lint` và kiểm tra kiểu trước khi commit.

---

## Hạn chế đã biết

- **Hai tính năng AI** đã có code; chưa xác nhận hoạt động đầu cuối với Gemini/App Check trên thiết bị sau bản sửa lỗi 25/11/2026.
- **Cache điểm du lịch trên Firestore** cho phép mọi người dùng đã đăng nhập ghi vào `provinceAttractions`. Quy tắc chỉ kiểm tra hình thức dữ liệu (đúng hai trường, tối đa 60 địa điểm), không kiểm tra nội dung, nên về lý thuyết người có kỹ thuật có thể ghi dữ liệu sai. Hướng cải thiện cho bản thương mại: chuyển việc gọi API và ghi cache sang Cloud Function (cần gói Firebase Blaze) và đặt quy tắc ghi là `false` cho ứng dụng.
- Danh sách điểm du lịch phụ thuộc Wikidata và OpenStreetMap: tỉnh nào thiếu dữ liệu thì danh sách ngắn.
- Mới kiểm tra trên Android; chưa kiểm tra đầy đủ trên iOS.
- Chưa có bài kiểm thử tự động.
- Bản đồ chỉ để minh hoạ, không chỉ đường.

---

## Xử lý sự cố

| Triệu chứng | Nguyên nhân thường gặp | Cách xử lý |
| --- | --- | --- |
| Đăng nhập Google báo lỗi cấu hình | Thiếu `GOOGLE_WEB_CLIENT_ID` hoặc thiếu SHA-1 trên Firebase | Điền biến trong `.env`, thêm SHA-1, khởi động lại Metro bằng `npm start -- --reset-cache` rồi build lại |
| Build Android lỗi liên quan `google-services.json` | File chưa nằm đúng chỗ | Đặt file vào `android/app/` |
| Đổi `.env` mà không có tác dụng | `react-native-config` đọc lúc build | Build lại: `npm run android` |
| Màn Cộng đồng hoặc Thống kê báo lỗi, log có `FAILED_PRECONDITION` | Thiếu chỉ mục Firestore | Mở đường dẫn trong log để tạo, hoặc tạo theo bảng [Chỉ mục](#chỉ-mục-firestore-cần-tạo) |
| Điểm du lịch của tỉnh không hiện hoặc không lưu cache | Chưa Publish quy tắc mới (có `provinceAttractions`), hoặc chưa đăng nhập | Chép lại `firestore.rules` lên Firebase và Publish |
| Build Android lỗi `unknown target 'react_codegen_...'` sau khi gỡ một thư viện native | Bộ nhớ đệm C++ còn nhắc thư viện cũ | Xoá thư mục `android/app/.cxx` rồi build lại |
| Kéo thả điểm dừng không có tác dụng | Chạm không trúng biểu tượng ≡ ở bên phải thẻ | Chạm giữ vào biểu tượng ≡ rồi kéo |
| Danh sách điểm du lịch chậm ở lần mở đầu tiên của một tỉnh | Phải gọi Wikidata và OpenStreetMap | Bình thường; các lần sau đọc từ cache nên nhanh hơn |

---

## Giải thích thuật ngữ

| Thuật ngữ | Nghĩa |
| --- | --- |
| Firestore | Cơ sở dữ liệu đám mây của Firebase, lưu dữ liệu dạng "collection" (bộ sưu tập) chứa các "tài liệu" |
| Thời gian thực (`onSnapshot`) | Ứng dụng "đăng ký nghe" một truy vấn; mỗi khi dữ liệu đổi, Firestore tự báo và màn hình tự cập nhật |
| Phân trang | Chia danh sách dài thành từng trang nhỏ, chỉ tải trang đang cần |
| Con trỏ (`startAfter`) | Đánh dấu "tôi đã tới tài liệu này", trang sau bắt đầu ngay sau đó |
| Chỉ mục | "Mục lục" giúp Firestore trả kết quả nhanh cho các truy vấn lọc kết hợp sắp xếp |
| Batch | Gói nhiều thao tác ghi vào một lần: hoặc thành công hết hoặc không gì cả |
| Cache | Lưu tạm kết quả để lần sau không phải tải lại |
| Lazy loading | Chỉ tải khi cần (ví dụ cuộn tới đâu tải tới đó) |
| Trace | Một phép đo thời gian có tên trong Firebase Performance Monitoring |
| Metro | Máy chủ phát mã JavaScript cho ứng dụng React Native khi đang phát triển |
| Hook | Hàm đặc biệt của React để dùng lại logic có trạng thái giữa các màn hình |

---

## Nguồn dữ liệu và ghi công

- Địa điểm: © OpenStreetMap contributors · Powered by Geoapify.
- Điểm du lịch và mô tả: Wikidata (CC0).
- Ảnh tỉnh: Wikimedia Commons, kèm tác giả và giấy phép. Ảnh địa điểm tự tìm (bản demo): ảnh đại diện trên Google Maps qua SerpApi, ghi nguồn "Google Maps".
- Nền bản đồ: OpenFreeMap và MapLibre.

## Firebase AI Logic: cấu hình và vận hành

### Phiên bản và Free Tier

- Tất cả `@react-native-firebase/{app,auth,firestore,perf,ai,app-check}` được ghim **27.1.0**, đúng peer dependency `app: 27.1.0`; `npm.cmd ls` không báo xung đột.
- Model mặc định tập trung trong `src/constants/ai.ts`: **`gemini-3.5-flash-lite`**. Đã đối chiếu [danh sách Firebase AI Logic](https://firebase.google.com/docs/ai-logic/models), [bảng giá Gemini Developer API](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.5-flash-lite) và source/type của SDK cài tại máy ngày 24/11/2026. Model được liệt kê hỗ trợ và có Free Tier cho input/output; quota thực tế còn tùy dự án, khu vực và thời điểm.
- Dùng `GoogleAIBackend`, không dùng Vertex/Agent Platform, Cloud Functions, backend riêng hay công cụ Google Search/Maps. Không bật billing hoặc tự chuyển model khi lỗi.
- Giữ Firebase **Spark**. Không liên kết Cloud Billing để thử tính năng. Hết quota thì chờ hạn mức được cấp lại; Free Tier không đảm bảo số yêu cầu cố định. Nếu dự án đã có billing từ trước, chủ dự án phải tự kiểm tra chính sách chi phí.
- Không thêm Gemini API key vào `.env` hoặc ứng dụng. Key Gemini do quy trình Firebase AI Logic quản lý phía proxy. `google-services.json` là cấu hình ứng dụng Firebase hiện có, không phải chỗ để thêm Gemini key.
- Tài liệu API dùng để đối chiếu: [RNFirebase AI Logic](https://rnfirebase.io/ai/usage), [RNFirebase App Check](https://rnfirebase.io/app-check/usage), [Firebase AI pricing](https://firebase.google.com/docs/ai-logic/pricing). Không cấu hình temperature/topK/topP cho model này. SDK dùng `startChat().sendMessage()`, `Schema.object/array/string/integer` và `responseMimeType: application/json`.

### Các bước cần làm thủ công trên Console

1. Mở đúng dự án Firebase tương ứng `android/app/google-services.json`, xác nhận đang dùng Spark. Vào **Firebase AI Logic → Get started**, chọn **Gemini Developer API**; hoàn tất bật API và chấp nhận điều khoản theo hướng dẫn. Không chọn luồng nâng cấp Blaze. Nếu Console yêu cầu billing cho lựa chọn khác, quay lại Gemini Developer API/model Free Tier.
2. Trong **App Check**, đăng ký ứng dụng Android `com.vietgo.app` với **Play Integrity**. Thêm SHA-256 của chứng thư ký đúng bản phát hành (kể cả chứng thư Play App Signing nếu phân phối qua Play). Liên kết đúng cloud project theo hướng dẫn Console. Kiểm tra điều kiện nhận diện ứng dụng/thiết bị cho kênh phân phối; bản sideload không đương nhiên đạt điều kiện như bản qua Play.
3. Khi phát triển, code chọn `debug` theo `__DEV__`. Tự chạy app, bấm gửi AI một lần để SDK tạo debug token. Xem token trong Android Logcat, ví dụ `adb logcat -s DebugAppCheckProvider`, rồi thêm vào **App Check → ứng dụng Android → Manage debug tokens**. Token là bí mật: không đưa vào Git, README, `.env` chia sẻ hay ảnh chụp công khai. Thử gửi lại sau khi đăng ký. Không cần Gemini API key.
4. Kiểm tra metrics App Check rồi bật/xác nhận **enforcement cho Firebase AI Logic**. Không tắt enforcement để né lỗi. Nếu muốn enforce thêm Firestore/Auth, cần khởi tạo App Check sớm ở luồng khởi động và kiểm thử tất cả luồng hiện có trước; triển khai này xác minh token trước mỗi yêu cầu AI.
5. **Firestore → Rules**: Publish toàn bộ `firestore.rules` mới. `users/{uid}/aiChats` và `turns` chỉ chính uid được truy cập, giới hạn kích thước trường, timestamp do server cấp. Quy tắc `days` dùng `getAfter` khi tạo/cập nhật để batch AI ghi cha và ngày nguyên tử; xóa vẫn kiểm tra cha hiện tại. Không cần composite index mới cho lịch sử AI (chỉ `orderBy(updatedAt)` hoặc `orderBy(createdAt)` dưới đường dẫn uid/chat).
6. Kiểm tra model và quota trong Firebase AI Logic / Google AI Studio của cùng dự án. Thử một câu hỏi ngắn và một lịch trình 1 ngày. Nếu model trả 404 hoặc 429, kiểm tra quyền/quota/model; ứng dụng không tự nâng cấp gói hay chuyển sang model tính phí.
7. **Performance → Custom traces**: sau khi có lượt gọi thật, kiểm tra `ai_assistant_response`, `ai_trip_generation`, `result=ok/error` và `source`. Trace không ghi prompt, câu trả lời, uid hoặc email. Dữ liệu Performance có thể xuất hiện chậm.

Khi phát hành Android, phải cấu hình keystore phát hành thật thay cấu hình ký debug đang có sẵn trong dự án. Bundle release chọn `playIntegrity`, không chứa debug token. iOS dùng `appAttestWithDeviceCheckFallback` khi release; cần tự cấu hình Firebase iOS/App Attest và chạy CocoaPods trên macOS. Chưa kiểm thử iOS.

### Sửa lỗi AI và chẩn đoán debug (25/11/2026)

- Assistant đã chuyển sang `startChat({ history }).sendMessage()` non-streaming. Ngữ cảnh, Markdown, lưu lịch sử, khóa gửi và retry chỉ lưu khi Firestore lỗi được giữ nguyên. Không còn gọi bộ phân tích SSE. Giới hạn đầu ra Assistant hiện là 4.096 tokens; Planner giữ 8.192 tokens. `MAX_TOKENS`, phản hồi rỗng và phản hồi bị chặn được phân biệt trước khi đọc/lưu nội dung.
- SDK 27.1.0 ném `AI/parse-failed: Failed to parse stream` khi luồng kết thúc mà còn đoạn không khớp định dạng SSE. Log cũ chứng minh lỗi xảy ra tại bộ đọc stream, nhưng chưa xác định được vì sao dữ liệu SSE không hoàn chỉnh (mạng, transport hay dịch vụ). Không có bằng chứng Hermes không tương thích.
- SDK dùng `AI/fetch-error` cả cho HTTP 400. Bộ phân loại cũ coi chữ `fetch` là lỗi mạng, che mất lỗi HTTP/schema của Planner. Nay giữ nguyên lỗi gốc trong `AIStageError.cause`, đọc HTTP status và phân biệt App Check/Auth/quota/model/schema/network/timeout/JSON/Firestore. Chưa có log gốc để kết luận nguyên nhân runtime Planner là HTTP 400 hay hai lỗi có cùng nguyên nhân.
- Schema vẫn yêu cầu JSON có cấu trúc rõ ràng. `placeId` dùng string thay enum chứa tới 40 ID dài để giảm độ phức tạp schema; validator vẫn bắt buộc ID thuộc nguồn thật, không trùng, đúng số ngày/giờ/chi phí. Tất cả `cost` và `extraCost` tính mỗi người; tổng không vượt `budgetPerPerson`, tổng nhóm nhân `people`. Không gửi thông tin hồ sơ hoặc log danh sách địa điểm.
- Thứ tự: Auth có người đăng nhập → cấu hình provider App Check → `getToken` thành công → tạo Firebase AI Logic với App Check → probe debug → yêu cầu thực tế. `auth: ok` chỉ xác nhận trạng thái đăng nhập local; `app-check: ok` xác nhận SDK lấy được token, chưa chứng minh Gemini chấp nhận yêu cầu. Không thêm Auth enforcement hoặc thay đổi luồng đăng nhập.
- Trong debug, lượt AI đầu tiên chạy thêm `generateContent('Reply with OK.')` không history, system instruction, streaming, responseSchema hoặc responseMimeType, tối đa 256 tokens/20 giây. Chỉ sau probe thành công mới gọi tính năng. Thành công được nhớ trong phiên JavaScript; lỗi dừng thao tác, chỉ thử lại khi người dùng bấm. Reload JavaScript chạy probe lại. Probe dùng một lượt quota thật; release không chạy probe.
- Log `[VietGo AI]` là JSON một dòng gồm stage, model, durationMs, code, message/stack đã lọc và HTTP status nếu SDK cung cấp. Không log prompt, phản hồi, token, API key, uid, email hay headers. Stack chỉ giữ frame, bỏ dòng thông điệp có thể chứa dữ liệu. SDK/native vẫn có log riêng: không chia sẻ toàn bộ Logcat, đặc biệt tag DebugAppCheckProvider.
- Đọc log lần lượt: `app-check` → `connection-probe` → `assistant.response` hoặc `places.filtered`/`planner.generate`/`planner.response`/`planner.json`/`planner.validation` → `firestore.*`. `places.filtered` ghi số ứng viên, số được chọn và nguồn cache/network; lỗi nguồn riêng có stage `places.attractions`, `places.geoapify`, `places.cache-source`. `connection-probe: ok` là bằng chứng một request Gemini đơn giản đã thành công, không thay thế kiểm thử Planner và Firestore.
- Phiên bản thực tế: React Native 0.88.0, Hermes bật, React 19.3.0, RNFirebase 27.1.0 đồng bộ, Android Firebase BoM 35.0.2, react-native-fetch-api 3.0.0, web-streams-polyfill 4.5.1. Peer dependencies hợp lệ; chữ ký Networking.sendRequest của transport khớp RN hiện tại. Không nâng dependencies hoặc sửa node_modules. Kiểm tra này không chứng minh transport chạy đúng trên thiết bị.
- Model vẫn `gemini-3.5-flash-lite`: [Firebase liệt kê stable và hỗ trợ](https://firebase.google.com/docs/ai-logic/models), [Gemini Developer API có Free Tier input/output](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite). [RNFirebase có sendMessage và AbortSignal](https://rnfirebase.io/ai/usage), [App Check hỗ trợ provider và getToken đang dùng](https://rnfirebase.io/app-check/usage). Khả dụng/quota của dự án phải xác nhận bằng runtime.

Bạn đã đăng ký debug token: không cần tạo Gemini key hoặc đăng ký lại nếu token thuộc đúng bản cài/app/project. Chỉ kiểm tra Console theo stage lỗi: App Check metrics/enforcement; Firebase AI Logic đã bật Gemini Developer API; quota/model; Firestore Rules đã publish. Giữ Spark và không tắt App Check.

Kiểm tra bản sửa ngày 25/11/2026: `npx.cmd tsc --noEmit` qua; `npm.cmd run lint` qua với 0 lỗi/284 cảnh báo; Jest 65/65 test qua (6 suite); Android `:app:assembleDebug --console=plain --no-daemon` BUILD SUCCESSFUL. Test dùng mocks để kiểm tra lỗi, non-streaming, history/retry và probe, không dùng phản hồi giả trong ứng dụng. **Chưa kiểm thử request Gemini/App Check/Firestore thật sau sửa** vì không tự chạy app. Expo Go vẫn không hỗ trợ AI native; không thay đổi fallback Expo.

Chạy thủ công (hai cửa sổ PowerShell, thiết bị do bạn tự kết nối):

```powershell
# Cửa sổ 1
Set-Location D:\Mobile\VietGo
npm.cmd start

# Cửa sổ 2: --no-packager tránh mở thêm Metro
Set-Location D:\Mobile\VietGo
adb devices
npm.cmd run android -- --no-packager
adb logcat -v time ReactNativeJS:I '*:S' |
  Select-String -SimpleMatch '[VietGo AI]' |
  Tee-Object -FilePath "$env:TEMP\vietgo-ai-runtime.log"
```

Sau khi bật Logcat, gửi một câu hỏi ngắn rồi câu hỏi tiếp nối; thử Planner 1 ngày và 7 ngày, xem trước và xác nhận lưu riêng tư. Gửi các dòng `[VietGo AI]` của lần lỗi, không gửi token. Không tự khởi động Metro/app/emulator trong quá trình sửa code. Build APK và unit test không phải kiểm thử Gemini thật.

### Luồng AI Assistant

Khám phá → **Hỏi VietGo AI về chuyến đi** → nhập câu hỏi → xác minh App Check → Gemini non-streaming → Markdown → lưu cặp hội thoại và metadata bằng `writeBatch`.

- Tối đa 2.000 ký tự/câu hỏi, 4.096 output tokens, 16.000 ký tự câu trả lời; timeout toàn thao tác AI 90 giây. Gửi ngữ cảnh tối đa 6 cặp gần nhất và 12.000 ký tự, luôn giữ trọn cặp user/model. Lượt quá dài có thể không còn nằm trong ngữ cảnh lần sau.
- Lịch sử nằm ở `users/{uid}/aiChats/{chatId}/turns/{turnId}`, không gửi hồ sơ Auth, email, GPS hay chuyến đi khác cho AI. Chat là văn bản người dùng chủ động nhập. Free Tier có chính sách sử dụng nội dung theo điều khoản nhà cung cấp; tránh nhập dữ liệu nhạy cảm.
- Lịch sử phân trang 20 hội thoại/lần và 20 cặp/lần; có nút tải cũ hơn. Hội thoại mới chỉ được tạo trên Firestore sau câu trả lời hoàn tất đầu tiên. Phản hồi dang dở/lỗi không đưa vào ngữ cảnh hoặc lịch sử thành công.
- Khóa bằng ref ngay khi gửi để chặn nhấn liên tiếp. Rời màn hình/hủy đăng nhập hủy request, bỏ kết quả muộn. Nếu AI thành công nhưng lưu lỗi, **Thử lại** chỉ ghi lại cùng ID, không tốn thêm lượt gọi Gemini. Timeout ghi Firestore không đồng nghĩa chắc chắn ghi thất bại; bản ghi có thể đồng bộ khi có mạng lại.
- Markdown không tự tải ảnh hoặc mở URL do AI sinh. Có loading, lỗi mạng/quota/App Check/phản hồi rỗng và nút thử lại. AI tư vấn không có dữ liệu thời gian thực; kiểm tra giá/giờ mở cửa trước khi đi.

### Luồng AI Trip Planner

Chuyến đi → **Tạo chuyến đi bằng AI** → chọn tỉnh, ngày đi, 1–7 ngày, 1–30 người, ngân sách cả chuyến mỗi người, sở thích → tải địa điểm → Gemini JSON → kiểm tra → xem trước/chỉnh sửa → **Xác nhận lưu chuyến đi riêng tư** → màn Lịch trình hiện có.

- Tái sử dụng `attractionsNear` (cache `provinceAttractions`, Wikidata, Geoapify) và `placesPoolAround` cho quán ăn/cà phê. Tập nguồn tối đa 40 địa điểm, bỏ trùng, tọa độ không hợp lệ hoặc cách tâm tỉnh hơn 30 km. Đây là vùng quanh tâm tham chiếu, không phải toàn địa giới tỉnh; không dùng `city` đại diện để giả định tọa độ thành phố khác. Nếu không đủ nguồn thì báo lỗi, không sinh địa điểm thay thế.
- Schema trả `title`, `extraCost`, `days[{dayNumber,theme,stops[{placeId,time,durationMin,cost}]}]`. Tất cả trường bắt buộc; `placeId` dùng enum danh sách nguồn. `extraCost` gồm ăn uống/lưu trú/di chuyển chưa tính trong các điểm dừng, theo **mỗi người cho cả chuyến**.
- Validator độc lập kiểm tra kiểu, trường ngoài schema, số ngày, ngày đi có thật và không ở quá khứ, ID, không trùng địa điểm, giờ HH:MM, thời lượng 30–600 phút, không chồng giờ/qua nửa đêm, ít nhất 15 phút giữa điểm dừng, số nguyên không âm, tổng `cost + extraCost <= budgetPerPerson`. Khoảng di chuyển là gợi ý, không thay thế định tuyến giao thông thật.
- Tên/ảnh/tọa độ/loại lấy lại từ tập nguồn, không lấy từ model. Không có trường số sao/đánh giá. Ngân sách hợp lệ 1–100.000.000 VND/người. Tối đa 5 điểm/ngày; kiểm tra lại sau chỉnh sửa và trước lưu.
- Bản xem trước sửa tên/chủ đề/giờ/thời lượng/chi phí, bỏ hoặc thêm điểm từ tập nguồn. Có tổng ước tính mỗi người và cả nhóm, cảnh báo vượt ngân sách. Chi phí ngoài điểm dừng lưu vào `tips`; chi phí từng điểm lưu `TripStop.cost` và nhãn ước tính trong `note`/`description`.
- `tripService.saveAITrip` dùng một `writeBatch` cho `Trip` và toàn bộ `TripDay`, giữ ID khi retry, `visibility=private`, `postedAt=null`. Không tự mở bước đăng công khai. Sau lưu dùng các màn sửa chuyến đi/lịch trình có sẵn.

### Expo Go riêng

Không tìm thấy thư mục `VietGo_Expo` trong workspace và các thư mục dự án đã kiểm tra; chưa chỉnh hoặc chạy bản Expo thực tế. Hai tính năng AI native **không hỗ trợ Expo Go**.

Khi đồng bộ UI mới sang dự án Expo, chép `src/screens/ai/AIUnavailableScreen.tsx` và `compat/expo/aiResolver.js`, rồi bọc cấu hình Metro **của dự án Expo riêng** (không áp dụng cho bản CLI):

```js
const { getDefaultConfig } = require('expo/metro-config');
const { withVietGoAIFallback } = require('./compat/expo/aiResolver');
const config = getDefaultConfig(__dirname);
// Giữ các cấu hình/adapter Firebase JS SDK hiện có của bản Expo ở đây.
module.exports = withVietGoAIFallback(config, __dirname);
```

Resolver thay hai entry màn AI ngay lúc phân giải module bằng màn thông báo hạn chế, nên không đi vào hook/service native của AI. Không chỉ dùng `if (Expo)` trong JSX vì static import vẫn có thể gây lỗi. Không sao chép đè `tripService.ts` native lên adapter Firebase JS SDK riêng của Expo. Đã kiểm thử resolver, chưa kiểm thử bundle/thiết bị Expo thực tế.

### Kết quả kiểm tra và checklist chạy thật

Kiểm tra tại máy ngày 24/11/2026:

| Kiểm tra | Kết quả |
| --- | --- |
| `npx.cmd tsc --noEmit` | Qua |
| `npm.cmd run lint` | Qua, 0 lỗi; 273 cảnh báo hiện có chủ yếu inline style |
| `npx.cmd jest --runInBand` | 48 ca qua, 3 suite; fixtures/mocks chỉ nằm trong tests |
| `gradlew.bat :app:assembleDebug --console=plain --no-daemon` | BUILD SUCCESSFUL; không bỏ qua Google Services hoặc bước kiểm tra nào |
| Bundle Android bằng `react-native bundle --dev false` | Qua; dùng bundler một lần, không khởi động Metro dev server hoặc ứng dụng |
| Gọi Gemini, App Check token thật, Firestore rules trên emulator/máy chủ | **Chưa kiểm thử**; cần cấu hình Console và chạy thiết bị |
| iOS / Expo Go thực tế | **Chưa kiểm thử** |

APK: `android/app/build/outputs/apk/debug/app-debug.apk`. Build còn cảnh báo Gradle/API deprecated từ thư viện. Bundle có cảnh báo `web-streams-polyfill` exports của dependency SDK; Metro phân giải file fallback thành công, không sửa hoặc vô hiệu hóa kiểm tra dependency.

Sau cấu hình, tự kiểm tra:

1. Debug token đã đăng ký: chat hai lượt, quan sát loading và câu trả lời hoàn chỉnh, đóng/mở lại lịch sử, tạo chat mới. Dùng tài khoản khác kiểm tra không thấy/không đọc được đường dẫn lịch sử của tài khoản cũ.
2. Chưa đăng ký token hoặc token bị thu hồi: AI phải báo App Check, không có câu trả lời giả. Bản release qua kênh Play đã cấu hình phải lấy token Play Integrity.
3. Mất mạng trước/trong yêu cầu AI và lúc lưu: không lưu phản hồi dở, thử lại không nhân đôi lượt/chuyến đi. Nhấn gửi/lưu liên tục chỉ tạo một thao tác đang chạy. Rời màn hình trong lúc gọi không hiện dữ liệu muộn.
4. Hết quota/404 model/403 API chưa bật: hiện thông báo tương ứng, không tự bật billing hoặc tự gọi lại vô hạn.
5. Planner 1 và 7 ngày: đủ ngày, tất cả ID thuộc tập nguồn, tổng không vượt ngân sách; sửa giờ sai/vượt ngân sách phải bị chặn. Xác nhận lưu xong vẫn riêng tư; Cộng đồng không có chuyến mới.
6. Kiểm tra Rules bằng Rules Playground/emulator: uid A đọc/ghi chat A được; uid B và chưa đăng nhập bị từ chối; trường thừa/quá dài/timestamp tự đặt bị từ chối; batch tạo Trip + days được phép cho chủ và bị chặn cho người khác.

Chỉ sau các bước này mới có thể xác nhận hai tính năng hoạt động đầu cuối với dự án Firebase của bạn.

### Kiểm tra tiếp lỗi lưu chat và validation Planner (25/11/2026)

Log thiết bị người dùng đã xác nhận Auth/App Check/Gemini thành công. Bản sửa tiếp theo chỉ thay đổi:

- Planner dùng `placeId` ngắn `p1…p40` trong cả prompt và schema enum (thay cho string/ID Geoapify dài ở bản sửa trước). Validator ánh xạ chính xác về ID nguồn trước khi dựng TripStop; không đoán theo tên, không bỏ kiểm tra ID/trùng điểm/giờ/ngân sách. Khi lỗi, log hiện `field=days[0].stops[1].placeId condition=not_in_supplied_places` hoặc điều kiện cụ thể khác; không ghi giá trị AI trả về. Stack `map → map` cũ chưa đủ chứng minh trường nào sai.
- Chat kiểm tra UID của Firebase Auth trên cùng app với Firestore trước batch, chuẩn hóa/kiểm tra title và log `firestore.chat-save.preflight`: ownerMatches, defaultApp, độ dài title/user/answer và mẫu đường dẫn không chứa ID cá nhân. Giữ nguyên hai document, serverTimestamp và writeBatch nguyên tử.
- Đã đọc rules đang publish bằng tài khoản Firebase CLI trên dự án trong google-services.json: nhánh aiChats/turns đã tồn tại và các điều kiện khớp source. Rules Testing API kiểm tra 12 tình huống giả lập đều đúng kỳ vọng: chủ tạo/cập nhật được, người khác/chưa đăng nhập/trường thừa/timestamp sai bị chặn. Đây là mô phỏng rules, không ghi dữ liệu Firestore thật, không publish hoặc nới rules. Chưa có bằng chứng permission-denied là do thiếu rules; không cần publish lại cùng rules để thử.
- TypeScript, ESLint các file thay đổi và 66 test liên quan đã qua; Android assembleDebug BUILD SUCCESSFUL trong 57 giây. Cần chạy app lại để xác minh commit thật và lịch trình Gemini thật; nếu còn lỗi, cung cấp dòng preflight của chat hoặc `field`/`condition` của planner.validation. Không kết luận hai lỗi runtime đã hết từ unit test.

### Chatbot mascot và lịch trình nhiều trải nghiệm

- Lối mở chat dùng mascot teal–kem có balô, PNG trong suốt đóng gói trong app. Mascot nổi dùng chung trên các màn duyệt nội dung, giữ vị trí khi chuyển màn hình; không xuất hiện trên chat, bản đồ hoặc các màn nhập/sửa lịch trình. Avatar và lời chào dùng cùng nhân vật; route `AIAssistant` giữ nguyên. [Asset và prompt tạo mascot](src/assets/images/vietgo-chatbot.md).
- Planner sinh mới yêu cầu tối thiểu 5 trải nghiệm/ngày, ưu tiên 5–7, tối đa 10 điểm kể cả quán ăn/cà phê. Phân loại dựa trên dữ liệu nguồn, không tin nhãn do AI tự gán; lưu trú, ăn uống và loại không xác định không được tính vào số trải nghiệm. Thiếu nguồn thì dừng trước khi gọi AI, gợi ý giảm ngày/đổi điểm đến.
- Truy vấn pool hiện có trong 30 km, giữ tối đa `10 × số ngày + 10` trải nghiệm và `3 × số ngày + 5` điểm ăn uống (tối đa 106 ứng viên cho 7 ngày). Schema vẫn dùng alias ID ngắn, có `status=ready/infeasible` để AI báo không thể đáp ứng thay vì bịa địa điểm. Output budget 8.192 tokens cho 1–3 ngày, 16.384 cho 4–7 ngày; vẫn kiểm tra finish reason trước khi parse.
- Validator sinh mới kiểm tra đủ trải nghiệm, không trùng, hoạt động 07:00–22:00, có sáng và chiều, ngân sách mỗi người và khoảng di chuyển ước tính tối thiểu `max(15, ceil(km đường chim bay / 20 × 60) + 10)` phút. Đây là heuristic có dự phòng, không phải định tuyến hoặc giờ mở cửa được xác minh. Không ép thời lượng ngắn hay giá miễn phí để đủ số điểm. Bản xem trước tiếp tục cho người dùng chủ động thêm/bớt/sửa điểm; validator lưu vẫn bảo vệ ID, giờ và ngân sách như trước.
- Giữ model, Firebase/App Check, UI timeline/ảnh và cơ chế chat/lịch sử/retry. Chất lượng lịch trình thực tế và vị trí mascot trên thiết bị cần kiểm thử runtime; unit test không thay thế việc gọi Gemini thật.

### Mascot kéo-thả và lưu vị trí

- Chạm ngắn mở chat; giữ 280 ms rồi kéo. Di chuyển quá 8 dp hoặc gesture bị hủy không được coi là nhấn. Thả kéo sẽ snap cạnh gần nhất bằng spring; giữ rồi thả tại chỗ mở lời chào/tùy chọn thu gọn hoặc ẩn. Khi ẩn, tab nhỏ “VietGo” tại cạnh cho phép hiện lại.
- Lưu cạnh trái/phải, tỷ lệ chiều cao và chế độ hiển thị vào AsyncStorage `vietgo.mascot.v1`; không lưu tọa độ GPS, tài khoản hay hội thoại. Vị trí được kẹp lại theo kích thước màn hình/Safe Area sau xoay màn hình. Chỉ ghi khi thả hoặc đổi chế độ, không ghi từng frame.
- Giới hạn vùng kéo tránh header, tab bar và vùng nút cuối màn hình. Ẩn khi bàn phím mở, app vào nền, màn hình quá nhỏ, hoặc `AnimatedSheet` đang hiển thị; các sheet chồng nhau đều phải đóng trước khi mascot hiện lại. Lớp ngoài `box-none` không chặn chạm ngoài mascot/bong bóng. Animation nhún/hiện/snap dùng native driver, hỗ trợ Reduce Motion; PanResponder cập nhật Animated.ValueXY mà không render React mỗi frame.
- Thêm duy nhất dependency `@react-native-async-storage/async-storage@2.2.0` cho lưu vị trí offline qua lần khởi động. Sau `npm install` cần rebuild Android; iOS cần cập nhật Pods trên macOS. Không thay package Firebase/AI hoặc thêm engine 3D.
- Asset hiện có: `src/assets/mascot/idle.png`. Các tên `greeting`, `thinking`, `happy`, `avatar` có fallback rõ ràng về idle trong `ChatbotMascot.tsx`, chưa có artwork riêng. Để có vẫy tay/chớp mắt thật cần thêm ảnh pose và các frame/sprite đồng bộ; không giả lập mắt/tay bằng lớp che trên PNG. [Yêu cầu asset](src/assets/mascot/README.md).
- Kiểm tra phần kéo-thả: TypeScript qua; lint các file thay đổi qua; 105 test/14 suite qua (bao gồm gesture, snap/clamp, persistence, keyboard/route và nhiều sheet chồng nhau); Android assembleDebug BUILD SUCCESSFUL với AsyncStorage. Chưa kiểm thử kéo-thả, vùng chạm hoặc FPS trên thiết bị thật. Cài lại bản native sau thêm AsyncStorage; chỉ reload Metro trên APK cũ chưa đủ.
