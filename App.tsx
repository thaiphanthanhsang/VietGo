import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KeyboardAvoidingRoot } from './src/components/KeyboardAvoidingRoot';
import { AuthProvider } from './src/context/AuthContext';
import { FeedbackHost } from './src/feedback/FeedbackHost';
import { NotificationToaster } from './src/feedback/NotificationToaster';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <AuthProvider>
        <KeyboardAvoidingRoot>
          <RootNavigator />
        </KeyboardAvoidingRoot>
        <FeedbackHost />
        <NotificationToaster />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
