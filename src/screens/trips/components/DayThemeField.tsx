import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Ic } from '../../../ui/Ic';
import { C, F, S, fieldBox } from '../../../ui/tokens';

/** Ô nhập chủ đề của ngày (ví dụ "Khám phá trung tâm"); lưu khi người dùng nhập xong. */
export function DayThemeField({
  initialTheme,
  dayNumber,
  onSubmit,
}: {
  initialTheme: string;
  dayNumber: number;
  onSubmit: (theme: string) => void;
}) {
  const [theme, setTheme] = useState(initialTheme);

  const handleEnd = () => {
    const trimmed = theme.trim();
    if (trimmed !== initialTheme) onSubmit(trimmed);
  };

  return (
    <View style={[fieldBox, { minHeight: 46, marginBottom: S.md }]}>
      <Ic name="flag-outline" size={18} color={C.primary} />
      <TextInput
        accessibilityLabel={`Chủ đề ngày ${dayNumber}`}
        value={theme}
        onChangeText={setTheme}
        onEndEditing={handleEnd}
        maxLength={60}
        placeholder={`Chủ đề Ngày ${dayNumber}, ví dụ: Khám phá trung tâm`}
        placeholderTextColor={C.subtle}
        style={{ flex: 1, fontSize: F.body, color: C.text }}
      />
    </View>
  );
}
