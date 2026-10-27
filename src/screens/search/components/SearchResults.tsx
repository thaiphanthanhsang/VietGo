import React from 'react';
import { StyleSheet } from 'react-native';
import { AppText, EmptyState, MessageCard } from '../../../components';
import { searchProvinces } from '../../../services/search';
import { colors, fontSize, spacing } from '../../../theme';
import type { Province } from '../../../types/province';
import type { SearchFilter, SearchHit } from '../../../types/search';
import { matchesFilter } from '../../../utils/searchFilter';
import { PlaceResultRow } from './PlaceResultRow';
import { ProvinceResultRow } from './ProvinceResultRow';
import { ResultSectionTitle } from './ResultSectionTitle';

type SearchResultsProps = {
  query: string;
  filter: SearchFilter;
  status: 'idle' | 'loading' | 'ok' | 'error';
  nearbyHits: SearchHit[];
  everywhereHits: SearchHit[];
  error?: string;
  onProvincePress: (province: Province) => void;
  onHitPress: (hit: SearchHit) => void;
};

/** Kết quả theo từ khoá: tỉnh thành, địa điểm gần bạn và địa điểm khắp Việt Nam. */
export function SearchResults({
  query,
  filter,
  status,
  nearbyHits,
  everywhereHits,
  error,
  onProvincePress,
  onHitPress,
}: SearchResultsProps) {
  // Tỉnh thành chỉ hiện ở "Tất cả"; các bộ lọc khác chỉ về địa điểm.
  const provinces = filter === 'all' ? searchProvinces(query) : [];
  const nearby = nearbyHits.filter(hit => matchesFilter(hit, filter));
  const everywhere = everywhereHits.filter(hit => matchesFilter(hit, filter));
  const hasResults = provinces.length + nearby.length + everywhere.length > 0;

  return (
    <>
      {provinces.length ? (
        <>
          <ResultSectionTitle title="Tỉnh thành" />
          {provinces.map(province => (
            <ProvinceResultRow
              key={province.id}
              province={province}
              onPress={() => onProvincePress(province)}
            />
          ))}
        </>
      ) : null}

      {status === 'loading' && !nearby.length && !everywhere.length ? (
        <AppText size={fontSize.small} color={colors.muted} style={styles.note}>
          Đang tìm…
        </AppText>
      ) : null}

      {status === 'error' ? (
        <MessageCard>
          <AppText size={fontSize.small} color={colors.navy}>
            Không tìm được: {error}
          </AppText>
        </MessageCard>
      ) : null}

      {nearby.length ? (
        <>
          <ResultSectionTitle title="Gần bạn" count={nearby.length} />
          {nearby.map(hit => (
            <PlaceResultRow
              key={hit.id}
              hit={hit}
              onPress={() => onHitPress(hit)}
            />
          ))}
        </>
      ) : null}

      {everywhere.length ? (
        <>
          <ResultSectionTitle title="Khắp Việt Nam" count={everywhere.length} />
          {everywhere.map(hit => (
            <PlaceResultRow
              key={hit.id}
              hit={hit}
              onPress={() => onHitPress(hit)}
            />
          ))}
        </>
      ) : null}

      {status === 'ok' && !hasResults ? (
        <EmptyState
          title="Không tìm thấy kết quả"
          detail={
            filter === 'all'
              ? 'Thử từ khoá khác, hoặc gõ thêm tên tỉnh/quận.'
              : 'Thử chọn "Tất cả" hoặc từ khoá khác.'
          }
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: spacing.lg },
});
