// Khoá SerpApi (tìm ảnh). Đặt SERPAPI_API_KEY trong file .env; khoá nằm trong ứng dụng nên chỉ dùng cho bản demo.
// Không có khoá thì tính năng tìm ảnh mới tự tắt (vẫn đọc ảnh đã lưu trên Firestore).
import Config from 'react-native-config';

export const SERPAPI_API_KEY: string | undefined = Config.SERPAPI_API_KEY;
