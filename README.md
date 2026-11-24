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
- Ảnh minh hoạ (khi địa điểm không có ảnh thật) luôn được gắn nhãn "Minh hoạ" kèm tác giả và giấy phép.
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
| Caching (lưu tạm) | Hai lớp: lưu trong bộ nhớ 2 phút cho trang cộng đồng và số lượng theo tỉnh; lưu dùng chung trên Firestore cho điểm du lịch của tỉnh (hạn 3 ngày). | `publicTripsCache.ts`, `attractionsCache.ts` |
| Firebase Performance Monitoring | Các "trace" tuỳ biến đo thời gian những thao tác chính. | `src/services/performance.ts` |
| Ít nhất 2 tính năng AI | **Chưa làm** (xem [Hạn chế](#hạn-chế-đã-biết)). | |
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

1. Ứng dụng đọc `provinceAttractions/{tỉnh}` trên Firestore. Nếu có và còn mới (dưới 3 ngày), dùng luôn: chỉ mất vài trăm mili giây.
2. Nếu chưa có, ứng dụng hỏi **hai nguồn cùng lúc**: Wikidata (ảnh đẹp, có mô tả, nhưng chậm) và OpenStreetMap qua Geoapify (nhanh hơn).
3. Danh sách từ OpenStreetMap hiện trước; khi Wikidata trả lời xong thì thay bằng danh sách đầy đủ.
4. Kết quả được ghi lại vào `provinceAttractions/{tỉnh}` cho người sau.

---

## Dữ liệu trên Firestore

### Các collection

```
users/{uid}                       Hồ sơ người dùng (tên hiển thị, email)
  likes/{tripId}                  Các lịch trình mà người này đã thích
profiles/{uid}                    Ảnh đại diện (chuỗi ảnh nhỏ), mọi người đã đăng nhập xem được
trips/{tripId}                    Thông tin chung của một chuyến đi
  days/day-{n}                    Lịch trình của ngày thứ n: chủ đề và các điểm dừng
provinceAttractions/{provinceId}  Bản lưu dùng chung: điểm du lịch của một tỉnh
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
- **`provinceAttractions`:** người đã đăng nhập đọc được; ghi bị ràng buộc về hình thức (chỉ hai trường `places` và `updatedAt`, tối đa 30 địa điểm, thời điểm do máy chủ đặt).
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
| Cache dùng chung | Firestore (`provinceAttractions`) | 3 ngày | Điểm du lịch của từng tỉnh | Hết hạn thì tải lại; gọi API lỗi mà còn bản cũ thì dùng tạm bản cũ |

Cache dùng chung là điểm đáng chú ý: điểm du lịch của một tỉnh gần như không đổi, nên chỉ người **đầu tiên** mở tỉnh phải chờ gọi Wikidata và OpenStreetMap (chậm). Mọi người sau đọc thẳng từ Firestore.

Chỉ ghi cache khi **cả hai nguồn** đều trả được dữ liệu. Nhờ vậy một lần Wikidata chậm hay lỗi không làm cả tỉnh bị kẹt với một danh sách nghèo trong 3 ngày.

### 4. Hiện sớm, bổ sung sau

Truy vấn Wikidata thường chậm. Thay vì bắt người dùng chờ, danh sách từ OpenStreetMap (nhanh) hiện trước, kèm dòng "Đang bổ sung thêm ảnh và mô tả...", rồi tự thay bằng danh sách đầy đủ khi Wikidata xong. Wikidata chờ tối đa 12 giây; quá hạn thì chỉ dùng OpenStreetMap.

### 5. Tải dần danh sách

Danh sách điểm du lịch, chỗ ăn, quán cà phê và danh sách ở màn Thêm địa điểm chỉ hiện 10 mục một lần, kèm nút "Tải thêm (10/25)". Quán ăn và quán cà phê chỉ được tải khi bạn mở đúng tab cần.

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

## Cấu trúc thư mục

```
src/
  assets/       Hình ảnh dùng trong ứng dụng
  components/   Thành phần giao diện dùng chung, mỗi thành phần một file
                (AppText, Button, AnimatedSheet, ProvincePickerModal, ...)
  constants/    Hằng số: tên app, cấu hình HTTP, chuyến đi, nội dung trợ giúp
  context/      React context (AuthContext: trạng thái đăng nhập toàn app)
  feedback/     Hệ thống thông báo của app: thông báo nhỏ tự biến mất (toast) và hộp thoại xác nhận
  data/         Dữ liệu tĩnh: danh sách tỉnh/thành, ảnh, hình minh hoạ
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

- **Hai tính năng AI** theo đề bài chưa được làm.
- **Cache điểm du lịch trên Firestore** cho phép mọi người dùng đã đăng nhập ghi vào `provinceAttractions`. Quy tắc chỉ kiểm tra hình thức dữ liệu (đúng hai trường, tối đa 30 địa điểm), không kiểm tra nội dung, nên về lý thuyết người có kỹ thuật có thể ghi dữ liệu sai. Hướng cải thiện cho bản thương mại: chuyển việc gọi API và ghi cache sang Cloud Function (cần gói Firebase Blaze) và đặt quy tắc ghi là `false` cho ứng dụng.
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
- Ảnh tỉnh và ảnh minh hoạ: Wikimedia Commons, kèm tác giả và giấy phép của từng ảnh.
- Nền bản đồ: OpenFreeMap và MapLibre.
