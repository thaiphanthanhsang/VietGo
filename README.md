# VietGo

Ứng dụng du lịch Việt Nam cho giới trẻ: khám phá địa điểm, lên kế hoạch chuyến đi theo ngày và chia sẻ lịch trình với cộng đồng.

React Native 0.88 (không dùng Expo) · TypeScript · Firebase (Auth, Firestore, Performance Monitoring).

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

Ứng dụng có **21 màn hình**.

| Nhóm | Màn hình | Mô tả |
| --- | --- | --- |
| Đăng nhập | Đăng nhập, Đăng ký | Email/mật khẩu và Google; quên mật khẩu |
| Khám phá (tab) | Khám phá | Gợi ý gần bạn, danh mục cà phê/ăn uống/check-in, tỉnh nên đi cuối tuần |
| | Tìm kiếm | Tìm địa điểm theo từ khoá, lọc theo nhóm |
| | Địa điểm gần bạn | Bản đồ và danh sách địa điểm quanh vị trí hiện tại |
| | Chi tiết tỉnh | Điểm du lịch, ăn gì, cà phê, lịch trình cộng đồng của một tỉnh |
| | Chi tiết địa điểm | Ảnh, mô tả, giờ mở cửa, nguồn dữ liệu |
| Bản đồ (tab) | Bản đồ | Bản đồ Việt Nam theo vùng/tỉnh (MapLibre trong WebView), chọn tỉnh để xem điểm du lịch |
| Chuyến đi (tab) | Chuyến đi | Danh sách chuyến đi của bạn, lọc theo trạng thái |
| | Tạo/Sửa chuyến đi | Tên, điểm đến, ngày đi, số người, ngân sách, mục đích |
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
| Ít nhất 20 màn hình | 21 màn hình (bảng trên) | `src/screens/` |
| Firestore thời gian thực | `onSnapshot`: chuyến đi của tôi, chi tiết chuyến đi và các ngày, lượt thích của tôi, top lịch trình công khai | `src/services/tripService.ts` |
| Tối ưu truy vấn: lọc, chỉ mục, phân trang | Lọc `where` theo trạng thái và tỉnh, sắp xếp `orderBy`, phân trang con trỏ `startAfter` + `limit`; chỉ mục tổng hợp (xem mục Chỉ mục) | `fetchPublicTripsPage`, `usePagedPublicTrips` |
| Lazy loading | Tải từng trang 10 lịch trình khi cuộn (`onEndReached`), nút "Tải thêm"; điểm du lịch tải dần 10 mục/lần; quán ăn/cà phê chỉ tải khi mở tab cần đến | `usePagedPublicTrips`, `usePageSlice`, `ProvinceContent` |
| Batch | `writeBatch` khi thích (ghi lượt thích + tăng bộ đếm), tạo chuyến đi (các ngày), sao chép lịch trình, đổi số ngày, xoá chuyến đi (xoá các ngày) | `tripService.ts` |
| Caching | Bộ nhớ 2 phút cho trang cộng đồng và số lượng theo tỉnh; **cache dùng chung trên Firestore** cho điểm du lịch của tỉnh (hạn 3 ngày) | `publicTripsCache.ts`, `attractionsCache.ts` |
| Firebase Performance Monitoring | Trace tuỳ biến cho các thao tác chính (bảng bên dưới) | `src/services/performance.ts` |
| Tính năng AI (ít nhất 2) | **Chưa làm** (xem Hạn chế) | |

## Công nghệ

| Mảng | Thư viện |
| --- | --- |
| Framework | React Native 0.88, React 19, TypeScript |
| Điều hướng | React Navigation 7 (native-stack, bottom-tabs) với thanh tab tuỳ biến |
| Backend | Firebase Auth, Firestore, Performance (`@react-native-firebase/*`) |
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

Dự án chưa có bài kiểm thử tự động (đề bài không yêu cầu). Kiểm tra kiểu: `node node_modules/typescript/bin/tsc --noEmit`.

## Bản Expo Go (iPhone)

Để xem app trên iPhone mà không cần máy Mac hay tài khoản Apple Developer, có một dự án Expo riêng (thư mục `VietGo_Expo`, nằm ngoài kho mã này) dùng lại gần như toàn bộ `src/`. Chạy bằng `npx expo start` rồi quét mã QR bằng Expo Go.

Khác với bản React Native:

| | Bản React Native (chính) | Bản Expo Go |
| --- | --- | --- |
| Firebase | `@react-native-firebase/*` | Firebase JS SDK |
| Performance Monitoring | Có | **Không có** (JS SDK không hỗ trợ React Native); hàm `measure` chỉ in thời gian ra console |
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

- **Hai tính năng AI** theo đề bài chưa được làm.
- **Cache điểm du lịch trên Firestore** cho phép mọi người dùng đã đăng nhập ghi vào `provinceAttractions` (quy tắc chỉ ràng buộc hình thức dữ liệu, không kiểm soát nội dung). Bản thương mại nên chuyển việc gọi API và ghi cache sang Cloud Function (cần gói Blaze) và đặt quy tắc ghi là `false` cho máy khách.
- Dữ liệu điểm du lịch phụ thuộc Wikidata và OpenStreetMap: tỉnh nào thiếu dữ liệu sẽ có danh sách ngắn.
- Bản đồ chỉ để minh hoạ vị trí tương đối, không dùng để chỉ đường.
- Mới kiểm tra trên Android; bản iOS/Expo cần kiểm tra thêm về bàn phím và vùng an toàn.
- Chưa có bài kiểm thử tự động.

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
