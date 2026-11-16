import { afterEach, describe, expect, it } from 'vitest';
import { DOMWrapper, flushPromises, mount } from '@vue/test-utils';
import PlannedDateLink from '@/UI/Table/PlannedDateLink.vue';

const wrappers: ReturnType<typeof mount>[] = [];

afterEach((): void => {
  // Удаляем слушатели документа и телепортированные панели между сценариями.
  wrappers.splice(0).forEach(wrapper => wrapper.unmount());
});

describe('Дата готовности склада со временем', () => {
  it('сохраняет часы и минуты только после подтверждения и открывает их повторно', async (): Promise<void> => {
    const original = new Date(2026, 10, 16, 9, 15);
    const wrapper = mount(PlannedDateLink, {
      attachTo: document.body,
      props: { date: original, isSelectTime: true, dataTestid: 'Readiness' }
    });
    wrappers.push(wrapper);

    const page = new DOMWrapper(document.body);
    const trigger =
      '[data-testid="Readiness-DataPicker-Choose-HeaderBtn-Trigger"]';
    const panel = '[data-testid="Readiness-DataPicker-Panel"]';
    const hours = `${panel} .time-picker__input_hour input`;
    const minutes = `${panel} .time-picker__input_minute input`;

    expect(wrapper.get('.delivery-planned-date-link__text').text()).toBe(
      '16.11.2026 09:15'
    );
    await wrapper.get(trigger).trigger('click');
    await flushPromises();

    // Клик по времени проходит через document capture и не закрывает редактор.
    await page.get(hours).trigger('click');
    await page.get(hours).setValue('14');
    await page.get(minutes).trigger('click');
    await page.get(minutes).setValue('35');
    expect(page.find(panel).exists()).toBe(true);
    expect(wrapper.emitted('change')).toBeUndefined();

    await page
      .get('[data-testid="Readiness-DataPicker-Save"]')
      .trigger('click');
    await flushPromises();
    const expected = new Date(2026, 10, 16, 14, 35);
    expect(wrapper.emitted('change')).toEqual([[expected]]);
    expect(page.find(panel).exists()).toBe(false);

    // Родитель отображает подтверждённое сервером значение, включая ISO-строку.
    await wrapper.setProps({ date: expected.toISOString() });
    expect(wrapper.get('.delivery-planned-date-link__text').text()).toBe(
      '16.11.2026 14:35'
    );
    await wrapper.get(trigger).trigger('click');
    await flushPromises();
    expect(page.get<HTMLInputElement>(hours).element.value).toBe('14');
    expect(page.get<HTMLInputElement>(minutes).element.value).toBe('35');
  });

  it('отменяет черновик и закрывается при внешнем клике без изменения срока', async (): Promise<void> => {
    const wrapper = mount(PlannedDateLink, {
      attachTo: document.body,
      props: {
        date: new Date(2026, 10, 16, 9, 15),
        isSelectTime: true,
        dataTestid: 'Readiness'
      }
    });
    wrappers.push(wrapper);

    const page = new DOMWrapper(document.body);
    const trigger =
      '[data-testid="Readiness-DataPicker-Choose-HeaderBtn-Trigger"]';
    const panel = '[data-testid="Readiness-DataPicker-Panel"]';
    const hours = `${panel} .time-picker__input_hour input`;

    await wrapper.get(trigger).trigger('click');
    await flushPromises();
    await page.get(hours).setValue('17');
    await page
      .get('[data-testid="Readiness-DataPicker-Cancel"]')
      .trigger('click');
    await flushPromises();
    expect(page.find(panel).exists()).toBe(false);
    expect(wrapper.emitted('change')).toBeUndefined();

    await wrapper.get(trigger).trigger('click');
    await flushPromises();
    expect(page.get<HTMLInputElement>(hours).element.value).toBe('09');
    await page.trigger('click');
    await flushPromises();
    expect(page.find(panel).exists()).toBe(false);
    expect(wrapper.emitted('change')).toBeUndefined();
  });

  it('сохраняет выбор только даты по умолчанию и прочерк для пустого срока', async (): Promise<void> => {
    const wrapper = mount(PlannedDateLink, {
      attachTo: document.body,
      props: { date: null, dataTestid: 'Delivery' }
    });
    wrappers.push(wrapper);

    expect(wrapper.get('.delivery-planned-date-link__text').text()).toBe('-');
    await wrapper.setProps({ date: new Date(2026, 10, 16, 14, 35) });
    expect(wrapper.get('.delivery-planned-date-link__text').text()).toBe(
      '16.11.2026'
    );
    await wrapper
      .get('[data-testid="Delivery-DataPicker-Choose-HeaderBtn-Trigger"]')
      .trigger('click');
    await flushPromises();

    const page = new DOMWrapper(document.body);
    expect(page.find('.date-picker-yui-kit').exists()).toBe(true);
    expect(page.find('.date-time-picker-yui-kit__panel').exists()).toBe(false);

    await wrapper.setProps({ date: null, isSelectTime: true });
    expect(wrapper.get('.delivery-planned-date-link__text').text()).toBe('-');
  });
});
