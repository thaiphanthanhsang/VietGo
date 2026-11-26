import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { PlaceImage, TextField } from '../../../components';
import { AI_COST_NOTE, AI_MAX_STOPS } from '../../../constants/ai';
import { getProvinceById } from '../../../data/provinces';
import type { AITripDraft } from '../../../types/ai';
import type { TripStop } from '../../../types/trip';
import { Btn } from '../../../ui/Btn';
import { Card } from '../../../ui/Card';
import { Chip } from '../../../ui/Chip';
import { ChipScroll } from '../../../ui/ChipScroll';
import { T } from '../../../ui/T';
import { C, F, R, S } from '../../../ui/tokens';
import { StopRow } from '../../trips/components/StopRow';
import { ChatbotMascot } from './ChatbotMascot';
import { Ic } from '../../../ui/Ic';
import { formatMoney } from '../../../utils/money';
import { formatTripRange } from '../../../utils/tripDates';

type Props = {
  draft: AITripDraft;
  disabled: boolean;
  onChange: (draft: AITripDraft) => void;
};
export function AITripPreview({ draft, disabled, onChange }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editOverview, setEditOverview] = useState(false);
  const [showPlaces, setShowPlaces] = useState(false);
  const [selected, setSelected] = useState(0);
  const day = draft.days[selected];
  const total = draft.days
    .flatMap(d => d.stops)
    .reduce((sum, stop) => sum + stop.cost, draft.extraCost);
  const changeStop = (id: string, patch: Partial<TripStop>) =>
    onChange({
      ...draft,
      days: draft.days.map((d, i) =>
        i === selected
          ? {
              ...d,
              stops: d.stops.map(stop =>
                stop.id === id ? { ...stop, ...patch } : stop,
              ),
            }
          : d,
      ),
    });
  const used = new Set(draft.days.flatMap(d => d.stops.map(stop => stop.id)));
  return (
    <ScrollView
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <View style={styles.hero}>
        <ChatbotMascot state="happy" size={72} />
        <T bold color={C.primary} style={styles.heroText}>
          Xong rồi! Xem lại lịch trình rồi lưu nhé.
        </T>
      </View>
      <T bold size={F.h1} color={C.navy}>
        {draft.input.title}
      </T>
      <T color={C.muted}>
        {getProvinceById(draft.input.provinceId)?.name} · {draft.input.people}{' '}
        người
      </T>
      <T>{formatTripRange(draft.input.startDate, draft.input.dayCount)}</T>
      <Card style={styles.card}>
        <T size={F.small} color={C.muted}>
          CHI PHÍ DỰ KIẾN
        </T>
        <T bold size={F.h2} color={C.primary}>
          {formatMoney(total)} / người
        </T>
        <T size={F.body}>
          Cả nhóm {formatMoney(total * draft.input.people)} · Ngân sách{' '}
          {formatMoney(draft.input.budgetPerPerson)}/người
        </T>
        <T size={F.small} color={C.muted}>
          {AI_COST_NOTE}
        </T>
        {total > draft.input.budgetPerPerson ? (
          <T color={C.red}>
            Đã vượt ngân sách. Giảm chi phí trước khi xác nhận.
          </T>
        ) : null}
        <T size={F.caption} color={C.muted}>
          Nguồn: Wikidata, © OpenStreetMap contributors · Powered by Geoapify
          {draft.source === 'firestore_stale'
            ? ' · Đang dùng cache cũ, cần kiểm tra lại.'
            : ''}
        </T>
      </Card>
      <Btn
        label={
          editOverview ? 'Xong thông tin chung' : 'Sửa tên và chi phí khác'
        }
        icon="create-outline"
        light
        disabled={disabled}
        onPress={() => setEditOverview(!editOverview)}
      />
      {editOverview ? (
        <View style={styles.fields}>
          <TextField
            label="Tên chuyến đi"
            value={draft.input.title}
            maxLength={100}
            editable={!disabled}
            onChangeText={title =>
              onChange({ ...draft, input: { ...draft.input, title } })
            }
          />
          <TextField
            label="Ước tính ăn uống, lưu trú, di chuyển chưa tính ở điểm dừng (VND/người)"
            value={String(draft.extraCost)}
            editable={!disabled}
            keyboardType="number-pad"
            maxLength={9}
            onChangeText={value =>
              onChange({ ...draft, extraCost: Number(value) })
            }
          />
        </View>
      ) : null}
      <ChipScroll>
        {draft.days.map((d, index) => (
          <Chip
            key={d.dayNumber}
            label={`Ngày ${d.dayNumber}`}
            active={index === selected}
            onPress={() => {
              setSelected(index);
              setEditingId(null);
              setShowPlaces(false);
            }}
          />
        ))}
      </ChipScroll>
      <TextField
        label="Chủ đề ngày"
        value={day.theme}
        maxLength={100}
        editable={!disabled}
        onChangeText={theme =>
          onChange({
            ...draft,
            days: draft.days.map((d, index) =>
              index === selected ? { ...d, theme } : d,
            ),
          })
        }
      />
      <T size={F.small} color={C.muted}>
        Chạm vào địa điểm để sửa giờ, thời lượng và chi phí.
      </T>
      <View>
        {day.stops.map((stop, index) => (
          <React.Fragment key={stop.id}>
            <StopRow
              showHandle={false}
              stop={stop}
              isFirst={index === 0}
              isLast={index === day.stops.length - 1}
              onPress={() => {
                if (!disabled)
                  setEditingId(editingId === stop.id ? null : stop.id);
              }}
            />
            {editingId === stop.id ? (
              <Card style={styles.editor}>
                <T bold>{stop.name}</T>
                <T color={C.muted}>
                  {stop.kind} ·{' '}
                  {draft.places.find(p => p.id === stop.id)?.sourceLabel}
                </T>
                <TextField
                  label="Giờ đến (HH:MM)"
                  value={stop.time}
                  editable={!disabled}
                  maxLength={5}
                  onChangeText={time => changeStop(stop.id, { time })}
                />
                <TextField
                  label="Thời lượng (30–600 phút)"
                  value={String(stop.durationMin)}
                  editable={!disabled}
                  keyboardType="number-pad"
                  maxLength={3}
                  onChangeText={value =>
                    changeStop(stop.id, { durationMin: Number(value) })
                  }
                />
                <TextField
                  label="Chi phí ước tính (VND/người)"
                  value={String(stop.cost)}
                  editable={!disabled}
                  keyboardType="number-pad"
                  maxLength={9}
                  onChangeText={value =>
                    changeStop(stop.id, { cost: Number(value) })
                  }
                />
                <Btn
                  label="Bỏ địa điểm"
                  outline
                  disabled={disabled || day.stops.length <= 1}
                  onPress={() =>
                    onChange({
                      ...draft,
                      days: draft.days.map((d, dayIndex) =>
                        dayIndex === selected
                          ? {
                              ...d,
                              stops: d.stops.filter(s => s.id !== stop.id),
                            }
                          : d,
                      ),
                    })
                  }
                />
                <Btn label="Xong" light onPress={() => setEditingId(null)} />
              </Card>
            ) : null}
          </React.Fragment>
        ))}
      </View>
      <T size={F.small} color={C.muted} style={styles.summary}>
        {day.stops.length} điểm · Ước tính{' '}
        {formatMoney(day.stops.reduce((sum, stop) => sum + stop.cost, 0))}/người
        trong ngày
      </T>
      {day.stops.length < AI_MAX_STOPS ? (
        <View style={styles.fields}>
          <Btn
            label={showPlaces ? 'Đóng danh sách địa điểm' : 'Thêm địa điểm'}
            icon={showPlaces ? 'close' : 'add'}
            light
            disabled={disabled}
            onPress={() => setShowPlaces(!showPlaces)}
          />
          {showPlaces ? (
            <>
              <T bold>Địa điểm phù hợp cho chuyến đi</T>
              <T color={C.muted}>
                Sau khi thêm, hãy chỉnh giờ, thời lượng và chi phí cho phù hợp.
              </T>
              {draft.places
                .filter(place => !used.has(place.id))
                .map(place => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Thêm ${place.name}`}
                    style={styles.placeRow}
                    key={place.id}
                    disabled={disabled}
                    onPress={() =>
                      onChange({
                        ...draft,
                        days: draft.days.map((d, index) =>
                          index === selected
                            ? {
                                ...d,
                                stops: [
                                  ...d.stops,
                                  {
                                    id: place.id,
                                    name: place.name,
                                    lat: place.lat,
                                    lng: place.lng,
                                    kind: place.kind,
                                    photo: place.photo,
                                    time: '18:00',
                                    durationMin: 60,
                                    cost: 0,
                                    note: AI_COST_NOTE,
                                  },
                                ],
                              }
                            : d,
                        ),
                      })
                    }
                  >
                    <PlaceImage
                      photo={place.photo}
                      placeholder={{
                        kind: place.kind,
                        seed: place.id,
                        name: place.name,
                      }}
                      style={styles.photo}
                    />
                    <View style={styles.placeCopy}>
                      <T bold color={C.navy} lines={2}>
                        {place.name}
                      </T>
                      <T size={F.small} color={C.muted}>
                        {place.kind}
                      </T>
                    </View>
                    <Ic name="add-circle-outline" color={C.primary} />
                  </Pressable>
                ))}
            </>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { padding: S.gutter, gap: S.md },
  hero: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  heroText: { flex: 1 },
  card: { padding: S.md, gap: S.sm },
  fields: { gap: S.sm },
  editor: { padding: S.lg, gap: S.sm, marginBottom: S.lg },
  summary: { textAlign: 'center', marginBottom: S.md },
  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    paddingVertical: S.md,
    borderBottomWidth: 1,
    borderColor: C.line,
  },
  photo: { width: 64, height: 64, borderRadius: R.s },
  placeCopy: { flex: 1 },
});
