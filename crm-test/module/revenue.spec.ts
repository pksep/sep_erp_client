import { describe, expect, it } from 'vitest';
import { dashboardChart } from '@/views/CRM/dashboard/charts';
import type { CrmDashboard } from '@pksep/crm-contracts';

describe('Exact displayed sales revenue', () => {
  it('keeps the exact decimal amount in the tooltip beyond JavaScript integer precision', (): void => {
    const data: CrmDashboard = {
      stages: [],
      revenue: '9007199254740993.25',
      days: [
        {
          day: '2026-10-06',
          created: 1,
          won: 1,
          revenue: '9007199254740993.25'
        }
      ]
    };
    const option = dashboardChart('revenue', data, '#000');
    const tooltip = Array.isArray(option.tooltip)
      ? option.tooltip[0]
      : option.tooltip;
    const formatter = tooltip?.formatter;
    if (typeof formatter !== 'function')
      throw new Error('Revenue formatter is missing');
    const result = formatter(
      {
        componentType: 'series',
        componentSubType: 'bar',
        componentIndex: 0,
        seriesType: 'bar',
        seriesIndex: 0,
        seriesId: 'sales',
        seriesName: 'Доход',
        name: '2026-10-06',
        dataIndex: 0,
        data: Number(data.revenue),
        value: Number(data.revenue),
        $vars: ['seriesName', 'name', 'value']
      },
      'test',
      (): void => {}
    );
    expect(result).toContain('9 007 199 254 740 993,25');
  });
});
