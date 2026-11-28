import {
  alertPlanFor,
  createGate,
  SOUND_GAP_MS,
  VIBRATION_GAP_MS,
} from '../src/feedback/alertPlan';

describe('alertPlanFor', () => {
  it('mỗi loại thông báo có âm thanh cùng tên và kiểu rung riêng', () => {
    for (const type of [
      'success',
      'info',
      'warning',
      'error',
      'like',
    ] as const) {
      expect(alertPlanFor(type).sound).toBe(type);
    }
    expect(alertPlanFor('success').vibration).toBe(40);
    expect(Array.isArray(alertPlanFor('error').vibration)).toBe(true);
    expect(Array.isArray(alertPlanFor('warning').vibration)).toBe(true);
  });

  it('lỗi rung dài hơn thành công', () => {
    const total = (v: number | number[]) =>
      Array.isArray(v) ? v.reduce((a, b) => a + b, 0) : v;
    expect(total(alertPlanFor('error').vibration)).toBeGreaterThan(
      total(alertPlanFor('success').vibration),
    );
  });
});

describe('createGate', () => {
  it('lần đầu cho qua, chặn trong khoảng cách tối thiểu, rồi cho qua lại', () => {
    let time = 10000;
    const pass = createGate(1500, () => time);
    expect(pass()).toBe(true);
    time += 1000;
    expect(pass()).toBe(false);
    time += 600;
    expect(pass()).toBe(true);
  });

  it('âm thanh cách nhau lâu hơn rung', () => {
    expect(SOUND_GAP_MS).toBeGreaterThan(VIBRATION_GAP_MS);
  });
});
