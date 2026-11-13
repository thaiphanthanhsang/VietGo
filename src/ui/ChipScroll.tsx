import React from 'react';
import { ScrollView } from 'react-native';

/** Hàng chip cuộn ngang. */
export function ChipScroll({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingRight: 14 }}
      style={{ flexGrow: 0 }}
    >
      {children}
    </ScrollView>
  );
}
