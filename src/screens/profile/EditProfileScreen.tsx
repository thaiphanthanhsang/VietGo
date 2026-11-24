import React, { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../../hooks/useAuth';
import { useProfilePhoto } from '../../hooks/useProfilePhoto';
import { saveProfilePhoto } from '../../services/profileService';
import type { AppStackParamList } from '../../types/navigation';
import { Avatar } from '../../ui/Avatar';
import { Btn } from '../../ui/Btn';
import { FieldLabel } from '../../ui/FieldLabel';
import { Ic } from '../../ui/Ic';
import { PillButton } from '../../ui/PillButton';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { T } from '../../ui/T';
import { X } from '../../ui/X';
import { C, F, S, fieldBox } from '../../ui/tokens';
import { pickAvatarImage } from '../../utils/pickAvatar';
import { feedback } from '../../feedback/feedback';

type Props = NativeStackScreenProps<AppStackParamList, 'EditProfile'>;

const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 40;
const AVATAR_SIZE = 92;

/** Chỉnh sửa hồ sơ: đổi ảnh đại diện và tên hiển thị (cả hai hiện trên các lịch trình bạn đăng). */
export function EditProfileScreen({ navigation }: Props) {
  const { user, updateDisplayName } = useAuth();
  const savedPhoto = useProfilePhoto(user?.uid);
  const [name, setName] = useState(user?.displayName ?? '');
  // `undefined`: chưa đổi ảnh; chuỗi: ảnh mới chọn; `null`: người dùng muốn xoá ảnh.
  const [draftPhoto, setDraftPhoto] = useState<string | null | undefined>(
    undefined,
  );
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const photo = draftPhoto === undefined ? savedPhoto : draftPhoto;

  const choosePhoto = async () => {
    const result = await pickAvatarImage();
    if (result.status === 'picked') setDraftPhoto(result.dataUri);
    else if (result.status === 'error') {
      feedback.error('Không chọn được ảnh', result.message);
    }
  };

  const save = async () => {
    if (!user) return;
    const trimmed = name.trim();
    if (trimmed.length < MIN_NAME_LENGTH) {
      setError(`Tên cần ít nhất ${MIN_NAME_LENGTH} ký tự`);
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      if (draftPhoto !== undefined) {
        await saveProfilePhoto(user.uid, draftPhoto);
      }
      if (trimmed !== (user.displayName ?? '')) {
        await updateDisplayName(trimmed);
      }
      feedback.success('Đã lưu', 'Hồ sơ của bạn đã được cập nhật.');
      navigation.goBack();
    } catch {
      setError('Không lưu được, kiểm tra kết nối mạng rồi thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScreenHeader title="Chỉnh sửa hồ sơ" onBack={navigation.goBack} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          paddingBottom: S.xl,
        }}
      >
        <View style={{ alignItems: 'center', marginTop: S.md }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đổi ảnh đại diện"
            onPress={choosePhoto}
          >
            <Avatar name={name || 'B'} size={AVATAR_SIZE} photoUri={photo} />
            <View
              style={{
                position: 'absolute',
                right: 0,
                bottom: 0,
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: C.primary,
                borderWidth: 2,
                borderColor: C.white,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ic name="camera" size={15} color={C.white} />
            </View>
          </Pressable>
        </View>
        <X style={{ gap: S.sm, marginTop: S.md }}>
          <PillButton
            icon="image-outline"
            label="Chọn ảnh"
            onPress={choosePhoto}
          />
          {photo ? (
            <PillButton
              icon="trash-outline"
              label="Xoá ảnh"
              onPress={() => setDraftPhoto(null)}
            />
          ) : null}
        </X>
        <T
          size={F.caption}
          color={C.muted}
          style={{ marginTop: S.sm, textAlign: 'center' }}
        >
          Ảnh đại diện hiện công khai cạnh các lịch trình bạn đăng.
        </T>

        <FieldLabel>Tên hiển thị</FieldLabel>
        <View
          style={[
            fieldBox,
            error ? { borderWidth: 1, borderColor: C.red } : null,
          ]}
        >
          <TextInput
            accessibilityLabel="Tên hiển thị"
            value={name}
            onChangeText={setName}
            maxLength={MAX_NAME_LENGTH}
            placeholder="Tên của bạn"
            placeholderTextColor={C.subtle}
            style={{ flex: 1, fontSize: F.body, color: C.text }}
          />
        </View>
        {error ? (
          <T size={F.caption} color={C.red} style={{ marginTop: 4 }}>
            {error}
          </T>
        ) : null}

        <FieldLabel>Email</FieldLabel>
        <View style={[fieldBox, { opacity: 0.7 }]}>
          <T size={F.body} color={C.muted} style={{ flex: 1 }}>
            {user?.email ?? ''}
          </T>
        </View>
        <T size={F.caption} color={C.muted} style={{ marginTop: 4 }}>
          Email dùng để đăng nhập nên không đổi được ở đây.
        </T>

        <Btn
          label={isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
          icon="checkmark"
          disabled={isSaving}
          onPress={save}
          style={{ marginTop: S.xl }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
