import { AI_HISTORY_CHARS, AI_HISTORY_TURNS } from '../src/constants/ai';
import type { AITripRequest } from '../src/types/ai';
import type { TravelPlace } from '../src/types/place';
import { boundedChatHistory } from '../src/utils/aiChat';
import { getAIErrorMessage } from '../src/utils/aiErrors';
import {
  parseAITrip,
  validateAITripDraft,
  validateAITripRequest,
} from '../src/utils/aiTripValidation';

// Fixtures chỉ dùng kiểm thử validator, không phải dữ liệu AI trong ứng dụng.
const request: AITripRequest = {
  provinceId: 'hanoi',
  startDate: '2099-01-01',
  dayCount: 1,
  people: 2,
  budgetPerPerson: 1000000,
  purposes: ['food'],
};
const places: TravelPlace[] = ['Q1', 'Q2'].map((id, i) => ({
  id,
  name: `Nguồn ${i}`,
  lat: 21,
  lng: 105,
  kind: 'Điểm tham quan',
  photo: { uri: 'https://example.com/photo.jpg', illustrative: false },
  popularity: 0,
  sourceLabel: 'Wikidata',
}));
const response = () => ({
  title: 'Một ngày Hà Nội',
  extraCost: 100000,
  days: [
    {
      dayNumber: 1,
      theme: 'Khám phá',
      stops: [{ placeId: 'Q1', time: '08:00', durationMin: 60, cost: 200000 }],
    },
  ],
});

test('maps trusted source fields and preserves the per-person budget', () => {
  const draft = parseAITrip(response(), request, places, 'firestore');
  expect(draft.days[0].stops[0]).toMatchObject({
    name: 'Nguồn 0',
    lat: 21,
    cost: 200000,
  });
  expect(draft.days[0].stops[0].note).toContain('ước tính');
  expect(draft.input.budgetPerPerson).toBe(1000000);
});

test('maps short AI IDs back to trusted IDs and remains editable/saveable', () => {
  const value = response();
  value.days[0].stops[0].placeId = 'p1';
  const draft = parseAITrip(
    value,
    request,
    places,
    'network',
    new Map([['p1', 'Q1']]),
  );
  expect(draft.days[0].stops[0].id).toBe('Q1');
  expect(validateAITripDraft(draft).days[0].stops[0].id).toBe('Q1');
});

test('rejects unknown alias without falling back to a raw source ID', () => {
  expect(() =>
    parseAITrip(
      response(),
      request,
      places,
      'network',
      new Map([['p1', 'Q1']]),
    ),
  ).toThrow('field=days[0].stops[0].placeId condition=not_in_supplied_places');
});

test('identifies duplicate IDs separately from missing IDs', () => {
  const value = response();
  value.days[0].stops.push({ ...value.days[0].stops[0], time: '10:00' });
  expect(() => parseAITrip(value, request, places, 'network')).toThrow(
    'field=days[0].stops[1].placeId condition=duplicate_in_trip',
  );
});

test('identifies timing and budget failures without logging AI content', () => {
  const value = response();
  value.days[0].stops.push({
    ...value.days[0].stops[0],
    placeId: 'Q2',
    time: '09:00',
  });
  expect(() => parseAITrip(value, request, places, 'network')).toThrow(
    'field=days[0].stops[1].time condition=overlap_or_less_than_15_min_gap',
  );
  value.days[0].stops[1].time = '10:00';
  value.extraCost = 900000;
  expect(() => parseAITrip(value, request, places, 'network')).toThrow(
    'field=totalCost condition=exceeds_budget_per_person',
  );
});

test.each([
  [
    'unknown ID',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops[0].placeId = 'invented';
    },
  ],
  [
    'wrong day count',
    (v: ReturnType<typeof response>) => {
      v.days = [];
    },
  ],
  [
    'wrong day number',
    (v: ReturnType<typeof response>) => {
      v.days[0].dayNumber = 2;
    },
  ],
  [
    'empty day',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops = [];
    },
  ],
  [
    'invalid minute',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops[0].time = '08:75';
    },
  ],
  [
    'invalid hour',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops[0].time = '25:00';
    },
  ],
  [
    'overnight',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops[0].time = '23:30';
    },
  ],
  [
    'negative cost',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops[0].cost = -1;
    },
  ],
  [
    'non-finite cost',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops[0].cost = NaN;
    },
  ],
  [
    'fractional cost',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops[0].cost = 0.5;
    },
  ],
  [
    'over budget',
    (v: ReturnType<typeof response>) => {
      v.extraCost = 900000;
    },
  ],
  [
    'duplicate ID',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops.push({ ...v.days[0].stops[0], time: '10:00' });
    },
  ],
  [
    'overlapping stops',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops.push({
        ...v.days[0].stops[0],
        placeId: 'Q2',
        time: '08:30',
      });
    },
  ],
  [
    'missing travel time',
    (v: ReturnType<typeof response>) => {
      v.days[0].stops.push({
        ...v.days[0].stops[0],
        placeId: 'Q2',
        time: '09:00',
      });
    },
  ],
  [
    'blank title',
    (v: ReturnType<typeof response>) => {
      v.title = ' ';
    },
  ],
])('rejects %s', (_, mutate) => {
  const value = response();
  mutate(value);
  expect(() => parseAITrip(value, request, places, 'network')).toThrow(
    'ai/invalid',
  );
});

test('rejects invented source fields and ratings', () => {
  const value = response();
  Object.assign(value.days[0].stops[0], {
    name: 'Invented',
    lat: 10,
    stars: 5,
  });
  expect(() => parseAITrip(value, request, places, 'network')).toThrow();
});
test.each([null, 'text', [], { title: 2 }, { ...response(), days: 'invalid' }])(
  'rejects malformed structure %p',
  value => {
    expect(() => parseAITrip(value, request, places, 'network')).toThrow();
  },
);
test.each([
  { dayCount: 8 },
  { dayCount: 0 },
  { people: 31 },
  { people: 1.5 },
  { budgetPerPerson: Infinity },
  { budgetPerPerson: 0 },
  { startDate: '2099-02-31' },
  { startDate: '2000-01-01' },
  { provinceId: 'missing' },
  { purposes: ['secret'] },
])('validates request %p', patch => {
  expect(() => validateAITripRequest({ ...request, ...patch })).toThrow(
    'ai/input',
  );
});
test('rechecks edits and rebuilds source coordinates before saving', () => {
  const draft = parseAITrip(response(), request, places, 'network');
  draft.days[0].stops[0].lat = 999;
  expect(validateAITripDraft(draft).days[0].stops[0].lat).toBe(21);
  draft.days[0].stops[0].cost = 2000000;
  expect(() => validateAITripDraft(draft)).toThrow();
});
test('history keeps complete recent pairs within both bounds', () => {
  const turns = Array.from({ length: 20 }, (_, index) => ({
    id: String(index),
    user: `user-${index}`,
    model: 'a'.repeat(2000),
    createdAt: index,
  }));
  const history = boundedChatHistory(turns);
  expect(history.length % 2).toBe(0);
  expect(history.length).toBeLessThanOrEqual(AI_HISTORY_TURNS * 2);
  expect(
    history.reduce((sum, content) => sum + content.parts[0].text.length, 0),
  ).toBeLessThanOrEqual(AI_HISTORY_CHARS);
  expect(history.at(-2)?.parts[0].text).toBe('user-19');
});
test.each([
  ['429 RESOURCE_EXHAUSTED', 'hạn mức'],
  ['App Check failed', 'App Check'],
  ['Network request failed', 'mạng'],
  ['404 not-found', 'Model'],
  ['ai/empty', 'đầy đủ'],
  ['SAFETY blocked', 'đổi cách hỏi'],
  ['timeout', 'quá lâu'],
])('translates %s without exposing raw details', (message, expected) => {
  expect(getAIErrorMessage(new Error(message))).toContain(expected);
});
