import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { APP_NAME, APP_VERSION } from '../../constants/app';
import { DATA_SOURCES, FAQ } from '../../constants/help';
import type { AppStackParamList } from '../../types/navigation';
import { Card } from '../../ui/Card';
import { ListRow } from '../../ui/ListRow';
import { ScreenHeader } from '../../ui/ScreenHeader';
import { Sect } from '../../ui/Sect';
import { T } from '../../ui/T';
import { C, F, S } from '../../ui/tokens';
import { openUrl } from '../../utils/links';
import { FaqItem } from './components/FaqItem';

type Props = NativeStackScreenProps<AppStackParamList, 'Help'>;

/** Trợ giúp và giới thiệu: câu hỏi thường gặp, về ứng dụng và nguồn dữ liệu được dùng. */
export function HelpScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScreenHeader title="Trợ giúp và giới thiệu" onBack={navigation.goBack} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: S.gutter,
          paddingBottom: S.xl,
        }}
      >
        <Card style={{ padding: S.lg, marginTop: S.sm }}>
          <T bold size={F.h3} color={C.navy}>
            {APP_NAME}
          </T>
          <T size={F.small} color={C.muted}>
            Phiên bản {APP_VERSION}
          </T>
          <T
            size={F.body}
            color={C.text}
            style={{ marginTop: S.sm, lineHeight: F.body * 1.5 }}
          >
            VietGo giúp bạn khám phá địa điểm quanh mình, lên kế hoạch chuyến đi
            theo từng ngày và chia sẻ lịch trình của mình để người khác dùng
            lại.
          </T>
        </Card>

        <Sect title="Câu hỏi thường gặp" />
        <View>
          {FAQ.map(item => (
            <FaqItem
              key={item.question}
              question={item.question}
              answer={item.answer}
            />
          ))}
        </View>

        <Sect title="Nguồn dữ liệu" subtitle="Bấm để xem trang của nguồn" />
        {DATA_SOURCES.map(source => (
          <ListRow
            key={source.name}
            icon="globe-outline"
            label={source.name}
            note={source.usage}
            onPress={() => openUrl(source.url)}
          />
        ))}
        <T size={F.caption} color={C.muted} style={{ marginTop: S.md }}>
          Bản đồ chỉ mang tính minh hoạ, không dùng để chỉ đường hay xác định
          địa giới.
        </T>
      </ScrollView>
    </SafeAreaView>
  );
}
