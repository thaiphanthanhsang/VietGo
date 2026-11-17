import React from 'react';
import { useProfilePhoto } from '../hooks/useProfilePhoto';
import { Avatar } from './Avatar';

type UserAvatarProps = {
  /** Mã người dùng, để tìm ảnh đại diện họ đã đặt. */
  uid?: string | null;
  name: string;
  size?: number;
};

/** Avatar của một người dùng: tự tải ảnh đại diện theo `uid`, chưa có thì hiện chữ cái đầu. */
export function UserAvatar({ uid, name, size }: UserAvatarProps) {
  const photoUri = useProfilePhoto(uid);
  return <Avatar name={name} size={size} photoUri={photoUri} />;
}
