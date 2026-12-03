import type { IViewportTableCopy } from '../interface/viewport-table-copy';

/** Копирует оформление и передаёт действия исходным обработчикам Vue. */
export const createViewportTableCopy = (
  source: HTMLElement,
  root: HTMLElement,
  table: HTMLTableElement | null,
  onInteraction: () => void
): IViewportTableCopy => {
  const element = document.createElement('div');
  const shell = root.cloneNode(false) as HTMLElement;
  const canvas = table?.cloneNode(false) as HTMLTableElement | undefined;
  const sourceToCopy = new WeakMap<Node, Node>();
  const copyToSource = new WeakMap<Node, Node>();
  const originalTabIndexes = new Map<HTMLElement, string | null>();
  const section = source.cloneNode(false) as HTMLElement;
  let visible = false;
  let fallbackHint: HTMLElement | null = null;

  element.className = 'production-task-viewport-copy';
  element.inert = true;
  element.setAttribute('aria-hidden', 'true');
  sourceToCopy.set(source, section);
  copyToSource.set(section, source);
  shell.removeAttribute('id');
  shell.removeAttribute('data-testid');
  shell.removeAttribute('data-tour-id');

  if (canvas) {
    // Семантика исходной таблицы сохраняется; копия не создаёт вторую таблицу для чтения.
    canvas.setAttribute('role', 'presentation');
    canvas.removeAttribute('id');
    canvas.removeAttribute('data-testid');
    canvas.append(
      source.tagName === 'TR' ? document.createElement('tbody') : section
    );

    if (source.tagName === 'TR') canvas.tBodies[0].append(section);

    shell.append(canvas);
  } else {
    shell.append(section);
  }

  element.append(shell);

  /** Обновляет узлы по их оригиналам, сохраняя фокус и каретку поля поиска. */
  const patch = (original: Node, copy: Node): void => {
    if (original instanceof Element && copy instanceof Element) {
      // Идентификаторы и тестовые/туровые селекторы принадлежат только оригиналу.
      for (const attribute of Array.from(copy.attributes)) {
        if (!original.hasAttribute(attribute.name))
          copy.removeAttribute(attribute.name);
      }

      for (const attribute of Array.from(original.attributes)) {
        if (
          [
            'id',
            'name',
            'for',
            'data-testid',
            'data-tour-id',
            'data-viewport-table-obscured'
          ].includes(attribute.name)
        ) {
          copy.removeAttribute(attribute.name);
          continue;
        }

        if (copy.getAttribute(attribute.name) !== attribute.value) {
          copy.setAttribute(attribute.name, attribute.value);
        }
      }

      if (
        original instanceof HTMLInputElement &&
        copy instanceof HTMLInputElement
      ) {
        if (copy.value !== original.value) copy.value = original.value;
        copy.checked = original.checked;
      }

      // Исходные элементы исключены из Tab только на время показа интерактивной копии.
      if (original instanceof HTMLElement && originalTabIndexes.has(original)) {
        const index = originalTabIndexes.get(original);

        if (index === null) copy.removeAttribute('tabindex');
        else copy.setAttribute('tabindex', index);
      }
    } else if (copy.nodeValue !== original.nodeValue) {
      copy.nodeValue = original.nodeValue;
    }

    let cursor = copy.firstChild;

    for (const child of Array.from(original.childNodes)) {
      let childCopy = sourceToCopy.get(child);

      if (!childCopy) {
        childCopy = child.cloneNode(false);
        sourceToCopy.set(child, childCopy);
        copyToSource.set(childCopy, child);
      }

      if (childCopy !== cursor) copy.insertBefore(childCopy, cursor);

      patch(child, childCopy);
      cursor = childCopy.nextSibling;
    }

    // Удаляем только исчезнувшие узлы, не пересоздавая активный input.
    while (cursor) {
      const next = cursor.nextSibling;
      copy.removeChild(cursor);
      cursor = next;
    }
  };

  /** Сохраняет семантические заголовки оригинала, исключая лишь повторные Tab-переходы. */
  const updateTabStops = (): void => {
    if (visible && source.tagName === 'THEAD') {
      source
        .querySelectorAll<HTMLElement>(
          'input,button,select,textarea,a[href],[tabindex]'
        )
        .forEach(control => {
          if (!originalTabIndexes.has(control))
            originalTabIndexes.set(control, control.getAttribute('tabindex'));
          control.setAttribute('tabindex', '-1');
        });
    } else {
      originalTabIndexes.forEach((index, control): void => {
        if (index === null) control.removeAttribute('tabindex');
        else control.setAttribute('tabindex', index);
      });
      originalTabIndexes.clear();
    }
  };

  /** Синхронизирует содержимое и реальные ширины колонок после изменения данных. */
  const refresh = (): void => {
    updateTabStops();
    patch(source, section);
    section.style.position = table ? 'static' : 'relative';
    section.style.top = 'auto';
    section.style.bottom = 'auto';
    section.style.opacity = '1';
    section.inert = false;
    section.removeAttribute('aria-hidden');

    if (source instanceof HTMLTableRowElement) {
      // В новой tbody меняется :first-child; сохраняем линии и фон исходных итогов.
      Array.from(source.cells).forEach(cell => {
        const cellCopy = sourceToCopy.get(cell);

        if (!(cellCopy instanceof HTMLElement)) return;

        const style = getComputedStyle(cell);
        cellCopy.style.borderTop = style.borderTop;
        cellCopy.style.borderBottom = style.borderBottom;
        cellCopy.style.boxShadow = style.boxShadow;
        cellCopy.style.backgroundColor = style.backgroundColor;
      });
    }

    if (canvas && table) {
      canvas.querySelector('colgroup')?.remove();
      const originalCols = table.querySelector('colgroup');

      if (originalCols) {
        const cols = originalCols.cloneNode(true) as HTMLElement;

        Array.from(cols.children).forEach((col, index): void => {
          const original = originalCols.children[index];

          if (col instanceof HTMLElement && original) {
            col.style.width = `${original.getBoundingClientRect().width}px`;
            col.removeAttribute('data-testid');
          }
        });
        canvas.prepend(cols);
      }

      canvas.style.width = `${table.getBoundingClientRect().width}px`;
    }
  };

  /** Закрывает подсказку при уходе с неё, не пересчитывая её положение при скролле. */
  const hideHints = (): void => {
    if (!fallbackHint) return;

    const hint = fallbackHint;
    fallbackHint = null;
    hint.dispatchEvent(new MouseEvent('mouseleave'));
    hint.style.removeProperty('--viewport-tooltip-offset');
  };

  /** Передаёт мышь, клавиатуру и ввод существующим обработчикам исходной таблицы. */
  const forward = (event: Event): void => {
    const original = copyToSource.get(event.target as Node);

    if (!(original instanceof Element)) return;

    const tooltip = original.closest<HTMLElement>('.tooltip-yui-kit');

    if (tooltip && !CSS.supports('top', 'anchor(bottom)')) {
      const tooltipCopy = sourceToCopy.get(tooltip);

      if (
        ((event.type === 'mouseenter' && original === tooltip) ||
          event.type === 'mousemove') &&
        tooltipCopy instanceof Element
      ) {
        if (fallbackHint !== tooltip) hideHints();

        const difference =
          tooltipCopy.getBoundingClientRect().top -
          tooltip.getBoundingClientRect().top;
        const previous =
          parseFloat(
            tooltip.style.getPropertyValue('--viewport-tooltip-offset')
          ) || 0;

        if (Math.abs(difference) > 0.5)
          tooltip.style.setProperty(
            '--viewport-tooltip-offset',
            `${previous + difference}px`
          );

        fallbackHint = tooltip;
      } else if (event.type === 'mouseleave' && original === fallbackHint) {
        hideHints();
      }
    }

    let forwarded: Event;

    if (
      original instanceof HTMLInputElement &&
      event.target instanceof HTMLInputElement &&
      ['input', 'change', 'compositionend'].includes(event.type)
    ) {
      original.value = event.target.value;
    }

    if (event instanceof CompositionEvent) {
      forwarded = new CompositionEvent(event.type, event);
    } else if (event instanceof InputEvent) {
      forwarded = new InputEvent(event.type, event);
    } else if (event instanceof KeyboardEvent) {
      forwarded = new KeyboardEvent(event.type, event);
    } else if (event instanceof PointerEvent) {
      forwarded = new PointerEvent(event.type, event);
    } else if (event instanceof MouseEvent) {
      forwarded = new MouseEvent(event.type, event);
    } else if (event instanceof FocusEvent) {
      forwarded = new FocusEvent(event.type, { bubbles: event.bubbles });
    } else {
      // Click сам выполняет стандартную активацию checkbox; второй change не нужен.
      if (
        original instanceof HTMLInputElement &&
        ['checkbox', 'radio'].includes(original.type)
      )
        return;

      forwarded = new Event(event.type, { bubbles: true, cancelable: true });
    }

    if (!original.dispatchEvent(forwarded)) event.preventDefault();

    // Click уже активировал оригинальный checkbox/ссылку. Копия не должна делать это второй раз.
    if (event.type === 'click') event.preventDefault();

    event.stopPropagation();
    if (
      [
        'click',
        'keydown',
        'keyup',
        'input',
        'change',
        'focus',
        'blur'
      ].includes(event.type)
    )
      onInteraction();
  };

  const events = [
    'click',
    'pointerdown',
    'keydown',
    'keyup',
    'input',
    'change',
    'compositionstart',
    'compositionend',
    'focus',
    'blur',
    'mouseenter',
    'mouseleave',
    'mousemove'
  ];

  /** Перехватывает события до document: outside-click должен видеть оригинальный контрол. */
  const delegate = (event: Event): void => {
    if (event.target instanceof Node && element.contains(event.target))
      forward(event);
  };

  for (const event of events) window.addEventListener(event, delegate, true);

  /** Переключает единственный видимый и доступный с клавиатуры экземпляр шапки. */
  const setVisible = (next: boolean): void => {
    if (visible === next) return;

    visible = next;
    const active = document.activeElement;
    const target =
      active && (next ? sourceToCopy.get(active) : copyToSource.get(active));

    element.inert = !next;
    element.dataset.visible = String(next);
    element.setAttribute(
      'aria-hidden',
      String(!next || source.tagName === 'TR')
    );
    // Маркер можно переопределить в print: inline-opacity скрыла бы шапку и на бумаге.
    source.toggleAttribute('data-viewport-table-obscured', next);
    updateTabStops();

    // Не прокручиваем страницу при переходе между совпадающими полями поиска.
    if (target instanceof HTMLElement) {
      target.focus({ preventScroll: true });

      if (
        active instanceof HTMLInputElement &&
        target instanceof HTMLInputElement &&
        active.selectionStart !== null
      ) {
        target.setSelectionRange(active.selectionStart, active.selectionEnd);
      }
    }
  };

  /** Сдвигает только горизонтальную копию; вертикальное положение задаёт sticky. */
  const syncScroll = (left: number): void => {
    if (!canvas) return;

    canvas.style.transform = `translateX(${-left}px)`;
    const search = source.querySelector<HTMLElement>(
      '.executive-table__search'
    );
    const searchCopy = search && sourceToCopy.get(search);

    // Поиск остаётся у левого края, как и в оригинальном горизонтальном scrollport.
    if (search && searchCopy instanceof HTMLElement) {
      const previous = parseFloat(searchCopy.style.translate) || 0;
      const offset =
        previous +
        search.getBoundingClientRect().left -
        searchCopy.getBoundingClientRect().left;
      searchCopy.style.translate = `${offset}px 0`;
    }
  };

  /** Освобождает обработчики и возвращает оригиналу его доступность и прозрачность. */
  const dispose = (): void => {
    hideHints();
    setVisible(false);

    for (const event of events)
      window.removeEventListener(event, delegate, true);

    element.remove();
  };

  refresh();

  return {
    element,
    source,
    refresh,
    setVisible,
    syncScroll,
    hideHints,
    dispose
  };
};
