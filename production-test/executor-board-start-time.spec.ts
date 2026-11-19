import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { tablesEnumConfig } from '@pksep/zod-shared';
import { Tooltip } from '@pksep/yui';
import ExecutorBoardTaskRows from '@/views/Production/ProductionTask/ExecutorBoardTaskRows.vue';
import ManualStartTimeCalendarIcon from '@/components/ProductionTask/ManualStartTimeCalendarIcon.vue';
import { usePermissionsStore } from '@/stores/permissions';

enableAutoUnmount(afterEach);

describe('Календарь начала задачи в строке ПЗ', () => {
  it.each(
    [true, false].flatMap(hasStart =>
      [true, false].map(allowed => ({ hasStart, allowed }))
    )
  )(
    'показывает календарь и сохраняет права: дата=$hasStart, изменение=$allowed',
    async ({ hasStart, allowed }): Promise<void> => {
      const permissions = usePermissionsStore();
      permissions._available = true;
      permissions._permissionKeys = allowed ? ['general.projects:update'] : [];
      const row = {
        id: 558,
        projectId: 12,
        timeNormMinutes: 45,
        canReadTask: true,
        startTimeValue: hasStart ? '2026-11-20T06:00:00Z' : null,
        cells: {
          [tablesEnumConfig.startTime]: hasStart ? '20.11.2026\n09:00' : '-'
        }
      };
      const wrapper = mount(ExecutorBoardTaskRows, {
        props: {
          columns: [tablesEnumConfig.startTime],
          rows: [row],
          selectedColumns: new Set<tablesEnumConfig>(),
          offset: 0,
          executorId: 47,
          executorName: 'Тест'
        },
        global: {
          plugins: [
            createRouter({ history: createMemoryHistory(), routes: [] })
          ],
          stubs: { YTableTd: { template: '<td><slot/></td>' } }
        }
      });
      const button = wrapper.get(
        '[data-testid="ExecutorBoardTaskRows-Task558-EditStartTime"]'
      );
      expect(wrapper.get('td[data-excel-column]').classes()).toContain(
        'executor-board-task__start-time-cell'
      );
      expect(button.findComponent(ManualStartTimeCalendarIcon).exists()).toBe(
        true
      );
      expect(button.attributes('aria-disabled') === 'true').toBe(!allowed);
      await button.trigger('click');
      expect(wrapper.emitted('editStartTime')).toEqual(
        allowed ? [[row]] : undefined
      );
    }
  );

  it('показывает календарь недоступной карточки с пояснением и не разрешает запись', async (): Promise<void> => {
    const permissions = usePermissionsStore();
    permissions._available = true;
    permissions._permissionKeys = ['general.projects:update'];
    const wrapper = mount(ExecutorBoardTaskRows, {
      props: {
        columns: [tablesEnumConfig.startTime],
        rows: [{ id: 559, timeNormMinutes: 0, canReadTask: false, cells: {} }],
        selectedColumns: new Set<tablesEnumConfig>(),
        offset: 0,
        executorId: 47,
        executorName: 'Тест'
      },
      global: {
        plugins: [createRouter({ history: createMemoryHistory(), routes: [] })],
        stubs: { YTableTd: { template: '<td><slot/></td>' } }
      }
    });
    const button = wrapper.get(
      '[aria-label="Изменить дату начала работ задачи"]'
    );
    expect(button.findComponent(ManualStartTimeCalendarIcon).exists()).toBe(
      true
    );
    expect(button.attributes('disabled')).toBeDefined();
    const tooltip = wrapper.getComponent(Tooltip);
    expect(tooltip.props('hint')).toContain('нужен доступ к проекту задачи');
    await button.trigger('click');
    expect(wrapper.emitted('editStartTime')).toBeUndefined();
  });
});
