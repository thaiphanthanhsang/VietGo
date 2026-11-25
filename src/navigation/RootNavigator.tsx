import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { colors } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { AppNavigator } from './AppNavigator';
import { ChatbotLauncher } from '../screens/ai/components/ChatbotLauncher';
import { canShowMascot } from '../utils/mascotPosition';
import type { AppStackParamList } from '../types/navigation';

/** Chọn luồng theo trạng thái đăng nhập: đã đăng nhập thì vào tab chính. */
export function RootNavigator() {
  const { user, isLoading } = useAuth();
  const navigation = useNavigationContainerRef<AppStackParamList>();
  const [location, setLocation] = useState({ route: '', hasTabs: false });
  const updateLocation = () => {
    const root = navigation.getRootState();
    setLocation({
      route: navigation.getCurrentRoute()?.name ?? '',
      hasTabs: root?.routes[root.index]?.name === 'MainTabs',
    });
  };

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <NavigationContainer
        ref={navigation}
        onReady={updateLocation}
        onStateChange={updateLocation}
      >
        {user ? <AppNavigator key={user.uid} /> : <AuthNavigator />}
      </NavigationContainer>
      {user ? (
        <ChatbotLauncher
          key={user.uid}
          active={canShowMascot(location.route)}
          hasTabs={location.hasTabs}
          onPress={() => {
            if (navigation.isReady()) navigation.navigate('AIAssistant');
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
