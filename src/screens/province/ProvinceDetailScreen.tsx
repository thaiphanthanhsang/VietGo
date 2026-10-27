import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  DetailHero,
  EmptyState,
  MessageCard,
  SectionHeader,
  TextLink,
} from '../../components';
import { getProvinceById } from '../../data/provinces';
import { provincePhoto } from '../../data/provincePhotos';
import { colors, fontSize, radius, spacing } from '../../theme';
import type { AppStackParamList } from '../../types/navigation';
import type { Province } from '../../types/province';
import { openUrl } from '../../utils/links';
import { AttractionsSection } from './components/AttractionsSection';

type Props = NativeStackScreenProps<AppStackParamList, 'ProvinceDetail'>;

export function ProvinceDetailScreen({ navigation, route }: Props) {
  const province = getProvinceById(route.params.provinceId);
  if (!province) {
    return (
      <View style={styles.missing}>
        <EmptyState title="Không tìm thấy tỉnh thành" />
      </View>
    );
  }
  return <ProvinceDetailContent province={province} navigation={navigation} />;
}

function ProvinceDetailContent({
  province,
  navigation,
}: {
  province: Province;
  navigation: Props['navigation'];
}) {
  const photo = provincePhoto(province.name);
  const title = province.city ?? province.name;

  return (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
      <DetailHero photo={photo} onBack={navigation.goBack} />

      <View style={styles.sheet}>
        <AppText bold size={fontSize.heading1} color={colors.navy}>
          {title}
        </AppText>
        <AppText
          size={fontSize.small}
          color={colors.primary}
          bold
          style={styles.meta}
        >
          {province.city ? `${province.name} · ` : ''}Miền {province.region}
        </AppText>
        <AppText color={colors.muted} style={styles.tagline}>
          {province.tagline}
        </AppText>
        {photo?.page ? (
          <TextLink
            label="Ảnh: Wikimedia Commons · xem tác giả và giấy phép"
            size={fontSize.caption}
            onPress={() => openUrl(photo.page!)}
            style={styles.photoLink}
          />
        ) : null}

        <AttractionsSection
          province={province}
          onPlacePress={place => navigation.navigate('PlaceDetail', { place })}
        />

        <SectionHeader title="Lịch trình cộng đồng" />
        <MessageCard>
          <AppText size={fontSize.small} color={colors.muted}>
            Lịch trình mọi người chia sẻ ở {province.name} sẽ hiện ở đây khi
            tính năng Cộng đồng hoàn thành.
          </AppText>
        </MessageCard>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  missing: { flex: 1, justifyContent: 'center', backgroundColor: colors.cream },
  // Phần nội dung bo góc trên, đè nhẹ lên ảnh.
  sheet: {
    marginTop: -spacing.xl,
    padding: spacing.gutter,
    paddingBottom: spacing.xl * 2,
    backgroundColor: colors.cream,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  meta: { marginTop: spacing.xs },
  tagline: { marginTop: spacing.sm },
  photoLink: { alignSelf: 'flex-start', paddingVertical: spacing.sm },
});
