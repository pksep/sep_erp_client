import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { BaseFilter } from '@pksep/yui';
import TaskLocationPicker from '@/views/TaskBoard/TaskLocationPicker.vue';

enableAutoUnmount(afterEach);

describe('расположение задачи', () => {
  it('отличает пустое поле от выбранной доски и переключает одноимённые доски по ID', async (): Promise<void> => {
    const picker = mount(TaskLocationPicker, {
      props: {
        projectId: '5',
        boardId: '',
        columnId: '',
        projectOptions: [{ key: '5', value: 'Проект' }],
        boardOptions: [
          { key: '11', value: 'Доска' },
          { key: '12', value: 'Доска' }
        ],
        columnOptions: []
      }
    });

    const board = picker.findAllComponents(BaseFilter)[1];
    const badge = board.get('[data-testid="TaskLocationPicker-Board-Badge"]');
    const placeholderClasses = badge.classes();
    expect(badge.text()).toBe('Доска');

    await picker.setProps({ boardId: '11' });
    expect(badge.text()).toBe('Доска');
    expect(badge.classes()).not.toEqual(placeholderClasses);
    await board.get('.filter__header').trigger('click');
    const options = board.findAll('.options__value');
    expect(options.map(option => option.text())).toEqual(['Доска', 'Доска']);
    await options[1].trigger('click');
    expect(picker.emitted('select-board')).toEqual([['12']]);
    expect(picker.emitted('update:boardId')).toEqual([['12']]);
  });
});
