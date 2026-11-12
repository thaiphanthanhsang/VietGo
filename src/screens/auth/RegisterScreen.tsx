import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Button,
  FormScreen,
  GoogleButton,
  OrDivider,
  TextField,
  TextLink,
} from '../../components';
import { useAuth } from '../../hooks/useAuth';
import { colors, fontSize, spacing } from '../../theme';
import type { AuthStackParamList } from '../../types/navigation';
import { getAuthErrorMessage } from '../../utils/authErrors';
import {
  RegisterErrors,
  hasErrors,
  validateRegister,
} from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { signUp, signInWithGoogle } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    const errors = validateRegister(name, email, password, confirmPassword);
    setFieldErrors(errors);
    setFormError('');
    if (hasErrors(errors)) return;

    setIsSubmitting(true);
    try {
      await signUp(name, email, password);
      // Thành công: tài khoản tự đăng nhập và RootNavigator chuyển vào app.
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const handleGoogleSignIn = async () => {
    setFormError('');
    setIsGoogleSubmitting(true);
    try {
      await signInWithGoogle();
      // Thành công: RootNavigator tự chuyển vào app. Người dùng tự đóng hộp chọn thì không báo lỗi.
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <FormScreen>
      <TextLink
        label="‹ Quay lại"
        onPress={navigation.goBack}
        style={styles.backLink}
      />
      <View style={styles.header}>
        <AppText bold size={fontSize.heading1} color={colors.navy}>
          Tạo tài khoản
        </AppText>
        <AppText color={colors.muted}>
          Chỉ mất một phút để bắt đầu lên kế hoạch.
        </AppText>
      </View>

      <TextField
        label="Tên hiển thị"
        value={name}
        onChangeText={setName}
        error={fieldErrors.name}
        autoCapitalize="words"
        autoComplete="name"
        placeholder="Nguyễn Văn A"
      />
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={fieldErrors.email}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="ban@email.com"
      />
      <TextField
        label="Mật khẩu"
        value={password}
        onChangeText={setPassword}
        error={fieldErrors.password}
        secureTextEntry
        autoComplete="new-password"
        placeholder="Tối thiểu 6 ký tự"
      />
      <TextField
        label="Nhập lại mật khẩu"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        error={fieldErrors.confirmPassword}
        secureTextEntry
        autoComplete="new-password"
        placeholder="Nhập lại mật khẩu"
      />

      {formError ? (
        <AppText
          size={fontSize.small}
          color={colors.red}
          style={styles.formError}
        >
          {formError}
        </AppText>
      ) : null}

      <Button
        label="Đăng ký"
        onPress={handleRegister}
        loading={isSubmitting}
        style={styles.submit}
      />

      <OrDivider />
      <GoogleButton onPress={handleGoogleSignIn} loading={isGoogleSubmitting} />

      <View style={styles.footer}>
        <AppText color={colors.muted}>Đã có tài khoản?</AppText>
        <TextLink label="Đăng nhập" onPress={navigation.goBack} />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  backLink: { alignSelf: 'flex-start', paddingVertical: spacing.sm },
  header: { marginTop: spacing.lg, marginBottom: spacing.xl, gap: spacing.xs },
  formError: { marginVertical: spacing.sm },
  submit: { marginTop: spacing.md },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
});
