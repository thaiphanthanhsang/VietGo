import React from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { APP_NAME, APP_VERSION } from '../../constants/app';
import { useAuth } from '../../hooks/useAuth';
import { useSoundHaptics } from '../../hooks/useSoundHaptics';
import type { AppStackParamList } from '../../types/navigation';
import { ListRow } from '../../ui/ListRow';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { Sect } from '../../ui/Sect';
import { C, S } from '../../ui/tokens';
import { getAuthErrorMessage } from '../../utils/authErrors';
import { feedback } from '../../feedback/feedback';

type Props = NativeStackScreenProps<AppStackParamList, 'Settings'>;

/** Cài đặt: tài khoản (đổi mật khẩu), quyền riêng tư (vị trí), thông tin ứng dụng và đăng xuất. */
export function SettingsScreen({ navigation }: Props) {
  const { user, sendPasswordReset, signOut } = useAuth();
  const [soundHaptics, setSoundHaptics] = useSoundHaptics();
  // Chỉ tài khoản đăng ký bằng email mới có mật khẩu để đổi; tài khoản Google thì không.
  const hasPassword = !!user?.providerData.some(
    provider => provider.providerId === 'password',
  );

  const resetPassword = () => {
    if (!user?.email) return;
    const email = user.email;
    feedback
      .confirm({
        title: 'Đổi mật khẩu',
        message: `VietGo sẽ gửi email hướng dẫn đặt lại mật khẩu tới ${email}.`,
        confirmLabel: 'Gửi email',
      })
      .then(async isConfirmed => {
        if (!isConfirmed) return;
        try {
          await sendPasswordReset(email);
          feedback.success('Đã gửi', 'Hãy kiểm tra hộp thư của bạn.');
        } catch (error) {
          feedback.error('Không gửi được', getAuthErrorMessage(error));
        }
      });
  };

  const confirmSignOut = () =>
    feedback
      .confirm({
        title: 'Đăng xuất?',
        message: 'Bạn có thể đăng nhập lại bất cứ lúc nào.',
        confirmLabel: 'Đăng xuất',
        destructive: true,
      })
      .then(isConfirmed => {
        if (isConfirmed) signOut();
      });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScreenHeader title="Cài đặt" onBack={navigation.goBack} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          paddingBottom: S.xl,
        }}
      >
        <Sect title="Tài khoản" />
        <ListRow
          icon="person"
          label="Chỉnh sửa hồ sơ"
          note={user?.displayName || undefined}
          onPress={() => navigation.navigate('EditProfile')}
        />
        <ListRow icon="mail" label="Email" value={user?.email ?? ''} />
        {hasPassword ? (
          <ListRow
            icon="key"
            label="Đổi mật khẩu"
            note="Gửi email đặt lại mật khẩu"
            onPress={resetPassword}
          />
        ) : null}

        <Sect title="Quyền riêng tư" />
        <ListRow
          icon="locate"
          label="Quyền truy cập vị trí"
          note="VietGo chỉ dùng vị trí khi bạn đang mở app"
          onPress={() => Linking.openSettings()}
        />

        <Sect title="Ứng dụng" />
        <ListRow
          icon="volume-high"
          label="Âm thanh và rung"
          note="Rung và phát tiếng khi có thông báo trong app"
          toggle={{ value: soundHaptics, onChange: setSoundHaptics }}
        />
        <ListRow
          icon="help-circle"
          label="Trợ giúp và giới thiệu"
          onPress={() => navigation.navigate('Help')}
        />
        <ListRow
          icon="information-circle"
          label={APP_NAME}
          value={APP_VERSION}
        />

        <View style={{ marginTop: S.lg }}>
          <ListRow
            icon="log-out-outline"
            label="Đăng xuất"
            danger
            onPress={confirmSignOut}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
