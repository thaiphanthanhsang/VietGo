import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon, IconName } from '../components';
import { DiscoverScreen } from '../screens/discover/DiscoverScreen';
import { MapScreen } from '../screens/map/MapScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import type { MainTabParamList } from '../types/navigation';
import { CommunityNavigator } from './CommunityNavigator';
import { FloatingTabBar } from './FloatingTabBar';
import { useTabBarSpace } from './tabBarLayout';
import { TripsNavigator } from './TripsNavigator';

const Tab = createBottomTabNavigator<MainTabParamList>();

// Icon đặc khi tab đang chọn, icon viền khi không chọn.
const TAB_ICONS: Record<
  keyof MainTabParamList,
  { active: IconName; inactive: IconName }
> = {
  Discover: { active: 'compass', inactive: 'compass-outline' },
  Map: { active: 'map', inactive: 'map-outline' },
  Trips: { active: 'briefcase', inactive: 'briefcase-outline' },
  Community: { active: 'people', inactive: 'people-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

/** 5 tab chính: Khám phá, Bản đồ, Chuyến đi, Cộng đồng, Cá nhân. */
export function MainTabNavigator() {
  const tabBarSpace = useTabBarSpace();
  return (
    <Tab.Navigator
      // Thanh tab nổi bo tròn (tự ẩn khi bàn phím mở).
      tabBar={props => <FloatingTabBar {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => (
          <Icon
            name={TAB_ICONS[route.name][focused ? 'active' : 'inactive']}
            size={size}
            color={color}
          />
        ),
      })}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{ title: 'Khám phá' }}
      />
      <Tab.Screen
        name="Map"
        component={MapScreen}
        // Bản đồ có nút nổi sát đáy: dừng cảnh phía trên thanh tab thay vì để thanh đè lên.
        options={{ title: 'Bản đồ', sceneStyle: { paddingBottom: tabBarSpace } }}
      />
      <Tab.Screen
        name="Trips"
        component={TripsNavigator}
        options={{ title: 'Chuyến đi' }}
      />
      <Tab.Screen
        name="Community"
        component={CommunityNavigator}
        options={{ title: 'Cộng đồng' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Cá nhân' }}
      />
    </Tab.Navigator>
  );
}
