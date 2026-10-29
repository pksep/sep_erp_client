import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableNameFooterStatus from '@/UI/Table/TableNameFooterStatus.vue';

enableAutoUnmount(afterEach);

const mountOptions = {
  global: {
    stubs: {
      YTooltip: { template: '<div><slot /></div>' },
      YIcon: true,
      YCircularProgress: true
    }
  }
};

describe.each([
  ['TableNameCell', TableNameCell],
  ['TableNameFooterStatus', TableNameFooterStatus]
] as const)('%s: встроенная иконка операций', (_name, component): void => {
  it.each([undefined, Number.NaN])(
    'по умолчанию скрывает иконку без корректного числа операций: %s',
    (operations): void => {
      // Сохраняем прежний режим потребителей, не передающих новый флаг.
      const wrapper = mount(component, {
        ...mountOptions,
        props: { operations, isShowReadness: false }
      });

      expect(wrapper.find('[data-testid$="-Operations"]').exists()).toBe(false);
    }
  );

  it.each([0, 3])(
    'по умолчанию показывает прежний счётчик операций: %s',
    (operations): void => {
      // Нулевое число тоже должно показывать существующую иконку.
      const wrapper = mount(component, {
        ...mountOptions,
        props: { operations, isShowReadness: false }
      });

      expect(wrapper.get('[data-testid$="-Operations"]').text()).toBe(
        String(operations)
      );
    }
  );

  it('открывает путь без счётчика и не передаёт клик в строку', async (): Promise<void> => {
    // Воспроизводим режим списка наборов, где API не возвращает число операций.
    const wrapper = mount(component, {
      ...mountOptions,
      props: { isShowOperations: true, isShowReadness: false }
    });
    const parentClick = vi.fn();
    wrapper.element.addEventListener('click', parentClick);

    const action = wrapper.get('[data-testid$="-Operations"]');
    expect(action.find('span').exists()).toBe(false);

    // Проверяем штатное событие компонента и остановку всплытия клика.
    await action.trigger('click');

    expect(wrapper.emitted('unmount-click-operation')).toEqual([[]]);
    expect(parentClick).not.toHaveBeenCalled();

    // Загруженное позднее число появляется у той же встроенной иконки.
    await wrapper.setProps({ operations: 4 });

    expect(wrapper.get('[data-testid$="-Operations"]').text()).toBe('4');
  });
});
