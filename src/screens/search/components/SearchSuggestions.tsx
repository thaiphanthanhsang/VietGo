import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Button, Chip, MessageCard } from '../../../components';
import { getProvinceById } from '../../../data/provinces';
import { colors, fontSize, spacing } from '../../../theme';
import type { Province } from '../../../types/province';
import type { SearchFilter, SearchHit } from '../../../types/search';
import { matchesFilter } from '../../../utils/searchFilter';
import { PlaceResultRow } from './PlaceResultRow';
import { ResultSectionTitle } from './ResultSectionTitle';
import { SEARCH_FILTERS } from './SearchFilterBar';

const FEATURED_PROVINCE_IDS = [
  'hcm',
  'lamdong',
  'hanoi',
  'danang',
  'angiang',
  'quangninh',
];
const MAX_NEARBY_ROWS = 30;

type SearchSuggestionsProps = {
  filter: SearchFilter;
  hasLocation: boolean;
  locationMessage: string | null;
  onEnableLocation: () => void;
  /** Địa điểm quanh người dùng; `null` khi đang tải. */
  nearbyHits: SearchHit[] | null;
  onProvincePress: (province: Province) => void;
  onHitPress: (hit: SearchHit) => void;
};

/** Nội dung khi chưa gõ gì: lời mời bật vị trí, tỉnh nổi bật và địa điểm quanh bạn. */
export function SearchSuggestions({
  filter,
  hasLocation,
  locationMessage,
  onEnableLocation,
  nearbyHits,
  onProvincePress,
  onHitPress,
}: SearchSuggestionsProps) {
  const filterLabel = SEARCH_FILTERS.find(f => f.key === filter)?.label;
  const visibleHits = (nearbyHits ?? [])
    .filter(hit => matchesFilter(hit, filter))
    .slice(0, MAX_NEARBY_ROWS);

  return (
    <>
      {hasLocation ? null : (
        <View style={styles.locationCard}>
          <MessageCard>
            <AppText bold color={colors.navy}>
              Bật vị trí để ưu tiên kết quả gần bạn
            </AppText>
            <AppText size={fontSize.small} color={colors.muted}>
              {locationMessage ??
                'Vẫn tìm được khắp Việt Nam khi chưa bật vị trí.'}
            </AppText>
            <Button label="Bật vị trí" onPress={onEnableLocation} />
          </MessageCard>
        </View>
      )}

      {filter === 'all' ? (
        <>
          <ResultSectionTitle title="Tỉnh thành nổi bật" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            {FEATURED_PROVINCE_IDS.map(getProvinceById).map(province =>
              province ? (
                <Chip
                  key={province.id}
                  label={province.name}
                  onPress={() => onProvincePress(province)}
                />
              ) : null,
            )}
          </ScrollView>
        </>
      ) : null}

      {hasLocation ? (
        <>
          <ResultSectionTitle
            title={
              filter === 'all' ? 'Quanh bạn' : `Quanh bạn · ${filterLabel}`
            }
          />
          {nearbyHits === null ? (
            <AppText
              size={fontSize.small}
              color={colors.muted}
              style={styles.note}
            >
              Đang tải địa điểm quanh bạn…
            </AppText>
          ) : visibleHits.length ? (
            visibleHits.map(hit => (
              <PlaceResultRow
                key={hit.id}
                hit={hit}
                onPress={() => onHitPress(hit)}
              />
            ))
          ) : (
            <AppText
              size={fontSize.small}
              color={colors.muted}
              style={styles.note}
            >
              Chưa có địa điểm phù hợp quanh bạn.
            </AppText>
          )}
        </>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  locationCard: { marginTop: spacing.md },
  chips: { gap: spacing.sm, paddingTop: spacing.sm },
  note: { marginTop: spacing.sm },
});
