import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NearbyMapScreen } from '../screens/nearby/NearbyMapScreen';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { PlaceDetailScreen } from '../screens/place/PlaceDetailScreen';
import { EditProfileScreen } from '../screens/profile/EditProfileScreen';
import { HelpScreen } from '../screens/profile/HelpScreen';
import { SettingsScreen } from '../screens/profile/SettingsScreen';
import { ProvinceDetailScreen } from '../screens/province/ProvinceDetailScreen';
import { SearchScreen } from '../screens/search/SearchScreen';
import { CommunityStatsScreen } from '../screens/stats/CommunityStatsScreen';
import type { AppStackParamList } from '../types/navigation';
import { MainTabNavigator } from './MainTabNavigator';
import { AIAssistantScreen } from '../screens/ai/AIAssistantScreen';

const Stack = createNativeStackNavigator<AppStackParamList>();

/** Luồng cho người đã đăng nhập: các tab chính, và các màn mở chồng lên trên (Tìm kiếm...). */
export function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="AIAssistant" component={AIAssistantScreen} />
      <Stack.Screen name="Search" component={SearchScreen} />
      <Stack.Screen name="NearbyMap" component={NearbyMapScreen} />
      <Stack.Screen name="ProvinceDetail" component={ProvinceDetailScreen} />
      <Stack.Screen name="PlaceDetail" component={PlaceDetailScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Help" component={HelpScreen} />
      <Stack.Screen name="CommunityStats" component={CommunityStatsScreen} />
    </Stack.Navigator>
  );
}
