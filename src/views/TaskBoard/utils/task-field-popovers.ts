/** Закрывает плашки через штатные outside-click обработчики доски и UI-kit. */
export const closeTaskFieldPopovers = (): void => {
  // Этот механизм уже используется редакторами приоритета и тегов.
  document.dispatchEvent(new MouseEvent('click', { bubbles: true }));
};

/** Закрывает предыдущее поле до открытия следующего, не меняя выбор значений. */
export const handleTaskFieldClickCapture = (
  event: MouseEvent | KeyboardEvent
): void => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  // YBaseFilter открывается по keyup Enter; обычные кнопки сами создают click.
  if (
    event instanceof KeyboardEvent &&
    (event.key !== 'Enter' || !target.matches('.select-list-yui-kit__current'))
  )
    return;
  // Крестики очищают значения своим обработчиком, а не переключают плашку.
  if (
    target.closest(
      '.date-picker-close-yui-kit, .priority-select__clear, .tags-select__clear, .filter-yui-kit__close, .filter__clear'
    )
  )
    return;
  const trigger = target.closest<HTMLElement>(
    '.date-picker-yui-kit__header-btn, .select-list-yui-kit__current, .filter-yui-kit__wrapper, .priority-select__trigger, .tags-select__trigger, .board-user-filter__avatar-trigger'
  );
  if (
    !trigger ||
    trigger.matches('.disabled-yui-kit, .date-disable-yui-kit, :disabled')
  )
    return;
  const isOpen = trigger.matches(
    '.date-active-yui-kit, .active-yui-kit, .priority-select__trigger--active, .tags-select__trigger--active, [aria-expanded="true"]'
  );
  if (isOpen) {
    if (trigger.matches('.date-picker-yui-kit__header-btn')) {
      // YCalendar умеет только открываться: не даём его обработчику открыть снова.
      closeTaskFieldPopovers();
      event.preventDefault();
      event.stopPropagation();
    }
    return;
  }
  closeTaskFieldPopovers();
};
