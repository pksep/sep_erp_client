import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { StockOrderType } from '@pksep/zod-shared';
import WorkloadWorkdayEditor from '@/components/ProductionTask/Workload/WorkloadWorkdayEditor.vue';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));

// Подменяем только HTTP-транспорт: API-адаптер и схема установленного npm-пакета настоящие.
vi.mock('@/utils/api/server-api', () => ({ default: { post } }));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ canRequirement: (): boolean => true })
}));

describe('Сохранение нормы через реальный API-адаптер', () => {
  let wrapper: ReturnType<typeof mount>;

  beforeEach(() => {
    post.mockReset();
    post.mockImplementation(async (_url, data) => data);
  });

  afterEach(() => {
    wrapper?.unmount();
    document.body.innerHTML = '';
  });

  it.each([
    [StockOrderType.ass, 0, 0, 0],
    [StockOrderType.ass, 7, 40, 460],
    [StockOrderType.ass, 16, 3, 960],
    [StockOrderType.metall, 16, 59, 960],
    [StockOrderType.metall, 0, 0, 0]
  ])(
    'отправляет %s, %i ч %i мин и обрабатывает ответ',
    async (entityType, hours, minutes, expectedMinutes) => {
      wrapper = mount(WorkloadWorkdayEditor, {
        attachTo: document.body,
        props: {
          entityType,
          resourceId: 7,
          workDate: '2026-11-02',
          workdayMinutes: 480
        }
      });
      await wrapper.get('.workload-workday-editor__trigger').trigger('click');
      await flushPromises();
      const form = document.querySelector<HTMLFormElement>(
        '.workload-workday-editor__form'
      );

      // Меняем фактические поля формы, не вызывая методы компонента напрямую.
      for (const [name, value] of [
        ['hours', hours],
        ['minutes', minutes]
      ]) {
        const input = form.querySelector<HTMLInputElement>(
          `input[data-testid="Workday-${name === 'hours' ? 'Hours' : 'Minutes'}-Input"]`
        );
        input.value = String(value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }

      form.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true })
      );
      await flushPromises();
      expect(post).toHaveBeenCalledTimes(1);
      expect(post).toHaveBeenCalledWith(
        '/production-task/resource-workday',
        {
          entityType,
          resourceId: 7,
          workDate: '2026-11-02',
          minutes: expectedMinutes
        },
        { parsed: true }
      );
      expect(wrapper.emitted('saved')).toHaveLength(1);
      expect(
        wrapper
          .get('.workload-workday-editor__trigger')
          .attributes('aria-expanded')
      ).toBe('false');
    }
  );
});
