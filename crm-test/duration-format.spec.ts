import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, withDirectives } from 'vue';
import {
  formatDurationLabel,
  getDurationFromMinutes,
  getTimeFromHour,
  getTimeFromMinute,
  getTimeHoursFromMinutes,
  getTimeHoursAndMinutes,
  isHourUnit
} from '@/utils/time';
import { getTimeMinutes } from '@/utils/date/default-date';
import numberColored from '@/utils/directives/v-number-colored';
import CharacteristicTable from '@/components/Editor/CharacteristicTable.vue';

describe('Единый формат длительности', (): void => {
  it.each([
    [0, '00:00'],
    [1.8, '00:02'],
    [59.5, '01:00'],
    [-1, '-00:01'],
    [-61, '-01:01'],
    [-0.1, '00:00'],
    [412.03 * 60, '412:02']
  ] as const)(
    'форматирует %s минут как %s во всех точках входа',
    (minutes, text): void => {
      // Прежние имена форматтеров не оставляют экраны с десятичными часами.
      for (const format of [
        getDurationFromMinutes,
        getTimeFromMinute,
        getTimeHoursAndMinutes,
        getTimeMinutes,
        getTimeHoursFromMinutes
      ]) {
        expect(format(minutes)).toBe(text);
      }

      expect(getTimeFromHour(minutes / 60)).toBe(text);
      expect(getTimeFromMinute(minutes, true)).toBe(text);
    }
  );

  it.each(['ч', 'ч.', 'час', 'н/ч'])(
    'распознаёт часовые параметры %s',
    (unit): void => {
      // Режим ввода меняется по единице измерения, числовая модель сохраняется.
      expect(isHourUnit(unit)).toBe(true);
      expect(isHourUnit('кг')).toBe(false);
    }
  );

  it('обновляет подписи из справочника колонок, сохраняя остальные величины', (): void => {
    expect(formatDurationLabel('Время на изготовление ч/мин')).toBe(
      'Время на изготовление чч:мм'
    );
    expect(formatDurationLabel('Просрочка изготовления, ч')).toBe(
      'Просрочка изготовления, чч:мм'
    );
    expect(formatDurationLabel('Масса, кг')).toBe('Масса, кг');
  });

  it('сохраняет цвет знаковой просрочки после обновления текста', async (): Promise<void> => {
    const component = defineComponent({
      props: { minutes: { type: Number, required: true } },
      /** Отрисовывает настоящий текст просрочки вместе с существующей директивой. */
      setup(props) {
        // Директива использует тот же формат, который виден пользователю.
        return (): ReturnType<typeof h> =>
          withDirectives(h('span', getTimeHoursFromMinutes(props.minutes)), [
            [numberColored, undefined, undefined, { isPositive: true }]
          ]);
      }
    });
    const wrapper = mount(component, { props: { minutes: -1 } });

    expect(wrapper.text()).toBe('-00:01');
    expect(wrapper.classes()).toContain('color_red');
    await wrapper.setProps({ minutes: 0 });
    expect(wrapper.classes()).not.toContain('color_red');
    expect(wrapper.classes()).toContain('color_green');
    await wrapper.setProps({ minutes: -61 });
    expect(wrapper.text()).toBe('-01:01');
    expect(wrapper.classes()).toContain('color_red');
    wrapper.unmount();
  });

  it('показывает часовой параметр как чч:мм и сохраняет число часов', async (): Promise<void> => {
    const parameters = [
      {
        name: 'Норма',
        ez: 'ч',
        znach: 1.5,
        disabled: true,
        editableZnach: true
      }
    ];
    const wrapper = mount(CharacteristicTable, {
      props: {
        title: 'Параметры',
        noAddedBtn: true,
        noDeletedBtn: true,
        modelValue: parameters
      }
    });
    const input = wrapper.get<HTMLInputElement>('input');

    // Введённые минуты преобразуются в прежнюю числовую модель часов.
    expect(input.element.value).toBe('01:30');
    await input.trigger('focus');
    await input.setValue('00:45');
    expect(parameters[0]).toMatchObject({ ez: 'ч', znach: 0.75 });
    wrapper.unmount();
  });
});
