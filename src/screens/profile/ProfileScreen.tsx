import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button } from '../../components';
import { useAuth } from '../../hooks/useAuth';
import { colors, fontSize, spacing } from '../../theme';

export function ProfileScreen() {
  const { user, signOut } = useAuth();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.content}>
        <AppText bold size={fontSize.heading1} color={colors.navy}>
          Cá nhân
        </AppText>
        <AppText
          bold
          size={fontSize.title}
          color={colors.navy}
          style={styles.name}
        >
          {user?.displayName || 'Bạn'}
        </AppText>
        <AppText color={colors.muted}>{user?.email}</AppText>
        <Button
          label="Đăng xuất"
          variant="outline"
          onPress={signOut}
          style={styles.signOut}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.cream },
  content: { padding: spacing.gutter, gap: spacing.sm },
  name: { marginTop: spacing.lg },
  signOut: { marginTop: spacing.xl },
});
