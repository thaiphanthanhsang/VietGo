import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CommunityScreen } from '../screens/community/CommunityScreen';
import { PlanDetailScreen } from '../screens/community/PlanDetailScreen';
import type { CommunityStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<CommunityStackParamList>();

/** Các màn bên trong tab "Cộng đồng"; nằm trong tab nên thanh tab dưới cùng luôn hiện. */
export function CommunityNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CommunityList" component={CommunityScreen} />
      <Stack.Screen name="PlanDetail" component={PlanDetailScreen} />
    </Stack.Navigator>
  );
}
