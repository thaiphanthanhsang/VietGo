import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../types/navigation';

/** Điều hướng tới các màn hình của luồng đã đăng nhập (Tìm kiếm...) từ bất kỳ màn nào, kể cả các tab. */
export const useAppNavigation = () =>
  useNavigation<NativeStackNavigationProp<AppStackParamList>>();
