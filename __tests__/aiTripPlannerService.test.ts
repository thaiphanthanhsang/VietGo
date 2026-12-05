import { generateAITrip } from '../src/services/ai/tripPlannerService';
import { createAIModel } from '../src/services/ai/aiClient';
import { attractionsNear } from '../src/services/attractions/attractionsNear';
import { getProvinceById } from '../src/data/provinces';
import { Schema } from '@react-native-firebase/ai';

jest.mock('../src/services/ai/aiClient', () => ({ createAIModel: jest.fn() }));
jest.mock('../src/services/attractions/attractionsNear', () => ({
  attractionsNear: jest.fn(),
}));
jest.mock('../src/services/nearby/placesPool', () => ({
  placesPoolAround: async () => [],
}));
jest.mock('../src/services/performance', () => ({
  measure: (_: string, task: (set: () => void) => Promise<unknown>) =>
    task(() => {}),
}));
jest.mock('@react-native-firebase/ai', () => ({
  Schema: {
    object: (value: unknown) => value,
    array: (value: unknown) => value,
    string: (value: unknown) => value,
    integer: (value: unknown) => value,
    enumString: jest.fn((value: unknown) => value),
  },
}));

test.each([1, 5])(
  'supports %i candidates and restores real source IDs',
  async count => {
    const info = jest.spyOn(console, 'info').mockImplementation(() => {});
    try {
      const province = getProvinceById('hanoi')!;
      const id = `osm:${'a'.repeat(450)}`;
      const places = Array.from({ length: count }, (_, index) => ({
        id: index === 0 ? id : `${id}${index}`,
        name: `Test source ${index}`,
        kind: 'attraction',
        lat: province.lat,
        lng: province.lng,
        photo: { uri: '', illustrative: true },
        popularity: 0,
        sourceLabel: 'Test source',
      }));
      jest.mocked(attractionsNear).mockReturnValue({
        quick: Promise.resolve(places),
        full: Promise.resolve(places),
        source: Promise.resolve('firestore'),
      });
      const generateContent = jest.fn().mockResolvedValue({
        response: {
          candidates: [{ finishReason: 'STOP' }],
          text: () =>
            JSON.stringify({
              status: 'ready',
              title: 'Trip',
              extraCost: 0,
              days: [
                {
                  dayNumber: 1,
                  theme: 'Day',
                  stops: ['08:00', '09:30', '11:00', '13:00', '14:30']
                    .slice(0, count)
                    .map((time, index) => ({
                      placeId: `p${index + 1}`,
                      time,
                      durationMin: 60,
                      cost: 100,
                    })),
                },
              ],
            }),
        },
      });
      jest
        .mocked(createAIModel)
        .mockResolvedValue({ generateContent } as never);
      const draft = await generateAITrip(
        {
          provinceId: 'hanoi',
          startDate: '2099-01-01',
          dayCount: 1,
          people: 2,
          budgetPerPerson: 1000,
          purposes: [],
        },
        new AbortController().signal,
      );
      expect(Schema.enumString).toHaveBeenCalledWith(
        expect.objectContaining({
          enum: Array.from({ length: count }, (_, i) => `p${i + 1}`),
        }),
      );
      const config = jest.mocked(createAIModel).mock.calls.at(-1)![1];
      const schema = config.responseSchema as unknown as {
        properties: {
          days: {
            items: {
              properties: { stops: { minItems: number; maxItems: number } };
            };
          };
        };
      };
      expect(schema.properties.days.items.properties.stops).toMatchObject({
        minItems: 1,
        maxItems: 10,
      });
      expect(jest.mocked(createAIModel).mock.calls.at(-1)![0]).toContain(
        'Không đặt chỉ tiêu cố định 5 điểm/ngày',
      );
      const sent = JSON.parse(generateContent.mock.calls[0][0]);
      expect(sent.places[0].placeId).toBe('p1');
      expect(generateContent.mock.calls[0][0]).not.toContain(id);
      expect(draft.days[0].stops[0].id).toBe(id);
      expect(draft.days[0].stops[0].lat).toBe(province.lat);
    } finally {
      info.mockRestore();
    }
  },
);

test('does not call Gemini when real experience sources are insufficient', async () => {
  const info = jest.spyOn(console, 'info').mockImplementation(() => {});
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.mocked(createAIModel).mockClear();
  jest.mocked(attractionsNear).mockReturnValue({
    quick: Promise.resolve([]),
    full: Promise.resolve([]),
    source: Promise.resolve('network'),
  });
  try {
    await expect(
      generateAITrip(
        {
          provinceId: 'hanoi',
          startDate: '2099-01-01',
          dayCount: 7,
          people: 2,
          budgetPerPerson: 1000000,
          purposes: [],
        },
        new AbortController().signal,
      ),
    ).rejects.toMatchObject({
      cause: expect.objectContaining({ message: 'ai/not-enough-experiences' }),
    });
    expect(createAIModel).not.toHaveBeenCalled();
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});
