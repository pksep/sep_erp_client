import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import {
  KanbanCard,
  KanbanColumnBody,
  resolveKanbanElement
} from '@pksep/erp-widgets';

describe('ERP project kanban shells reused by CRM', () => {
  it('exposes the real body element used by the existing scroll observer', (): void => {
    const wrapper = mount(KanbanColumnBody);
    expect(resolveKanbanElement(wrapper.vm)).toBe(wrapper.element);
    expect(resolveKanbanElement(null)).toBeNull();
    wrapper.unmount();
  });

  it('forwards card click and draggable attributes to the same root element', async (): Promise<void> => {
    const click = vi.fn();
    const drag = vi.fn();
    const wrapper = mount(KanbanCard, {
      attrs: { draggable: true, onClick: click, onDragstart: drag },
      slots: { default: 'Сделка' }
    });
    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.attributes('draggable')).toBe('true');
    await wrapper.trigger('click');
    await wrapper.trigger('dragstart');
    expect(click).toHaveBeenCalledTimes(1);
    expect(drag).toHaveBeenCalledTimes(1);
    wrapper.unmount();
  });
});
