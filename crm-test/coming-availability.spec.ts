import { describe, expect, it, vi } from 'vitest';
import useAssemble from '@/api/assemble';
import useMetalworking from '@/api/metalloworking';
import useComingAssembleTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-assemble-table';
import useComingMetalloworkingTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-metalloworking-table';

vi.mock('@/api/assemble', () => {
  const fetchAssembleComing = vi.fn();

  return { default: () => ({ fetchAssembleComing }) };
});

vi.mock('@/api/metalloworking', () => {
  const fetchComingPagination = vi.fn();

  return { default: () => ({ fetchComingPagination }) };
});

describe.each(['assembly', 'metal'] as const)(
  'общая доступность прихода на клиенте: %s',
  type => {
    it('передаёт признак через хранилище даже при пустой странице и сбрасывает его', async (): Promise<void> => {
      const fetch =
        type === 'assembly'
          ? vi.mocked(useAssemble().fetchAssembleComing)
          : vi.mocked(useMetalworking().fetchComingPagination);
      const table =
        type === 'assembly'
          ? useComingAssembleTable({ isCanWach: () => true })
          : useComingMetalloworkingTable({ isCanWatch: () => true });
      const load =
        'fetchAssembleComing' in table
          ? table.fetchAssembleComing
          : table.fetchMetaloworkingComing;

      fetch.mockResolvedValue({
        rows: [],
        count: 101,
        hasAvailableComing: true
      });
      expect(table.state.hasAvailableComing).toBe(false);

      await load();
      expect(table.state.hasAvailableComing).toBe(true);

      fetch.mockResolvedValue({
        rows: [],
        count: 0,
        hasAvailableComing: false
      });
      await load();
      expect(table.state.hasAvailableComing).toBe(false);

      fetch.mockResolvedValue({
        rows: [],
        count: 101,
        hasAvailableComing: true
      });
      await load();
      table.clearPagination();
      expect(table.state.hasAvailableComing).toBe(false);
    });
  }
);
