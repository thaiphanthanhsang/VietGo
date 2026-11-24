# VietGo

Ứng dụng du lịch Việt Nam cho giới trẻ: khám phá địa điểm, lên kế hoạch chuyến đi theo ngày và chia sẻ lịch trình với cộng đồng.

React Native 0.88 (không dùng Expo) · TypeScript · Firebase (Auth, Firestore, Performance Monitoring, AI Logic, App Check).

> Ảnh chụp màn hình: thêm vào thư mục `docs/screenshots/` và dẫn link tại đây.

## Mục lục

1. [Tính năng và màn hình](#tính-năng-và-màn-hình)
2. [Đối chiếu yêu cầu đề bài](#đối-chiếu-yêu-cầu-đề-bài)
3. [Công nghệ](#công-nghệ)
4. [Mô hình dữ liệu Firestore](#mô-hình-dữ-liệu-firestore)
5. [Tối ưu hiệu năng](#tối-ưu-hiệu-năng)
6. [Cài đặt và chạy](#cài-đặt-và-chạy)
7. [Bản Expo Go (iPhone)](#bản-expo-go-iphone)
8. [Cấu trúc thư mục](#cấu-trúc-thư-mục)
9. [Quy ước](#quy-ước)
10. [Hạn chế đã biết và việc chưa làm](#hạn-chế-đã-biết-và-việc-chưa-làm)
11. [Xử lý sự cố](#xử-lý-sự-cố)
12. [Nguồn dữ liệu và ghi công](#nguồn-dữ-liệu-và-ghi-công)

## Tính năng và màn hình

Ứng dụng có **23 màn hình** (không tính màn thông báo hạn chế riêng cho Expo Go).

| Nhóm | Màn hình | Mô tả |
| --- | --- | --- |
| Đăng nhập | Đăng nhập, Đăng ký | Email/mật khẩu và Google; quên mật khẩu |
| Khám phá (tab) | Khám phá | Gợi ý gần bạn, danh mục cà phê/ăn uống/check-in, tỉnh nên đi cuối tuần |
| | Tìm kiếm | Tìm địa điểm theo từ khoá, lọc theo nhóm |
| | VietGo AI Assistant | Chat du lịch nhiều lượt, streaming Markdown, lịch sử riêng tư, thử lại và tạo hội thoại mới |
| | Địa điểm gần bạn | Bản đồ và danh sách địa điểm quanh vị trí hiện tại |
| | Chi tiết tỉnh | Điểm du lịch, ăn gì, cà phê, lịch trình cộng đồng của một tỉnh |
| | Chi tiết địa điểm | Ảnh, mô tả, giờ mở cửa, nguồn dữ liệu |
| Bản đồ (tab) | Bản đồ | Bản đồ Việt Nam theo vùng/tỉnh (MapLibre trong WebView), chọn tỉnh để xem điểm du lịch |
| Chuyến đi (tab) | Chuyến đi | Danh sách chuyến đi của bạn, lọc theo trạng thái |
| | Tạo/Sửa chuyến đi | Tên, điểm đến, ngày đi, số người, ngân sách, mục đích |
| | AI Trip Planner | Nhập yêu cầu → địa điểm thật → JSON được kiểm tra → chỉnh sửa bản xem trước → xác nhận lưu riêng tư |
| | Lịch trình theo ngày | Thêm, sửa, xoá điểm dừng; **kéo thả** để đổi thứ tự; tối ưu lộ trình; ước tính chi phí và quãng đường |
| | Thêm địa điểm | Gợi ý theo tỉnh của chuyến đi, tìm kiếm, lọc, tải dần từng 10 mục |
| | Đăng công khai | Danh sách kiểm tra trước khi đăng, chọn chế độ xem |
| Cộng đồng (tab) | Cộng đồng | Lịch trình do người dùng chia sẻ: lọc theo tỉnh/số ngày/ngân sách, sắp xếp mới nhất hoặc phổ biến, thích, phân trang |
| | Chi tiết lịch trình | Lịch trình, chi phí, kinh nghiệm; thích, chia sẻ, "Dùng lịch trình này" (sao chép về tài khoản) |
| | Thống kê cộng đồng | Tổng lịch trình, tổng lượt thích, top lịch trình (dữ liệu thời gian thực kèm phép đếm gộp) |
| Cá nhân (tab) | Cá nhân | Hồ sơ, ảnh đại diện, lối tắt tới các mục bên dưới |
| | Sửa hồ sơ, Cài đặt, Trợ giúp, Thông báo | Thông báo hiển thị lượt thích trên các lịch trình bạn đã đăng |

Nguyên tắc nội dung: không có đánh giá hay số sao giả; chỉ hiển thị dữ liệu thật (lượt thích, số ngày, số điểm, ngân sách). Ảnh minh hoạ được ghi rõ "Minh hoạ" kèm tác giả và giấy phép.

## Đối chiếu yêu cầu đề bài

| Yêu cầu | Cách thực hiện | Vị trí chính |
| --- | --- | --- |
| Ít nhất 20 màn hình | 23 màn hình (bảng trên) | `src/screens/` |
| Firestore thời gian thực | `onSnapshot`: chuyến đi của tôi, chi tiết chuyến đi và các ngày, lượt thích của tôi, top lịch trình công khai | `src/services/tripService.ts` |
| Tối ưu truy vấn: lọc, chỉ mục, phân trang | Lọc `where` theo trạng thái và tỉnh, sắp xếp `orderBy`, phân trang con trỏ `startAfter` + `limit`; chỉ mục tổng hợp (xem mục Chỉ mục) | `fetchPublicTripsPage`, `usePagedPublicTrips` |
| Lazy loading | Tải từng trang 10 lịch trình khi cuộn (`onEndReached`), nút "Tải thêm"; điểm du lịch tải dần 10 mục/lần; quán ăn/cà phê chỉ tải khi mở tab cần đến | `usePagedPublicTrips`, `usePageSlice`, `ProvinceContent` |
| Batch | `writeBatch` khi thích (ghi lượt thích + tăng bộ đếm), tạo chuyến đi (các ngày), sao chép lịch trình, đổi số ngày, xoá chuyến đi (xoá các ngày) | `tripService.ts` |
| Caching | Bộ nhớ 2 phút cho trang cộng đồng và số lượng theo tỉnh; **cache dùng chung trên Firestore** cho điểm du lịch của tỉnh (hạn 3 ngày) | `publicTripsCache.ts`, `attractionsCache.ts` |
| Firebase Performance Monitoring | Trace tuỳ biến cho các thao tác chính (bảng bên dưới) | `src/services/performance.ts` |
| Tính năng AI (ít nhất 2) | AI Assistant và AI Trip Planner đã triển khai; cần cấu hình Console và kiểm thử Gemini thật theo hướng dẫn bên dưới | `src/screens/ai/`, `src/services/ai/` |

## Công nghệ

| Mảng | Thư viện |
| --- | --- |
| Framework | React Native 0.88, React 19, TypeScript |
| Điều hướng | React Navigation 7 (native-stack, bottom-tabs) với thanh tab tuỳ biến |
| Backend | Firebase Auth, Firestore, Performance (`@react-native-firebase/*`) |
| AI | Firebase AI Logic, Gemini Developer API, `gemini-3.5-flash-lite`; App Check Debug / Play Integrity |
| Markdown | `react-native-markdown-display` 7.0.2 (không có renderer Markdown trước đó) |
| Đăng nhập Google | `@react-native-google-signin/google-signin` |
| Vị trí | `@react-native-community/geolocation` |
| Chọn ảnh | `react-native-image-picker` |
| Bản đồ | MapLibre trong `react-native-webview` (nền OpenFreeMap, không cần khoá) |
| Dữ liệu địa điểm | Geoapify (OpenStreetMap), Wikidata, Wikimedia Commons |
| Cấu hình | `react-native-config` (file `.env`) |

Kéo thả điểm dừng và thanh tab tự viết bằng `PanResponder` và `Animated` có sẵn, không thêm thư viện.

## Mô hình dữ liệu Firestore

```
users/{uid}                       hồ sơ người dùng (tên hiển thị, email)
  likes/{tripId}                  các lịch trình công khai mà người này đã thích
  aiChats/{chatId}                { title, model, updatedAt } — riêng tư theo uid
    turns/{turnId}                { user, model, createdAt } — một cặp câu hỏi/câu trả lời hoàn tất
profiles/{uid}                    ảnh đại diện công khai (chuỗi data URI nhỏ)
trips/{tripId}                    thông tin chung của chuyến đi
  days/day-{n}                    lịch trình ngày n: chủ đề + danh sách điểm dừng
provinceAttractions/{provinceId}  cache dùng chung: điểm du lịch của tỉnh + thời điểm cập nhật
```

Một số điểm thiết kế:

- Tài liệu `trips` giữ sẵn `stopCount`, `previewPhotos`, `likeCount`, `postedAt` để thẻ cộng đồng hiển thị đủ mà **không phải đọc các ngày** (tránh N+1 truy vấn).
- `visibility` là `private` hoặc `public`; chỉ lịch trình công khai xuất hiện ở Cộng đồng.
- Quy tắc bảo mật nằm ở [firestore.rules](firestore.rules): chủ chuyến đi sửa/xoá toàn bộ; người khác chỉ được tăng hoặc giảm đúng 1 lượt thích của chuyến công khai; `days` kế thừa quyền từ chuyến đi cha; `provinceAttractions` đọc được khi đã đăng nhập, ghi bị ràng buộc về hình thức (đúng hai trường, tối đa 30 địa điểm, thời điểm do máy chủ đặt).

## Tối ưu hiệu năng

### Truy vấn và phân trang

- Màn Cộng đồng đọc **10 lịch trình mỗi trang** bằng con trỏ (`orderBy` + `startAfter` + `limit`), thay vì tải toàn bộ rồi lọc/sắp xếp ở máy.
- Bộ lọc tỉnh và cách sắp xếp (mới nhất, phổ biến) được đẩy xuống truy vấn Firestore. Bộ lọc số ngày/ngân sách áp dụng trên trang đã tải.
- Số lịch trình theo từng tỉnh và các số liệu ở màn Thống kê dùng **phép đếm/cộng gộp của máy chủ** (`getCountFromServer`, `getAggregateFromServer`): không tải tài liệu nào về máy.
- Top lịch trình ở màn Thống kê dùng `onSnapshot` với `limit(3)`, nên chỉ đọc đúng 3 tài liệu mỗi lần thay đổi.

### Cache

- **Bộ nhớ trong phiên (2 phút):** trang cộng đồng và số lượng theo tỉnh. Cache bị xoá khi có ghi vào lịch trình công khai (sửa, đổi chế độ xem, xoá, làm mới số điểm) để dữ liệu không cũ.
- **Cache dùng chung trên Firestore:** điểm du lịch của một tỉnh gần như không đổi. Người đầu tiên mở tỉnh thì app gọi Wikidata và OpenStreetMap rồi ghi kết quả vào `provinceAttractions/{tỉnh}`; người sau đọc thẳng từ Firestore. Hạn 3 ngày; hết hạn mà gọi API lỗi thì dùng tạm bản cũ. Chỉ ghi cache khi cả hai nguồn đều trả được dữ liệu, để một lần Wikidata chậm không làm cả tỉnh kẹt với danh sách nghèo.
- **Hiện sớm:** nếu chưa có cache, danh sách từ OpenStreetMap hiện trước (một lời gọi, nhanh), danh sách đầy đủ có ảnh và mô tả từ Wikidata thay vào khi xong. Truy vấn Wikidata chờ tối đa 12 giây.

### Batch

Những thao tác phải ghi nhiều tài liệu một lúc đều dùng `writeBatch` để hoặc thành công hết hoặc không gì cả: thích (ghi `likes` và `increment(likeCount)` cùng lúc), tạo chuyến đi cùng các ngày, sao chép lịch trình, đổi số ngày, xoá chuyến đi cùng các ngày.

### Firebase Performance Monitoring

Kết quả xem tại Firebase Console → Release & Monitor → Performance → Custom traces.

| Trace | Đo | Thuộc tính |
| --- | --- | --- |
| `community_first_page` | tải trang đầu của Cộng đồng | `scope`, `sort`, `source` (mạng hoặc cache) |
| `community_next_page` | tải các trang tiếp theo | |
| `community_stats` | tải màn Thống kê | |
| `search_places` | tìm kiếm địa điểm | |
| `ai_assistant_response` | xác minh App Check + thời gian streaming câu trả lời AI | `result` |
| `ai_trip_generation` | tải địa điểm thật + gọi Gemini + kiểm tra JSON | `result`, `source` |
| `province_attractions` | tải điểm du lịch của tỉnh tới lúc đủ dữ liệu | `source` (`firestore`, `firestore_stale`, `network`) |
| `province_attractions_first_paint` | tới lúc thấy danh sách đầu tiên | |
| `attractions_firestore_read` | đọc cache trên Firestore | `result` (`hit`, `stale`, `miss`) |
| `attractions_wikidata`, `attractions_osm` | từng nguồn dữ liệu bên ngoài | |

Mọi trace đi qua hàm `measure` trong `src/services/performance.ts`; việc đo lỗi không bao giờ làm hỏng thao tác được đo.

### Chỉ mục Firestore cần tạo

Các truy vấn lọc kết hợp sắp xếp cần chỉ mục tổng hợp (Firestore → Indexes). Cách đơn giản nhất: chạy app, mở màn tương ứng, đọc log lỗi `FAILED_PRECONDITION` và mở đường dẫn trong log để tạo.

| Truy vấn | Trường (theo thứ tự) |
| --- | --- |
| Cộng đồng, mọi tỉnh, mới nhất | `visibility` ↑, `postedAt` ↓ |
| Cộng đồng, mọi tỉnh, phổ biến | `visibility` ↑, `likeCount` ↓ |
| Cộng đồng, một tỉnh, mới nhất | `visibility` ↑, `provinceId` ↑, `postedAt` ↓ |
| Cộng đồng, một tỉnh, phổ biến | `visibility` ↑, `provinceId` ↑, `likeCount` ↓ |
| Thống kê: đếm lịch trình đã có lượt thích | `visibility` ↑, `likeCount` ↑ |

## Cài đặt và chạy

### Yêu cầu

- Node.js >= 22.11
- JDK 17
- Android SDK + giả lập hoặc điện thoại Android bật USB debugging
- (iOS) macOS, Xcode, CocoaPods

Xem thêm hướng dẫn môi trường tại [React Native – Set Up Your Environment](https://reactnative.dev/docs/set-up-your-development-environment).

### Cài thư viện

```sh
npm install
```

### 1. Biến môi trường

Sao chép `.env.example` thành `.env` rồi điền giá trị (file `.env` không được commit, và không điền khoá thật vào `.env.example`):

```sh
cp .env.example .env
```

| Biến | Ý nghĩa |
| --- | --- |
| `GEOAPIFY_API_KEY` | Khoá API Geoapify (địa điểm, tìm kiếm): https://myprojects.geoapify.com |
| `GOOGLE_WEB_CLIENT_ID` | Web client ID của Google (Firebase console → Authentication → Sign-in method → Google → Web SDK configuration) |

### 2. Firebase

1. Tạo dự án Firebase, bật **Authentication** (Email/Password và Google) và **Firestore**.
2. Tải `google-services.json` đặt vào `android/app/` (file này không được commit).
3. Thêm SHA-1 của ứng dụng vào Firebase để đăng nhập Google hoạt động.
4. Dán nội dung [firestore.rules](firestore.rules) vào Firebase console → Firestore → Rules rồi **Publish**.
5. Tạo các chỉ mục ở mục [Chỉ mục Firestore cần tạo](#chỉ-mục-firestore-cần-tạo).

### 3. Chạy

```sh
npm start          # bật Metro
npm run android    # build và chạy trên Android
npm run ios        # build và chạy trên iOS (cần pod install trước)
```

Lần đầu trên iOS:

```sh
bundle install
bundle exec pod install --project-directory=ios
```

### Scripts

| Lệnh | Tác dụng |
| --- | --- |
| `npm start` | Chạy Metro bundler |
| `npm run android` | Chạy app trên Android |
| `npm run ios` | Chạy app trên iOS |
| `npm run lint` | Kiểm tra ESLint |

Bài kiểm thử AI trong `__tests__/`: chạy `npm.cmd test -- --runInBand`. Kiểm tra kiểu: `npx.cmd tsc --noEmit`.

## Bản Expo Go (iPhone)

Để xem app trên iPhone mà không cần máy Mac hay tài khoản Apple Developer, có một dự án Expo riêng (thư mục `VietGo_Expo`, nằm ngoài kho mã này) dùng lại gần như toàn bộ `src/`. Chạy bằng `npx expo start` rồi quét mã QR bằng Expo Go.

Khác với bản React Native:

| | Bản React Native (chính) | Bản Expo Go |
| --- | --- | --- |
| Firebase | `@react-native-firebase/*` | Firebase JS SDK |
| Performance Monitoring | Có | **Không có** (JS SDK không hỗ trợ React Native); hàm `measure` chỉ in thời gian ra console |
| Hai tính năng AI | Có code Firebase AI Logic + App Check native | **Chưa hỗ trợ**; dùng màn thông báo hạn chế qua resolver bên dưới |
| Đăng nhập Google | Có | **Chưa hỗ trợ** (cần mã native); dùng email/mật khẩu |
| Biến môi trường | `react-native-config` (`.env`) | `EXPO_PUBLIC_*` trong `.env` |
| Biểu tượng, vị trí, chọn ảnh | `react-native-vector-icons`, `geolocation`, `image-picker` | `@expo/vector-icons`, `expo-location`, `expo-image-picker` |

Bản này dùng để trình diễn trên iPhone; bản nộp bài là bản React Native.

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
  assets/       Hình ảnh
  components/   Component dùng chung, mỗi component một file (AppText, Button, AnimatedSheet, ProvincePickerModal...)
  constants/    Hằng số (tên app, HTTP, chuyến đi, trợ giúp)
  context/      React context (AuthContext)
  data/         Dữ liệu tĩnh: tỉnh/thành, ảnh, hình minh hoạ
  hooks/        Custom hook (useAuth, useMyTrips, usePagedPublicTrips, useProvinceAttractions, useKeyboardLift...)
  map/          HTML bản đồ, kiểu dữ liệu và vùng miền
  navigation/   Root (chọn luồng) → Auth (đăng nhập) | MainTab (5 tab: Khám phá, Bản đồ, Chuyến đi, Cộng đồng, Cá nhân) và thanh tab tuỳ biến
  screens/      Màn hình, chia theo tính năng (auth, discover, map, nearby, search, trips, community, profile, stats...)
  services/     Gọi Firebase và API ngoài (auth, trip, user, attractions, geoapify, wikimedia, performance...). Màn hình không gọi trực tiếp
  theme/        Màu, khoảng cách, bo góc, cỡ chữ, đổ bóng
  types/        Kiểu dùng chung nhiều nơi. Kiểu chỉ dùng trong một file thì để tại file đó
  ui/           Thành phần giao diện nhỏ (Avatar, Card, Chip, tokens...)
  utils/        Hàm thuần: kiểm tra dữ liệu nhập, dịch lỗi Firebase, định dạng ngày/tiền/khoảng cách
firestore.rules Quy tắc bảo mật Firestore
```

## Quy ước

- Màn hình không gọi Firebase trực tiếp; mọi truy cập dữ liệu đi qua `src/services`.
- Logic dùng lại được tách thành hook trong `src/hooks`.
- Mỗi component một file; style dùng token từ `src/theme` và `src/ui/tokens`, không hard-code màu.
- Nút nào chưa làm thì ghi rõ "sắp có", không để nút không phản hồi.
- Không commit khoá bí mật: `.env` và `google-services.json` nằm ngoài Git.
- Chạy `npm run lint` và kiểm tra kiểu trước khi commit.

## Hạn chế đã biết và việc chưa làm

- **Hai tính năng AI** đã có code và kiểm thử logic; chưa kiểm thử kết nối Gemini/App Check thật trên thiết bị và chưa xác nhận quota/cấu hình của dự án Firebase. Không coi build thành công là xác nhận AI hoạt động đầu cuối.
- **Cache điểm du lịch trên Firestore** vẫn dùng cơ chế hiện tại: người đăng nhập có thể ghi cache, rules chỉ kiểm tra hình thức, không xác minh nội dung từ nhà cung cấp. Planner không cho AI bổ sung ID/toạ độ ngoài tập nguồn, nhưng cache cộng tác không phải nguồn chống giả mạo. Dự án không triển khai Cloud Functions hay yêu cầu Blaze.
- Dữ liệu điểm du lịch phụ thuộc Wikidata và OpenStreetMap: tỉnh nào thiếu dữ liệu sẽ có danh sách ngắn.
- Bản đồ chỉ để minh hoạ vị trí tương đối, không dùng để chỉ đường.
- Mới kiểm tra trên Android; bản iOS/Expo cần kiểm tra thêm về bàn phím và vùng an toàn.
- Chưa chạy kiểm thử Firestore Rules trên emulator hoặc Firebase thật, chưa kiểm thử giao diện AI trên thiết bị/iOS/Expo Go.

## Xử lý sự cố

- **Thiếu `GOOGLE_WEB_CLIENT_ID`:** đăng nhập Google báo lỗi cấu hình. Điền biến trong `.env` rồi khởi động lại Metro với `npm start -- --reset-cache`.
- **Build Android lỗi `google-services.json`:** kiểm tra file đã nằm ở `android/app/`.
- **Đổi `.env` không có tác dụng:** cần build lại app (`npm run android`), vì `react-native-config` đọc lúc build.
- **Màn Cộng đồng hoặc Thống kê báo lỗi `FAILED_PRECONDITION` / thiếu chỉ mục:** tạo chỉ mục theo mục [Chỉ mục Firestore cần tạo](#chỉ-mục-firestore-cần-tạo) (mở đường dẫn trong log là nhanh nhất).
- **Điểm du lịch của tỉnh không hiện hoặc không lưu cache:** kiểm tra đã Publish `firestore.rules` mới (có `provinceAttractions`) và đã đăng nhập.
- **Build Android lỗi `unknown target 'react_codegen_...'` sau khi gỡ một thư viện native:** xoá thư mục sinh tự động `android/app/.cxx` rồi build lại.

## Nguồn dữ liệu và ghi công

- Địa điểm: © OpenStreetMap contributors · Powered by Geoapify.
- Điểm du lịch và mô tả: Wikidata (CC0).
- Ảnh tỉnh và ảnh minh hoạ: Wikimedia Commons, kèm tác giả và giấy phép của từng ảnh.
- Nền bản đồ: OpenFreeMap và MapLibre.

## Firebase AI Logic: cấu hình và vận hành

### Phiên bản và Free Tier

- Tất cả `@react-native-firebase/{app,auth,firestore,perf,ai,app-check}` được ghim **27.1.0**, đúng peer dependency `app: 27.1.0`; `npm.cmd ls` không báo xung đột.
- Model mặc định tập trung trong `src/constants/ai.ts`: **`gemini-3.5-flash-lite`**. Đã đối chiếu [danh sách Firebase AI Logic](https://firebase.google.com/docs/ai-logic/models), [bảng giá Gemini Developer API](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.5-flash-lite) và source/type của SDK cài tại máy ngày 24/11/2026. Model được liệt kê hỗ trợ và có Free Tier cho input/output; quota thực tế còn tùy dự án, khu vực và thời điểm.
- Dùng `GoogleAIBackend`, không dùng Vertex/Agent Platform, Cloud Functions, backend riêng hay công cụ Google Search/Maps. Không bật billing hoặc tự chuyển model khi lỗi.
- Giữ Firebase **Spark**. Không liên kết Cloud Billing để thử tính năng. Hết quota thì chờ hạn mức được cấp lại; Free Tier không đảm bảo số yêu cầu cố định. Nếu dự án đã có billing từ trước, chủ dự án phải tự kiểm tra chính sách chi phí.
- Không thêm Gemini API key vào `.env` hoặc ứng dụng. Key Gemini do quy trình Firebase AI Logic quản lý phía proxy. `google-services.json` là cấu hình ứng dụng Firebase hiện có, không phải chỗ để thêm Gemini key.
- Tài liệu API dùng để đối chiếu: [RNFirebase AI Logic](https://rnfirebase.io/ai/usage), [RNFirebase App Check](https://rnfirebase.io/app-check/usage), [Firebase AI pricing](https://firebase.google.com/docs/ai-logic/pricing). Không cấu hình temperature/topK/topP cho model này. SDK dùng `startChat().sendMessageStream()`, `Schema.object/array/string/enumString/integer` và `responseMimeType: application/json`.

### Các bước cần làm thủ công trên Console

1. Mở đúng dự án Firebase tương ứng `android/app/google-services.json`, xác nhận đang dùng Spark. Vào **Firebase AI Logic → Get started**, chọn **Gemini Developer API**; hoàn tất bật API và chấp nhận điều khoản theo hướng dẫn. Không chọn luồng nâng cấp Blaze. Nếu Console yêu cầu billing cho lựa chọn khác, quay lại Gemini Developer API/model Free Tier.
2. Trong **App Check**, đăng ký ứng dụng Android `com.vietgo.app` với **Play Integrity**. Thêm SHA-256 của chứng thư ký đúng bản phát hành (kể cả chứng thư Play App Signing nếu phân phối qua Play). Liên kết đúng cloud project theo hướng dẫn Console. Kiểm tra điều kiện nhận diện ứng dụng/thiết bị cho kênh phân phối; bản sideload không đương nhiên đạt điều kiện như bản qua Play.
3. Khi phát triển, code chọn `debug` theo `__DEV__`. Tự chạy app, bấm gửi AI một lần để SDK tạo debug token. Xem token trong Android Logcat, ví dụ `adb logcat -s DebugAppCheckProvider`, rồi thêm vào **App Check → ứng dụng Android → Manage debug tokens**. Token là bí mật: không đưa vào Git, README, `.env` chia sẻ hay ảnh chụp công khai. Thử gửi lại sau khi đăng ký. Không cần Gemini API key.
4. Kiểm tra metrics App Check rồi bật/xác nhận **enforcement cho Firebase AI Logic**. Không tắt enforcement để né lỗi. Nếu muốn enforce thêm Firestore/Auth, cần khởi tạo App Check sớm ở luồng khởi động và kiểm thử tất cả luồng hiện có trước; triển khai này xác minh token trước mỗi yêu cầu AI.
5. **Firestore → Rules**: Publish toàn bộ `firestore.rules` mới. `users/{uid}/aiChats` và `turns` chỉ chính uid được truy cập, giới hạn kích thước trường, timestamp do server cấp. Quy tắc `days` dùng `getAfter` khi tạo/cập nhật để batch AI ghi cha và ngày nguyên tử; xóa vẫn kiểm tra cha hiện tại. Không cần composite index mới cho lịch sử AI (chỉ `orderBy(updatedAt)` hoặc `orderBy(createdAt)` dưới đường dẫn uid/chat).
6. Kiểm tra model và quota trong Firebase AI Logic / Google AI Studio của cùng dự án. Thử một câu hỏi ngắn và một lịch trình 1 ngày. Nếu model trả 404 hoặc 429, kiểm tra quyền/quota/model; ứng dụng không tự nâng cấp gói hay chuyển sang model tính phí.
7. **Performance → Custom traces**: sau khi có lượt gọi thật, kiểm tra `ai_assistant_response`, `ai_trip_generation`, `result=ok/error` và `source`. Trace không ghi prompt, câu trả lời, uid hoặc email. Dữ liệu Performance có thể xuất hiện chậm.

Khi phát hành Android, phải cấu hình keystore phát hành thật thay cấu hình ký debug đang có sẵn trong dự án. Bundle release chọn `playIntegrity`, không chứa debug token. iOS dùng `appAttestWithDeviceCheckFallback` khi release; cần tự cấu hình Firebase iOS/App Attest và chạy CocoaPods trên macOS. Chưa kiểm thử iOS.

### Luồng AI Assistant

Khám phá → **Hỏi VietGo AI về chuyến đi** → nhập câu hỏi → xác minh App Check → Gemini streaming → Markdown → lưu cặp hội thoại và metadata bằng `writeBatch`.

- Tối đa 2.000 ký tự/câu hỏi, 2.048 output tokens, 16.000 ký tự câu trả lời; timeout toàn thao tác AI 90 giây. Gửi ngữ cảnh tối đa 6 cặp gần nhất và 12.000 ký tự, luôn giữ trọn cặp user/model. Lượt quá dài có thể không còn nằm trong ngữ cảnh lần sau.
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

1. Debug token đã đăng ký: chat hai lượt, quan sát streaming, đóng/mở lại lịch sử, tạo chat mới. Dùng tài khoản khác kiểm tra không thấy/không đọc được đường dẫn lịch sử của tài khoản cũ.
2. Chưa đăng ký token hoặc token bị thu hồi: AI phải báo App Check, không có câu trả lời giả. Bản release qua kênh Play đã cấu hình phải lấy token Play Integrity.
3. Mất mạng trước/trong stream và lúc lưu: không lưu phản hồi dở, thử lại không nhân đôi lượt/chuyến đi. Nhấn gửi/lưu liên tục chỉ tạo một thao tác đang chạy. Rời màn hình trong lúc gọi không hiện dữ liệu muộn.
4. Hết quota/404 model/403 API chưa bật: hiện thông báo tương ứng, không tự bật billing hoặc tự gọi lại vô hạn.
5. Planner 1 và 7 ngày: đủ ngày, tất cả ID thuộc tập nguồn, tổng không vượt ngân sách; sửa giờ sai/vượt ngân sách phải bị chặn. Xác nhận lưu xong vẫn riêng tư; Cộng đồng không có chuyến mới.
6. Kiểm tra Rules bằng Rules Playground/emulator: uid A đọc/ghi chat A được; uid B và chưa đăng nhập bị từ chối; trường thừa/quá dài/timestamp tự đặt bị từ chối; batch tạo Trip + days được phép cho chủ và bị chặn cho người khác.

Chỉ sau các bước này mới có thể xác nhận hai tính năng hoạt động đầu cuối với dự án Firebase của bạn.
