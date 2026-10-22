import { describe, expect, it } from 'bun:test';
import { findWidgetPosition, sameWidgetLayout } from '../src/layout';

describe('Shared SmartPress widget layout', () => {
  it('fills the first available gap before adding a new row', (): void => {
    expect(
      findWidgetPosition([{ i: 'one', x: 0, y: 0, w: 6, h: 5 }], 6, 5)
    ).toEqual({ x: 6, y: 0 });
    expect(
      findWidgetPosition([{ i: 'one', x: 0, y: 0, w: 12, h: 5 }], 6, 5)
    ).toEqual({ x: 0, y: 5 });
  });

  it('respects resized widgets when positioning another chart', (): void => {
    expect(
      findWidgetPosition(
        [
          { i: 'one', x: 0, y: 0, w: 8, h: 2 },
          { i: 'two', x: 8, y: 0, w: 4, h: 6 }
        ],
        6,
        4
      )
    ).toEqual({ x: 0, y: 2 });
  });

  it.each([
    [0, 5],
    [13, 5],
    [6, 0],
    [Number.NaN, 5]
  ])(
    'rejects impossible chart size %s × %s instead of looping forever',
    (width: number, height: number): void => {
      expect(() => findWidgetPosition([], width, height)).toThrow();
    }
  );

  it('ignores telemetry value changes while keeping an active layout stable', (): void => {
    const before = [{ i: 'sensor', x: 0, y: 0, w: 6, h: 5, value: 10 }];
    const after = [{ ...before[0], value: 20 }];
    expect(sameWidgetLayout(before, after)).toBe(true);
    expect(sameWidgetLayout(before, [{ ...after[0], x: 1 }])).toBe(false);
    expect(sameWidgetLayout(before, [])).toBe(false);
  });
});
