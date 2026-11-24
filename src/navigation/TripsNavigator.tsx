import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AddPlaceScreen } from '../screens/trips/AddPlaceScreen';
import { ItineraryScreen } from '../screens/trips/ItineraryScreen';
import { TripPublishScreen } from '../screens/trips/TripPublishScreen';
import { TripEditorScreen } from '../screens/trips/TripEditorScreen';
import { TripsScreen } from '../screens/trips/TripsScreen';
import type { TripsStackParamList } from '../types/navigation';
import { AITripPlannerScreen } from '../screens/ai/AITripPlannerScreen';

const Stack = createNativeStackNavigator<TripsStackParamList>();

/** Các màn bên trong tab "Chuyến đi"; nằm trong tab nên thanh tab dưới cùng luôn hiện. */
export function TripsNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TripList" component={TripsScreen} />
      <Stack.Screen name="AITripPlanner" component={AITripPlannerScreen} />
      <Stack.Screen name="TripEditor" component={TripEditorScreen} />
      <Stack.Screen name="Itinerary" component={ItineraryScreen} />
      <Stack.Screen name="AddPlace" component={AddPlaceScreen} />
      <Stack.Screen name="TripPublish" component={TripPublishScreen} />
    </Stack.Navigator>
  );
}
