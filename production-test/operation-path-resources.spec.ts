import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { WorkStartCalcType } from '@pksep/zod-shared';
import OperationPathResource from '@/components/ProductionTask/OperationPathResource.vue';
import type { IOperationPathStartTimeOperation } from '@/components/ProductionTask/interface/operation-path-start-time';

vi.mock('@/components/Production/ModalOneProductionTaskNew.vue', () => ({
  __esModule: true,
  default: {
    name: 'ModalOneProductionTaskNew',
    props: {
      id: Number,
      initialSplitEntityId: Number,
      initialSplitOperationPositionId: Number,
      allowTaskSplitFromOperation: Boolean,
      operationSplitOnly: Boolean
    },
    emits: ['unmount-close', 'unmount-updated'],
    template: '<div />'
  }
}));

enableAutoUnmount(afterEach);

/** Создаёт сохранённую позицию без привязки к настоящим данным ERP. */
const operation = (): IOperationPathStartTimeOperation => ({
  id: 10,
  idx: 1,
  name: 26,
  full_name: 'Проверочная операция',
  ban: false,
  preTime: 0,
  helperTime: 0,
  mainTime: 10,
  generalCountTime: '',
  description: '',
  instrumentList: '',
  instrumentID: null,
  instrumentMerList: '',
  instrumentMerID: null,
  instrumentOsnList: '',
  instrumentOsnID: null,
  eqList: '',
  eqID: null,
  tOperationId: 26,
  tech_process_id: 3,
  workStartCalcType: WorkStartCalcType.automatic,
  operationPositionId: 71,
  userLogin: 'Исполнитель',
  equipmentName: 'Станок'
});

describe('Ресурсы основного производственного пути', () => {
  it('передаёт точные ПЗ, сущность и операцию в штатную форму и закрывает старый контекст', async (): Promise<void> => {
    const wrapper = mount(OperationPathResource, {
      props: { operation: operation(), entityId: 2, productionTaskId: 91 },
      global: { stubs: { teleport: true } }
    });
    expect(wrapper.get('.operation-path-resource__name').text()).toBe(
      'Исполнитель'
    );
    expect(
      wrapper.get('button[aria-label="Изменить исполнителя"]').exists()
    ).toBe(true);
    await wrapper
      .get('button[aria-label="Назначить ресурсы или разделить операцию"]')
      .trigger('click');
    await flushPromises();
    const editor = wrapper.getComponent({ name: 'ModalOneProductionTaskNew' });
    expect(editor.props()).toMatchObject({
      id: 91,
      initialSplitEntityId: 2,
      initialSplitOperationPositionId: 71,
      allowTaskSplitFromOperation: true,
      operationSplitOnly: true
    });
    editor.vm.$emit('unmount-updated');
    expect(wrapper.emitted('unmount-refresh')).toEqual([[]]);
    await wrapper.setProps({ productionTaskId: 92 });
    expect(
      wrapper.findComponent({ name: 'ModalOneProductionTaskNew' }).exists()
    ).toBe(false);
  });

  it('сохраняет общий просмотр склада без неадресного редактирования', async (): Promise<void> => {
    const wrapper = mount(OperationPathResource, {
      props: { operation: operation(), entityId: 2 },
      global: { stubs: { teleport: true } }
    });
    expect(wrapper.text()).toContain('Исполнитель');
    const edit = wrapper.get(
      'button[aria-label="Для назначения ресурсов выберите ПЗ"]'
    );
    expect(edit.attributes('disabled')).toBeDefined();
    await edit.trigger('click');
    await flushPromises();
    expect(
      wrapper.findComponent({ name: 'ModalOneProductionTaskNew' }).exists()
    ).toBe(false);
  });
});
