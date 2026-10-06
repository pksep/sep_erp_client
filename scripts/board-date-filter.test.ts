import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import {
  matchesTaskDateRange,
  normalizeTaskDateRange,
  restoreTaskDateRange
} from '../src/views/TaskBoard/utils/task-date-filter';

describe('board date range', () => {
  it('uses one standard range calendar without visible date titles', (): void => {
    const source = readFileSync(
      new URL('../src/views/TaskBoard/TaskBoardFilters.vue', import.meta.url),
      'utf8'
    );
    const dateBranch =
      source.match(
        /v-else-if="activeFilter === 'date'"([\s\S]+?)<\/div>/
      )?.[1] ?? '';
    const page = readFileSync(
      new URL('../src/views/TaskBoard/ProjectPage.vue', import.meta.url),
      'utf8'
    );
    const dateQuery = page.slice(
      page.indexOf('const taskDateFilters'),
      page.indexOf('const getTaskQueryFilters')
    );

    expect(dateBranch.match(/<YCalendar\b/g)).toHaveLength(1);
    expect(dateBranch).toContain('is-range');
    expect(dateBranch).toContain(':range="dateRangeModel"');
    expect(source).not.toContain('task-board-filters__date-title');
    expect(source).not.toContain('startDateRangeModel');
    expect(source).not.toContain('dueDateRangeModel');
    expect(source).toContain("{ key: 'date', label: 'Даты' }");
    expect(dateQuery).toContain('startDateFrom:');
    expect(dateQuery).toContain('dueDateTo:');
    expect(dateQuery).not.toContain('startDateTo:');
    expect(dateQuery).not.toContain('dueDateFrom:');
  });

  it('restores the new period without reviving old hidden filters', (): void => {
    const range = {
      start: new Date('2026-09-01'),
      end: new Date('2026-09-07')
    };

    expect(
      restoreTaskDateRange(
        JSON.parse(JSON.stringify(range)),
        { start: '2020-01-01' },
        { end: '2030-01-01' }
      )
    ).toEqual(range);
    expect(
      restoreTaskDateRange(
        { start: null, end: null },
        { start: '2020-01-01' },
        { end: '2030-01-01' }
      )
    ).toEqual({ start: null, end: null });
  });

  it('migrates the selected work start and execution bounds into one period', (): void => {
    expect(
      restoreTaskDateRange(
        undefined,
        { start: '2026-09-01', end: '2026-09-02' },
        { start: '2026-09-06', end: '2026-09-07' }
      )
    ).toEqual({ start: new Date('2026-09-01'), end: new Date('2026-09-07') });
  });

  it('preserves an open period when only one old filter was selected', (): void => {
    expect(restoreTaskDateRange(undefined, { start: '2026-09-01' })).toEqual({
      start: new Date('2026-09-01'),
      end: null
    });
    expect(
      restoreTaskDateRange(undefined, undefined, { end: '2026-09-07' })
    ).toEqual({ start: null, end: new Date('2026-09-07') });
    expect(restoreTaskDateRange(undefined, { end: '2026-09-07' })).toEqual({
      start: null,
      end: new Date('2026-09-07')
    });
  });

  it('normalizes reversed legacy bounds to a selectable period', (): void => {
    expect(
      restoreTaskDateRange(
        undefined,
        { start: '2026-09-07' },
        { end: '2026-08-29' }
      )
    ).toEqual({ start: new Date('2026-08-29'), end: new Date('2026-09-07') });
  });

  it('keeps selected calendar controls within the 40px filter header', (): void => {
    const source = readFileSync(
      new URL('../src/views/TaskBoard/TaskBoardFilters.vue', import.meta.url),
      'utf8'
    );
    const headerStyle = source.match(
      /\.task-board-filters__date-filter :deep\(\.date-picker-yui-kit__header\)\s*\{([^}]+)\}/
    )?.[1];
    const triggerStyle = source.match(
      /\.task-board-filters__date-filter :deep\(\.date-picker-yui-kit__header-btn\)\s*\{([^}]+)\}/
    )?.[1];
    const clearStyle = source.match(
      /\.task-board-filters__date-filter :deep\(\.date-picker-close-yui-kit\)\s*\{([^}]+)\}/
    )?.[1];

    expect(source).toContain('<YCalendar');
    expect(headerStyle).toContain('height: 40px');
    expect(triggerStyle).toContain('height: 30px');
    expect(triggerStyle).toContain('white-space: nowrap');
    expect(clearStyle).toContain('height: 24px');
    expect(clearStyle).toContain('padding: 0');
  });

  it('restores the calendar dates after saving a filter as JSON', (): void => {
    const range = {
      start: new Date('2026-09-01T21:00:00Z'),
      end: new Date('2026-09-07T21:00:00Z')
    };

    expect(normalizeTaskDateRange(JSON.parse(JSON.stringify(range)))).toEqual(
      range
    );
    expect(normalizeTaskDateRange(range).start).not.toBe(range.start);
  });

  it('does not pass invalid saved values to the calendar', (): void => {
    for (const value of [
      undefined,
      null,
      [],
      '2026-09-01',
      { start: 'invalid', end: 123 }
    ]) {
      expect(normalizeTaskDateRange(value)).toEqual({ start: null, end: null });
    }
  });

  it('preserves a range with only one selected boundary', (): void => {
    expect(normalizeTaskDateRange({ start: '2026-09-01T00:00:00Z' })).toEqual({
      start: new Date('2026-09-01T00:00:00Z'),
      end: null
    });
  });

  it('includes both boundaries and the last millisecond of the selected day', (): void => {
    const from = '2026-09-30T21:00:00.000Z';
    const to = '2026-10-01T20:59:59.999Z';

    expect(matchesTaskDateRange(new Date(from), from, to)).toBe(true);
    expect(matchesTaskDateRange(new Date(to), from, to)).toBe(true);
    expect(
      matchesTaskDateRange(new Date('2026-09-30T20:59:59.999Z'), from, to)
    ).toBe(false);
    expect(
      matchesTaskDateRange(new Date('2026-10-01T21:00:00.000Z'), from, to)
    ).toBe(false);
  });

  it('supports independent from and to conditions', (): void => {
    const date = new Date('2026-10-01T12:00:00Z');

    expect(matchesTaskDateRange(date, '2026-10-01T00:00:00Z')).toBe(true);
    expect(matchesTaskDateRange(date, undefined, '2026-10-02T00:00:00Z')).toBe(
      true
    );
  });

  it('keeps undated tasks without a filter and excludes them with a period', (): void => {
    expect(matchesTaskDateRange(null)).toBe(true);
    expect(matchesTaskDateRange(null, '2026-10-01T00:00:00Z')).toBe(false);
    expect(
      matchesTaskDateRange(
        new Date('invalid'),
        undefined,
        '2026-10-01T00:00:00Z'
      )
    ).toBe(false);
  });
});
