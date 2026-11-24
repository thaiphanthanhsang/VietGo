import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { TextField } from '../../../components';
import { AI_COST_NOTE } from '../../../constants/ai';
import { getProvinceById } from '../../../data/provinces';
import type { AITripDraft } from '../../../types/ai';
import type { TripStop } from '../../../types/trip';
import { Btn } from '../../../ui/Btn';
import { Card } from '../../../ui/Card';
import { Chip } from '../../../ui/Chip';
import { ChipScroll } from '../../../ui/ChipScroll';
import { T } from '../../../ui/T';
import { C, S } from '../../../ui/tokens';
import { formatMoney } from '../../../utils/money';
import { formatTripRange } from '../../../utils/tripDates';

type Props = {
  draft: AITripDraft;
  disabled: boolean;
  onChange: (draft: AITripDraft) => void;
};
export function AITripPreview({ draft, disabled, onChange }: Props) {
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
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <T bold>
        {getProvinceById(draft.input.provinceId)?.name} · {draft.input.people}{' '}
        người
      </T>
      <T>{formatTripRange(draft.input.startDate, draft.input.dayCount)}</T>
      <Card style={styles.card}>
        <T bold color={C.coral}>
          {AI_COST_NOTE}
        </T>
        <T>
          Ước tính: {formatMoney(total)}/người · cả nhóm:{' '}
          {formatMoney(total * draft.input.people)}
        </T>
        <T>Ngân sách: {formatMoney(draft.input.budgetPerPerson)}/người</T>
        {total > draft.input.budgetPerPerson ? (
          <T color={C.red}>
            Đã vượt ngân sách. Giảm chi phí trước khi xác nhận.
          </T>
        ) : null}
        <T color={C.muted}>
          Nguồn: Wikidata, © OpenStreetMap contributors · Powered by Geoapify
          {draft.source === 'firestore_stale'
            ? ' · Đang dùng cache cũ, cần kiểm tra lại.'
            : ''}
        </T>
      </Card>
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
        onChangeText={value => onChange({ ...draft, extraCost: Number(value) })}
      />
      <ChipScroll>
        {draft.days.map((d, index) => (
          <Chip
            key={d.dayNumber}
            label={`Ngày ${d.dayNumber}`}
            active={index === selected}
            onPress={() => setSelected(index)}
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
      {day.stops.map(stop => (
        <Card key={stop.id} style={styles.card}>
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
            onChangeText={value => changeStop(stop.id, { cost: Number(value) })}
          />
          <Btn
            label="Bỏ địa điểm"
            outline
            disabled={disabled || day.stops.length <= 1}
            onPress={() =>
              onChange({
                ...draft,
                days: draft.days.map((d, index) =>
                  index === selected
                    ? { ...d, stops: d.stops.filter(s => s.id !== stop.id) }
                    : d,
                ),
              })
            }
          />
        </Card>
      ))}
      {day.stops.length < 5 ? (
        <View style={styles.fields}>
          <T bold>Thêm từ địa điểm đã tải</T>
          <T color={C.muted}>
            Sau khi thêm, hãy chỉnh giờ, thời lượng và chi phí cho phù hợp.
          </T>
          {draft.places
            .filter(place => !used.has(place.id))
            .map(place => (
              <Btn
                key={place.id}
                label={place.name}
                light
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
              />
            ))}
        </View>
      ) : null}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { padding: S.gutter, gap: S.md },
  card: { padding: S.md, gap: S.sm },
  fields: { gap: S.sm },
});
