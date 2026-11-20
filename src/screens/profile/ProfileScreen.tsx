import React from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { useAuth } from '../../hooks/useAuth';
import { useMyTrips } from '../../hooks/useMyTrips';
import { useTabBarSpace } from '../../navigation/tabBarLayout';
import { UserAvatar } from '../../ui/UserAvatar';
import { Btn } from '../../ui/Btn';
import { Circle } from '../../ui/Circle';
import { ListRow } from '../../ui/ListRow';
import { T } from '../../ui/T';
import { X } from '../../ui/X';
import { C, F, HIT, R, S } from '../../ui/tokens';
import { ProfileStat } from './components/ProfileStat';

/** Tab "Cá nhân": hồ sơ, số liệu chuyến đi của bạn, lối tắt tới các màn khác và đăng xuất. */
export function ProfileScreen() {
  const { user, signOut } = useAuth();
  const navigation = useAppNavigation();
  const state = useMyTrips();
  const tabBarSpace = useTabBarSpace();

  const trips = state.status === 'ready' ? state.trips : [];
  const publicTrips = trips.filter(trip => trip.visibility === 'public');
  const likesReceived = publicTrips.reduce((sum, t) => sum + t.likeCount, 0);
  const name = user?.displayName || 'Bạn';

  const confirmSignOut = () =>
    Alert.alert('Đăng xuất?', 'Bạn có thể đăng nhập lại bất cứ lúc nào.', [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: () => signOut() },
    ]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: S.gutter,
          paddingBottom: tabBarSpace + S.lg,
        }}
      >
        <X style={{ justifyContent: 'space-between' }}>
          <Circle
            name="settings-outline"
            small
            label="Cài đặt"
            onPress={() => navigation.navigate('Settings')}
          />
          <Circle
            name="notifications-outline"
            small
            label="Thông báo"
            onPress={() => navigation.navigate('Notifications')}
          />
        </X>

        <View style={{ alignItems: 'center', paddingBottom: S.lg }}>
          <UserAvatar uid={user?.uid} name={name} size={92} />
          <T bold size={F.h2} color={C.navy} style={{ marginTop: S.md }}>
            {name}
          </T>
          <T size={F.small} color={C.muted}>
            {user?.email}
          </T>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('EditProfile')}
            style={{
              marginTop: S.md,
              minHeight: HIT,
              paddingHorizontal: S.xl,
              borderRadius: R.pill,
              borderWidth: 1,
              borderColor: C.primary,
              backgroundColor: C.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <T bold size={F.body} color={C.primary}>
              Chỉnh sửa hồ sơ
            </T>
          </Pressable>
        </View>

        <X style={{ gap: S.sm, alignItems: 'stretch' }}>
          <ProfileStat value={trips.length} label="Chuyến đi" />
          <ProfileStat value={publicTrips.length} label="Đã đăng" />
          <ProfileStat value={likesReceived} label="Lượt thích nhận được" />
        </X>

        <View style={{ marginTop: S.lg }}>
          <ListRow
            icon="briefcase"
            label="Chuyến đi của tôi"
            value={String(trips.length)}
            onPress={() => navigation.navigate('MainTabs', { screen: 'Trips' })}
          />
          <ListRow
            icon="people"
            label="Lịch trình cộng đồng"
            onPress={() =>
              navigation.navigate('MainTabs', { screen: 'Community' })
            }
          />
          <ListRow
            icon="stats-chart"
            iconColor={C.coral}
            label="Thống kê cộng đồng"
            note="Số liệu cập nhật trực tiếp"
            onPress={() => navigation.navigate('CommunityStats')}
          />
          <ListRow
            icon="notifications"
            label="Thông báo"
            onPress={() => navigation.navigate('Notifications')}
          />
          <ListRow
            icon="help-circle"
            label="Trợ giúp và giới thiệu"
            onPress={() => navigation.navigate('Help')}
          />
        </View>

        <Btn
          label="Đăng xuất"
          outline
          onPress={confirmSignOut}
          style={{ marginTop: S.xl }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
