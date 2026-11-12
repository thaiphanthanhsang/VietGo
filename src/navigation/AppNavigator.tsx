import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NearbyMapScreen } from '../screens/nearby/NearbyMapScreen';
import { PlaceDetailScreen } from '../screens/place/PlaceDetailScreen';
import { ProvinceDetailScreen } from '../screens/province/ProvinceDetailScreen';
import { SearchScreen } from '../screens/search/SearchScreen';
import type { AppStackParamList } from '../types/navigation';
import { MainTabNavigator } from './MainTabNavigator';

const Stack = createNativeStackNavigator<AppStackParamList>();

/** Luồng cho người đã đăng nhập: các tab chính, và các màn mở chồng lên trên (Tìm kiếm...). */
export function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="NearbyMap" component={NearbyMapScreen} />
      <Stack.Screen name="ProvinceDetail" component={ProvinceDetailScreen} />
      <Stack.Screen name="PlaceDetail" component={PlaceDetailScreen} />
    </Stack.Navigator>
  );
}
