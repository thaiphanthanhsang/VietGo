import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Empty } from '../../ui/Empty';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { C, S } from '../../ui/tokens';

/** Entry dùng riêng cho Expo Go, không import hook/service Firebase native. */
function AIUnavailableScreen({
  navigation,
}: {
  navigation: { goBack: () => void };
}) {
  return (
    <SafeAreaView style={styles.screen}>
      <ScreenHeader title="VietGo AI" onBack={navigation.goBack} />
      <Empty
        title="AI cần bản React Native"
        detail="Expo Go chưa hỗ trợ Firebase AI Logic và App Check native của VietGo. Dùng bản Android React Native CLI để trò chuyện và tạo lịch trình AI."
      />
    </SafeAreaView>
  );
}
export {
  AIUnavailableScreen as AIAssistantScreen,
  AIUnavailableScreen as AITripPlannerScreen,
};
const styles = StyleSheet.create({
  screen: { flex: 1, padding: S.gutter, backgroundColor: C.cream },
});
