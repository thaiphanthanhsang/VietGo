const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 6;
const MIN_NAME_LENGTH = 2;

export const isValidEmail = (email: string) => EMAIL_PATTERN.test(email.trim());

export type LoginErrors = { email?: string; password?: string };

export function validateLogin(email: string, password: string): LoginErrors {
  const errors: LoginErrors = {};
  if (!isValidEmail(email)) errors.email = 'Nhập email hợp lệ';
  if (!password) errors.password = 'Nhập mật khẩu';
  return errors;
}

export type RegisterErrors = {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export function validateRegister(
  name: string,
  email: string,
  password: string,
  confirmPassword: string,
): RegisterErrors {
  const errors: RegisterErrors = {};
  if (name.trim().length < MIN_NAME_LENGTH) errors.name = 'Nhập tên của bạn';
  if (!isValidEmail(email)) errors.email = 'Nhập email hợp lệ';
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Mật khẩu tối thiểu ${MIN_PASSWORD_LENGTH} ký tự`;
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = 'Mật khẩu nhập lại chưa khớp';
  }
  return errors;
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0;
