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
