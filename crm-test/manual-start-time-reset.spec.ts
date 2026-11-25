import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { StockOrderType } from '@pksep/zod-shared';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';
import { parseResourceQueueSnapshot } from '@/api/extensions/parse-resource-queue-snapshot';

enableAutoUnmount(afterEach);

describe('Individual start time reset', (): void => {
  it.each([
    { sourceChanges: false, pending: false, disabled: true },
    { sourceChanges: true, pending: false, disabled: false },
    { sourceChanges: true, pending: true, disabled: true },
    { sourceChanges: undefined, pending: false, disabled: true }
  ])(
    'uses selected work settings ($sourceChanges), pending=$pending',
    async ({ sourceChanges, pending, disabled }): Promise<void> => {
      const queueSnapshot = parseResourceQueueSnapshot({
        entityType: StockOrderType.ass,
        resourceId: 12,
        revision: 1,
        pending,
        hasResettableChanges: true,
        sourceHasResettableChanges: sourceChanges,
        queueStart: '2026-11-24T08:00:00Z',
        sourceAfter: null,
        items: []
      });
      const wrapper = mount(ManualStartTimeModal, {
        props: { open: true, queueEnabled: true, queueSnapshot },
        global: {
          stubs: {
            YModal: { template: '<div><slot /></div>' },
            YBaseFilter: true
          }
        }
      });
      const reset = wrapper.get<HTMLButtonElement>(
        '.manual-start-time-modal__reset'
      );

      expect(reset.element.disabled).toBe(disabled);
      await reset.trigger('click');
      expect(wrapper.emitted('queue-reset')?.length ?? 0).toBe(
        disabled ? 0 : 1
      );

      // Во время отправки повторный сброс недоступен даже при наличии настроек.
      await wrapper.setProps({ submitting: true });
      expect(reset.element.disabled).toBe(true);
    }
  );

  it.each([false, true])(
    'preserves direct manual date reset for isManualStartTime=%s',
    async (isManualStartTime): Promise<void> => {
      const wrapper = mount(ManualStartTimeModal, {
        props: { open: true, isManualStartTime },
        global: {
          stubs: {
            YModal: { template: '<div><slot /></div>' },
            YTimePicker: true
          }
        }
      });
      const reset = wrapper.get<HTMLButtonElement>(
        '.manual-start-time-modal__reset'
      );

      expect(reset.element.disabled).toBe(!isManualStartTime);
      await reset.trigger('click');
      expect(wrapper.emitted('unmount-submit')).toEqual(
        isManualStartTime ? [[null]] : undefined
      );
    }
  );
});
