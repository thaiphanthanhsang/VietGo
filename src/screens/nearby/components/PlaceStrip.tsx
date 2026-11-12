import React, { useEffect, useRef } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { spacing } from '../../../theme';
import type { SearchHit } from '../../../types/search';
import { MAP_PLACE_CARD_WIDTH, MapPlaceCard } from './MapPlaceCard';

const GAP = spacing.md;
const ITEM_SIZE = MAP_PLACE_CARD_WIDTH + GAP;

/** Dải thẻ địa điểm cuộn ngang; tự cuộn tới thẻ đang chọn (ví dụ khi chạm pin trên bản đồ). */
export function PlaceStrip({
  hits,
  selectedId,
  onSelect,
}: {
  hits: SearchHit[];
  selectedId: string | null;
  onSelect: (hit: SearchHit) => void;
}) {
  const list = useRef<FlatList<SearchHit>>(null);

  useEffect(() => {
    const index = hits.findIndex(hit => hit.id === selectedId);
    if (index >= 0) {
      list.current?.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
    }
  }, [selectedId, hits]);

  return (
    <FlatList
      ref={list}
      horizontal
      data={hits}
      keyExtractor={hit => hit.id}
      renderItem={({ item }) => (
        <MapPlaceCard
          hit={item}
          selected={item.id === selectedId}
          onPress={() => onSelect(item)}
        />
      )}
      ItemSeparatorComponent={() => <View style={{ width: GAP }} />}
      getItemLayout={(_, index) => ({
        length: ITEM_SIZE,
        offset: ITEM_SIZE * index,
        index,
      })}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.gutter, paddingVertical: spacing.xs },
});
