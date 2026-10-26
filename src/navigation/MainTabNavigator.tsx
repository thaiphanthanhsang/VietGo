import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CommunityScreen } from '../screens/community/CommunityScreen';
import { DiscoverScreen } from '../screens/discover/DiscoverScreen';
import { MapScreen } from '../screens/map/MapScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { TripsScreen } from '../screens/trips/TripsScreen';
import { colors } from '../theme';
import type { MainTabParamList } from '../types/navigation';

const Tab = createBottomTabNavigator<MainTabParamList>();

/** 5 tab chính: Khám phá, Bản đồ, Chuyến đi, Cộng đồng, Cá nhân. */
export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.line,
        },
      }}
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
        component={TripsScreen}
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
