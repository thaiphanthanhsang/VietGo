import React, { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, IconButton, SearchInput } from '../../components';
import { useCurrentLocation } from '../../hooks/useCurrentLocation';
import { useNearbyHits } from '../../hooks/useNearbyHits';
import { useSearch } from '../../hooks/useSearch';
import { colors, spacing } from '../../theme';
import type { Province } from '../../types/province';
import type { AppStackParamList } from '../../types/navigation';
import type { SearchFilter, SearchHit } from '../../types/search';
import { showComingSoon } from '../../utils/comingSoon';
import { PlaceDetailSheet } from './components/PlaceDetailSheet';
import { SearchFilterBar } from './components/SearchFilterBar';
import { SearchResults } from './components/SearchResults';
import { SearchSuggestions } from './components/SearchSuggestions';

type Props = NativeStackScreenProps<AppStackParamList, 'Search'>;

export function SearchScreen({ navigation, route }: Props) {
  const presetFilter = route.params?.initialFilter;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilter>(presetFilter ?? 'all');
  const [selectedHit, setSelectedHit] = useState<SearchHit | null>(null);

  const {
    coordinates,
    message: locationMessage,
    requestLocation,
  } = useCurrentLocation();
  const nearbyHits = useNearbyHits(coordinates);
  const search = useSearch(query, coordinates);

  const openHit = (hit: SearchHit) => {
    Keyboard.dismiss();
    setSelectedHit(hit);
  };
  // Màn bản đồ tỉnh chưa làm nên tạm báo "sắp có".
  const openProvince = (province: Province) =>
    showComingSoon(`Bản đồ ${province.city ?? province.name}`);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <IconButton
            icon="chevron-back"
            label="Quay lại"
            onPress={navigation.goBack}
          />
          <SearchInput
            value={query}
            onChangeText={setQuery}
            placeholder="Tỉnh, quán ăn, chỗ chơi, đường phố..."
            autoFocus={!presetFilter}
          />
        </View>
        <View style={styles.filters}>
          <SearchFilterBar selected={filter} onSelect={setFilter} />
        </View>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.content}
      >
        {search.isSearching ? (
          <SearchResults
            query={query}
            filter={filter}
            status={search.status}
            nearbyHits={search.nearbyHits}
            everywhereHits={search.everywhereHits}
            error={search.error}
            onProvincePress={openProvince}
            onHitPress={openHit}
          />
        ) : (
          <SearchSuggestions
            filter={filter}
            hasLocation={!!coordinates}
            locationMessage={locationMessage}
            onEnableLocation={requestLocation}
            nearbyHits={nearbyHits}
            onProvincePress={openProvince}
            onHitPress={openHit}
          />
        )}
        <AppText size={10} color={colors.muted} style={styles.credit}>
          Dữ liệu © OpenStreetMap contributors · Powered by Geoapify
        </AppText>
      </ScrollView>

      <PlaceDetailSheet
        hit={selectedHit}
        onClose={() => setSelectedHit(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.cream },
  header: { paddingHorizontal: spacing.gutter, paddingTop: spacing.sm },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  filters: { marginTop: spacing.md },
  content: { paddingHorizontal: spacing.gutter, paddingBottom: spacing.xl },
  credit: { marginTop: spacing.lg, textAlign: 'center' },
});
