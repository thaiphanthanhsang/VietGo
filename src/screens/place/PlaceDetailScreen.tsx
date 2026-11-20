import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Button,
  DetailHero,
  InfoRow,
  TextLink,
} from '../../components';
import { photoCredit } from '../../data/illustrations';
import { colors, fontSize, radius, spacing } from '../../theme';
import type { AppStackParamList } from '../../types/navigation';
import { formatDistance } from '../../utils/distance';
import { openDirections, openUrl, wikidataUrl } from '../../utils/links';

type Props = NativeStackScreenProps<AppStackParamList, 'PlaceDetail'>;

export function PlaceDetailScreen({ navigation, route }: Props) {
  const { place } = route.params;
  const { photo } = place;

  return (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
      <DetailHero photo={photo} onBack={navigation.goBack} />

      <View style={styles.sheet}>
        <AppText size={fontSize.caption} color={colors.muted} numberOfLines={2}>
          {photoCredit(photo)}
        </AppText>
        {photo.page ? (
          <TextLink
            label="Xem tác giả và giấy phép của ảnh"
            size={fontSize.caption}
            onPress={() => openUrl(photo.page!)}
            style={styles.photoLink}
          />
        ) : null}

        <AppText
          bold
          size={fontSize.caption}
          color={colors.primary}
          style={styles.kind}
        >
          {place.kind}
          {place.distance != null
            ? ` · cách ${formatDistance(place.distance)}`
            : ''}
        </AppText>
        <AppText bold size={fontSize.heading1} color={colors.navy}>
          {place.name}
        </AppText>

        {place.description ? (
          <AppText color={colors.text} style={styles.description}>
            {place.description}
          </AppText>
        ) : null}

        {place.address ? (
          <InfoRow icon="location-outline" text={place.address} />
        ) : null}
        {place.openingHours ? (
          <InfoRow
            icon="time-outline"
            text={`Giờ mở cửa (theo OpenStreetMap): ${place.openingHours}`}
          />
        ) : null}
        {place.website ? (
          <InfoRow
            icon="globe-outline"
            text="Trang web"
            onPress={() => openUrl(place.website!)}
          />
        ) : null}
        {place.wikipediaUrl ? (
          <InfoRow
            icon="book-outline"
            text="Đọc thêm trên Wikipedia"
            onPress={() => openUrl(place.wikipediaUrl!)}
          />
        ) : null}
        {place.wikidataId?.startsWith('Q') ? (
          <InfoRow
            icon="open-outline"
            text="Xem trên Wikidata"
            onPress={() => openUrl(wikidataUrl(place.wikidataId!))}
          />
        ) : null}

        <Button
          label="Xem trên bản đồ"
          variant="outline"
          onPress={() =>
            navigation.navigate('MainTabs', {
              screen: 'Map',
              params: { pin: place },
            })
          }
          style={styles.directions}
        />
        <Button
          label="Chỉ đường"
          onPress={() => openDirections(place.lat, place.lng)}
          style={styles.secondButton}
        />
        <AppText
          size={fontSize.caption}
          color={colors.muted}
          style={styles.note}
        >
          Chưa có điểm đánh giá: nguồn dữ liệu mở không cung cấp, VietGo không
          tự đặt ra số liệu. Khoảng cách (nếu có) là đường chim bay. Nguồn:{' '}
          {place.sourceLabel}.
        </AppText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  // Phần nội dung bo góc trên, đè nhẹ lên ảnh.
  sheet: {
    marginTop: -spacing.xl,
    padding: spacing.gutter,
    paddingBottom: spacing.xl * 2,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  photoLink: { alignSelf: 'flex-start', paddingVertical: spacing.xs },
  kind: { marginTop: spacing.md },
  description: { marginTop: spacing.md, lineHeight: fontSize.body * 1.5 },
  directions: { marginTop: spacing.xl },
  secondButton: { marginTop: spacing.md },
  note: { marginTop: spacing.md },
});
