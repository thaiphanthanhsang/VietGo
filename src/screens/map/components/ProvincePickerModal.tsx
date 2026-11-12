import React, { useState } from 'react';
import {
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppText,
  EmptyState,
  IconButton,
  Icon,
  PlaceImage,
  SearchInput,
} from '../../../components';
import { provinces } from '../../../data/provinces';
import { provincePhoto } from '../../../data/provincePhotos';
import { colors, fontSize, radius, spacing } from '../../../theme';
import type { Province } from '../../../types/province';
import { createNameMatcher } from '../../../utils/text';

type ProvincePickerModalProps = {
  visible: boolean;
  onClose: () => void;
  onSelect: (province: Province) => void;
};

/** Màn chọn tỉnh toàn màn hình: ô tìm kiếm và danh sách 34 tỉnh có ảnh. */
export function ProvincePickerModal({
  visible,
  onClose,
  onSelect,
}: ProvincePickerModalProps) {
  const [query, setQuery] = useState('');
  const matches = createNameMatcher(query);
  const items = query.trim()
    ? provinces.filter(p => matches(p.name) || (!!p.city && matches(p.city)))
    : provinces;

  const close = () => {
    Keyboard.dismiss();
    setQuery('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <IconButton icon="close" label="Đóng" onPress={close} />
          <SearchInput
            value={query}
            onChangeText={setQuery}
            placeholder="Tìm tỉnh thành..."
          />
        </View>
        <FlatList
          data={items}
          keyExtractor={province => province.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.list}
          ListEmptyComponent={<EmptyState title="Không tìm thấy tỉnh thành" />}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                close();
                onSelect(item);
              }}
              style={styles.row}
            >
              <PlaceImage
                photo={provincePhoto(item.name)}
                showIllustrativeBadge={false}
                style={styles.image}
              />
              <View style={styles.text}>
                <AppText bold color={colors.navy}>
                  {item.name}
                </AppText>
                <AppText size={fontSize.caption} color={colors.muted}>
                  Miền {item.region}
                  {item.city ? ` · ${item.city}` : ''}
                </AppText>
              </View>
              <Icon name="chevron-forward" size={17} color={colors.muted} />
            </Pressable>
          )}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.gutter,
  },
  list: { paddingHorizontal: spacing.gutter, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  image: { width: 52, height: 52, borderRadius: radius.small },
  text: { flex: 1 },
});
