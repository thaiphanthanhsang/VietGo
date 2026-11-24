import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Button,
  FormScreen,
  GoogleButton,
  Logo,
  OrDivider,
  TextField,
  TextLink,
} from '../../components';
import { useAuth } from '../../hooks/useAuth';
import { colors, fontSize, spacing } from '../../theme';
import type { AuthStackParamList } from '../../types/navigation';
import { getAuthErrorMessage } from '../../utils/authErrors';
import {
  LoginErrors,
  hasErrors,
  isValidEmail,
  validateLogin,
} from '../../utils/validation';
import { feedback } from '../../feedback/feedback';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { signIn, sendPasswordReset, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async () => {
    const errors = validateLogin(email, password);
    setFieldErrors(errors);
    setFormError('');
    if (hasErrors(errors)) return;

    setIsSubmitting(true);
    try {
      await signIn(email, password);
      // Thành công: RootNavigator tự chuyển vào app khi trạng thái đăng nhập đổi.
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!isValidEmail(email)) {
      setFieldErrors({
        email: 'Nhập email trước để nhận link đặt lại mật khẩu',
      });
      return;
    }
    try {
      await sendPasswordReset(email);
      feedback.success(
        'Đã gửi email',
        'Kiểm tra hộp thư (cả mục thư rác) để đặt lại mật khẩu.',
      );
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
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
      <View style={styles.header}>
        <Logo />
        <AppText
          bold
          size={fontSize.heading1}
          color={colors.navy}
          style={styles.title}
        >
          Chào mừng trở lại
        </AppText>
        <AppText color={colors.muted}>
          Đăng nhập để lưu chuyến đi và chia sẻ lịch trình.
        </AppText>
      </View>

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
        autoComplete="password"
        placeholder="Mật khẩu"
      />

      <TextLink
        label="Quên mật khẩu?"
        size={fontSize.small}
        onPress={handleForgotPassword}
        style={styles.forgotLink}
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
        label="Đăng nhập"
        onPress={handleSignIn}
        loading={isSubmitting}
        style={styles.submit}
      />

      <OrDivider />
      <GoogleButton onPress={handleGoogleSignIn} loading={isGoogleSubmitting} />

      <View style={styles.footer}>
        <AppText color={colors.muted}>Chưa có tài khoản?</AppText>
        <TextLink
          label="Đăng ký"
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: spacing.xl, marginBottom: spacing.xl, gap: spacing.xs },
  title: { marginTop: spacing.lg },
  forgotLink: { alignSelf: 'flex-end', paddingVertical: spacing.sm },
  formError: { marginVertical: spacing.sm },
  submit: { marginTop: spacing.md },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
});
