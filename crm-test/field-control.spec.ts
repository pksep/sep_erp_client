import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import type { CrmField } from '@pksep/crm-contracts';
import CrmFieldControl from '@/views/CRM/components/CrmFieldControl.vue';
import { recordFormDefinition } from '@/views/CRM/form/record-data';

enableAutoUnmount(afterEach);

/** Использует описание поля из той же формы, которую открывает пользователь. */
function field(name: string): CrmField {
  const result = recordFormDefinition('deal').fields.find(
    item => item.name === name
  );
  if (!result) throw new Error(`Missing CRM field ${name}`);

  return result;
}

describe('CRM numeric fields', () => {
  it.each(['amount', 'forecast_amount', 'probability'])(
    'opens %s as an empty decimal input without replacing it with zero',
    (name): void => {
      const wrapper = mount(CrmFieldControl, {
        props: { field: field(name), modelValue: '', attribute: true }
      });
      const input = wrapper.get('input');

      expect(input.attributes('type')).toBe('number');
      expect(input.attributes('inputmode')).toBe('decimal');
      expect(input.attributes('step')).toBe('any');
      expect((input.element as HTMLInputElement).value).toBe('');
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    }
  );

  it.each([
    '1234.56',
    '-1234.56000001',
    '999999999999999999.12345678',
    '0',
    ''
  ])(
    'preserves the exact decimal string %s through input and blur',
    async (value): Promise<void> => {
      const wrapper = mount(CrmFieldControl, {
        props: { field: field('amount'), modelValue: '7.5', attribute: true }
      });
      const input = wrapper.get('input');
      await input.setValue(value);
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([value]);
      await wrapper.setProps({ modelValue: value });
      await input.trigger('focusout');

      expect((input.element as HTMLInputElement).value).toBe(value);
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([value]);
    }
  );

  it('does not clear the amount for an unfinished native numeric input', async (): Promise<void> => {
    const wrapper = mount(CrmFieldControl, {
      props: { field: field('amount'), modelValue: '10', attribute: true }
    });
    const input = wrapper.get('input');
    Object.defineProperty(input.element, 'validity', {
      value: { badInput: true },
      configurable: true
    });
    await input.setValue('');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('retains readonly restrictions even if a numeric input event is emitted', async (): Promise<void> => {
    const wrapper = mount(CrmFieldControl, {
      props: {
        field: field('amount'),
        modelValue: '10',
        attribute: true,
        disabled: true
      }
    });
    expect(wrapper.get('fieldset').attributes('disabled')).toBeDefined();
    await wrapper.get('input').setValue('20');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('uses integer stepping and restores text semantics when the field changes', async (): Promise<void> => {
    const wrapper = mount(CrmFieldControl, {
      props: { field: { ...field('amount'), type: 'integer' }, modelValue: '5' }
    });
    expect(wrapper.get('input').attributes('step')).toBe('1');
    expect(wrapper.get('input').attributes('inputmode')).toBe('numeric');
    await wrapper.setProps({ field: field('nextstep'), modelValue: '' });
    const input = wrapper.get('input');
    expect(input.attributes('type')).toBe('text');
    expect(input.attributes('step')).toBeUndefined();
    expect(input.attributes('inputmode')).toBeUndefined();
    await input.setValue('Позвонить клиенту');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      'Позвонить клиенту'
    ]);
  });
});
