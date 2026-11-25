import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppText,
  CategoryPill,
  Icon,
  SearchBarButton,
  SectionHeader,
} from '../../components';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { colors, fontSize, spacing } from '../../theme';
import { BANNER_OVERLAP, DiscoverHeader } from './components/DiscoverHeader';
import { NearbySection } from './components/NearbySection';
import { WeekendSection } from './components/WeekendSection';
import { ScrollTopButton } from '../../components/ScrollTopButton';
import { useScrollToTop } from '../../hooks/useScrollToTop';

// Màn Thông báo chưa làm nên tạm báo "sắp có" thay vì để nút không phản hồi.
// tạm báo "sắp có" thay vì để nút không phản hồi.
export function DiscoverScreen() {
  const scrollTop = useScrollToTop();
  const navigation = useAppNavigation();
  const openMap = () => navigation.navigate('MainTabs', { screen: 'Map' });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={{ flex: 1 }}>
        <ScrollView
          ref={scrollTop.ref}
          onScroll={scrollTop.onScroll}
          scrollEventThrottle={100}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: spacing.lg },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <DiscoverHeader
            onNotificationsPress={() => navigation.navigate('Notifications')}
          />

          <View style={styles.body}>
            <View style={styles.search}>
              <SearchBarButton
                placeholder="Tìm địa điểm, tỉnh thành, trải nghiệm..."
                onPress={() => navigation.navigate('Search')}
              />
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mở địa điểm quanh bạn"
              onPress={() => navigation.navigate('NearbyMap')}
              style={styles.nearbyLink}
            >
              <Icon name="location" size={16} color={colors.primary} />
              <AppText bold size={fontSize.small}>
                Địa điểm gần bạn
              </AppText>
              <Icon name="chevron-forward" size={13} color={colors.muted} />
            </Pressable>

            <View style={styles.pills}>
              <CategoryPill
                label="Cà phê"
                icon="cafe"
                onPress={() =>
                  navigation.navigate('NearbyMap', { initialFilter: 'cafe' })
                }
              />
              <CategoryPill
                label="Ăn uống"
                icon="restaurant"
                onPress={() =>
                  navigation.navigate('NearbyMap', { initialFilter: 'food' })
                }
              />
              <CategoryPill
                label="Check-in"
                icon="camera"
                onPress={() =>
                  navigation.navigate('NearbyMap', { initialFilter: 'checkin' })
                }
              />
            </View>

            <Button
              label="Hỏi VietGo AI"
              variant="outline"
              onPress={() => navigation.navigate('AIAssistant')}
              style={styles.aiButton}
            />

            <SectionHeader
              title="Gợi ý gần bạn"
              linkLabel="Xem bản đồ"
              onLinkPress={() => navigation.navigate('NearbyMap')}
            />
            <NearbySection
              onPlacePress={place =>
                navigation.navigate('NearbyMap', { selectedPlaceId: place.id })
              }
            />

            <WeekendSection
              onProvincePress={province =>
                navigation.navigate('ProvinceDetail', {
                  provinceId: province.id,
                })
              }
              onSeeMapPress={openMap}
            />
          </View>

          <SectionHeader
            title="Gợi ý gần bạn"
            linkLabel="Xem bản đồ"
            onLinkPress={() => navigation.navigate('NearbyMap')}
          />
          <NearbySection
            onPlacePress={place =>
              navigation.navigate('NearbyMap', { selectedPlaceId: place.id })
            }
          />

          <WeekendSection
            onProvincePress={province =>
              navigation.navigate('ProvinceDetail', { provinceId: province.id })
            }
            onSeeMapPress={openMap}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl * 2 },
  body: { paddingHorizontal: spacing.gutter },
  search: { marginTop: -BANNER_OVERLAP },
  nearbyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: spacing.md,
    minHeight: 22,
  },
  pills: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  aiButton: { marginTop: spacing.md },
});
