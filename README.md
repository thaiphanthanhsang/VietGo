# VietGo

Ứng dụng du lịch Việt Nam cho giới trẻ: lên kế hoạch chuyến đi và chia sẻ lịch trình với cộng đồng.
React Native 0.88 (không dùng Expo) + TypeScript + Firebase (Auth, Firestore).

## Chạy trên Android

```
npx react-native start
npx react-native run-android
```

Cần: JDK 17, Android SDK, một giả lập hoặc điện thoại Android đã bật USB debugging, và file
`android/app/google-services.json` tải từ Firebase console (file này không được commit).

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
  components/   Component dùng chung, mỗi component một file (AppText, Button, TextField...)
  context/      React context (AuthContext)
  hooks/        Custom hook (useAuth)
  navigation/   Điều hướng: Root (chọn luồng) → Auth (đăng nhập) | MainTab (5 tab)
  screens/      Màn hình, chia thư mục theo tính năng (auth, discover, map, trips, community, profile)
  services/     Gọi Firebase (authService, userService). Màn hình không gọi Firebase trực tiếp
  theme/        Màu, khoảng cách, bo góc, cỡ chữ, đổ bóng
  types/        Kiểu dùng chung nhiều nơi (navigation, auth). Kiểu chỉ dùng trong một file thì để tại file đó
  utils/        Hàm thuần: kiểm tra dữ liệu nhập (validation), dịch lỗi Firebase (authErrors)
firestore.rules Quy tắc bảo mật Firestore (dán vào Firebase console → Firestore → Rules)
```

## Quy ước

- Mỗi component/màn hình một file; import component dùng chung qua `src/components`.
- Style dùng `StyleSheet.create` ở cuối file; màu, khoảng cách, cỡ chữ lấy từ `src/theme`, không viết số trực tiếp.
- Logic gọi Firebase đặt trong `services/`; màn hình chỉ gọi qua hook (`useAuth`...).
- Màu thương hiệu: teal + nền kem + coral, không dùng tím.
