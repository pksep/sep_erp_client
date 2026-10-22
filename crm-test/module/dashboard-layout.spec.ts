import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  loadDashboardLayout,
  saveDashboardLayout
} from '@/views/CRM/dashboard/layout-storage';

beforeEach((): void => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Personal CRM widget layout', () => {
  it('keeps widget positions separate between ERP users', (): void => {
    const layout = [{ i: 'funnel', x: 0, y: 0, w: 6, h: 5 }];
    saveDashboardLayout(localStorage, 17, layout);
    expect(loadDashboardLayout(localStorage, 17)).toEqual(layout);
    expect(loadDashboardLayout(localStorage, 19)).toEqual([]);
  });

  it('ignores unknown, duplicate and out-of-grid widgets in a stored layout', (): void => {
    const valid = { i: 'funnel', x: 0, y: 0, w: 6, h: 5 };
    saveDashboardLayout(localStorage, 17, [
      valid,
      valid,
      { ...valid, i: 'unknown' },
      { ...valid, i: 'revenue', x: 11 }
    ]);
    expect(loadDashboardLayout(localStorage, 17)).toEqual([valid]);
  });

  it('opens safely when persisted preferences are malformed or unavailable', (): void => {
    localStorage.setItem('crm:dashboard:layout:v1:17', '{invalid');
    expect(loadDashboardLayout(localStorage, 17)).toEqual([]);
    vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new Error('Blocked storage');
    });
    expect(loadDashboardLayout(localStorage, 17)).toEqual([]);
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('Quota exceeded');
    });
    expect(() => saveDashboardLayout(localStorage, 17, [])).not.toThrow();
  });
});
