import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon, IconName } from '../components';
import { CommunityScreen } from '../screens/community/CommunityScreen';
import { DiscoverScreen } from '../screens/discover/DiscoverScreen';
import { MapScreen } from '../screens/map/MapScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { colors } from '../theme';
import type { MainTabParamList } from '../types/navigation';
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
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        // Ẩn thanh tab khi bàn phím mở để không đẩy lên chiếm chỗ của form.
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.line,
        },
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
        options={{ title: 'Bản đồ' }}
      />
      <Tab.Screen
        name="Trips"
        component={TripsNavigator}
        options={{ title: 'Chuyến đi' }}
      />
      <Tab.Screen
        name="Community"
        component={CommunityScreen}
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
