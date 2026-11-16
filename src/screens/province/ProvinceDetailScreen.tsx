import React from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getProvinceById } from '../../data/provinces';
import type { AppStackParamList } from '../../types/navigation';
import { Empty } from '../../ui/Empty';
import { C, S } from '../../ui/tokens';
import { ProvinceContent } from './components/ProvinceContent';

type Props = NativeStackScreenProps<AppStackParamList, 'ProvinceDetail'>;

/** Trang chi tiết một tỉnh: ảnh, giới thiệu, địa điểm, quán ăn, cà phê và lịch trình cộng đồng. */
export function ProvinceDetailScreen({ navigation, route }: Props) {
  const province = getProvinceById(route.params.provinceId);
  if (!province) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          padding: S.gutter,
          backgroundColor: C.cream,
        }}
      >
        <Empty title="Không tìm thấy tỉnh thành" />
      </View>
    );
  }
  return (
    <ProvinceContent
      province={province}
      onBack={navigation.goBack}
      onPlacePress={place => navigation.navigate('PlaceDetail', { place })}
      onPlanPress={trip =>
        navigation.navigate('MainTabs', {
          screen: 'Community',
          params: {
            screen: 'PlanDetail',
            initial: false,
            params: { tripId: trip.id },
          },
        })
      }
      onCreateTrip={() =>
        navigation.navigate('MainTabs', {
          screen: 'Trips',
          params: {
            screen: 'TripEditor',
            initial: false,
            params: { provinceId: province.id },
          },
        })
      }
    />
  );
}
