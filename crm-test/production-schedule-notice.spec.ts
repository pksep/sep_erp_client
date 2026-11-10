import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import ProductionScheduleNotice from '@/components/ProductionTask/ProductionScheduleNotice.vue';

vi.mock('@pksep/yui', () => ({
  ButtonTypeEnum: { secondary: 'secondary' },
  Button: { template: '<button><slot /></button>' }
}));

const warning = {
  positionId: 1,
  assignmentId: null,
  latenessMinutes: 90,
  message: 'Предыдущие операции завершаются позже срока.',
  candidateResource: null,
  candidateName: null,
  suggestedQuantity: null,
  savedMinutes: 0
};

describe('inline production schedule notice', () => {
  it('shows lateness and the reason without a split action when no benefit was verified', () => {
    const wrapper = mount(ProductionScheduleNotice, { props: { warning } });
    expect(wrapper.text()).toContain('1 ч 30 мин');
    expect(wrapper.text()).toContain(warning.message);
    expect(wrapper.find('button').exists()).toBe(false);
  });

  it('opens the existing split flow only when permitted', async () => {
    const wrapper = mount(ProductionScheduleNotice, {
      props: {
        canSplit: true,
        warning: {
          ...warning,
          candidateResource: 'equipment:2',
          candidateName: 'Станок 2',
          suggestedQuantity: 20,
          savedMinutes: 30
        }
      }
    });
    expect(wrapper.text()).toContain('20 шт.');
    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('split')).toHaveLength(1);
    await wrapper.setProps({ canSplit: false });
    expect(wrapper.find('button').exists()).toBe(false);
  });

  it('does not open the entity card when clicking the warning', async () => {
    const onClick = vi.fn();
    const wrapper = mount({
      components: { ProductionScheduleNotice },
      data: () => ({ warning }),
      methods: { onClick },
      template:
        '<div @click="onClick"><ProductionScheduleNotice :warning="warning" /></div>'
    });
    await wrapper.get('[role="status"]').trigger('click');
    expect(onClick).not.toHaveBeenCalled();
  });
});
