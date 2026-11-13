import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import DashboardChart from '../packages/erp-widgets/src/DashboardChart.vue';

const NativeChart = defineComponent({
  name: 'NativeChart',
  props: ['option'],
  emits: ['click'],
  setup: (): (() => ReturnType<typeof h>) => () => h('div')
});

describe('Shared dashboard chart events', () => {
  it('forwards the original series event without replacing it with a DOM click', (): void => {
    const option = { series: [{ type: 'bar' as const, data: [1] }] };
    const wrapper = mount(DashboardChart, {
      props: { option },
      global: { stubs: { VChart: NativeChart, Echarts: NativeChart } }
    });
    const point = {
      componentType: 'series',
      data: {
        value: 60,
        timeSelection: { source: 'work', employeeKey: 'erp:7' }
      }
    };
    wrapper.getComponent(NativeChart).vm.$emit('click', point);
    expect(wrapper.emitted('click')).toEqual([[point]]);
    expect(wrapper.getComponent(NativeChart).props('option')).toEqual(option);
    wrapper.unmount();
  });
});
