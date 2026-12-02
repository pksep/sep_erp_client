import { onBeforeUnmount } from 'vue';
import type {
  KanbanPointerDragHandle,
  KanbanPointerDragOptions,
  KanbanPointerDragState
} from './interface/kanban-pointer-drag';

/** Удерживает задачу мышью, оставляя браузеру обычную прокрутку колесом и тачпадом. */
export const useKanbanPointerDrag = (
  options: KanbanPointerDragOptions
): KanbanPointerDragHandle => {
  let drag: KanbanPointerDragState | null = null;

  /** Убирает защиту от завершающего клика перед новым самостоятельным нажатием. */
  const clearClickGuard = (): void => {
    document.removeEventListener('click', suppressDropClick, true);
    document.removeEventListener('pointerdown', clearClickGuard, true);
  };

  /** Отпускание перенесённой карточки не должно открывать её как обычный клик. */
  const suppressDropClick = (event: MouseEvent): void => {
    if (!event.detail) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    clearClickGuard();
  };

  /** Перемещает копию исходной карточки, учитывая масштаб страницы. */
  const positionPreview = (): void => {
    if (!drag?.preview) return;
    const scale =
      document.body.getBoundingClientRect().width / document.body.offsetWidth ||
      1;
    // Transform не заставляет браузер пересчитывать раскладку при каждом движении мыши.
    drag.preview.style.transform = `translate3d(${(drag.x - drag.offsetX) / scale}px, ${(drag.y - drag.offsetY) / scale}px, 0)`;
  };

  /** Показывает прежнее содержимое переносимой задачи без новых контролов. */
  const createPreview = (): void => {
    if (!drag) return;
    const rect = drag.source.getBoundingClientRect();
    const sourceStyle = getComputedStyle(drag.source);
    const scale =
      document.body.getBoundingClientRect().width / document.body.offsetWidth ||
      1;
    const preview = drag.source.cloneNode(true) as HTMLElement;
    // Копия служит только изображением: не участвует в фокусе, событиях и поиске задачи.
    for (const element of [
      preview,
      ...Array.from(preview.querySelectorAll('[id], [data-testid]'))
    ]) {
      element.removeAttribute('id');
      element.removeAttribute('data-testid');
    }
    preview.inert = true;
    preview.setAttribute('aria-hidden', 'true');
    Object.assign(preview.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      willChange: 'transform',
      width: `${rect.width / scale}px`,
      height: `${rect.height / scale}px`,
      margin: '0',
      font: sourceStyle.font,
      letterSpacing: sourceStyle.letterSpacing,
      color: sourceStyle.color,
      pointerEvents: 'none',
      opacity: 'var(--kanban-drag-preview-opacity, 0.65)',
      zIndex: '2147483000'
    });
    drag.preview = preview;
    // Открытый диалог находится над страницей независимо от z-index её элементов.
    const host = drag.source.closest('dialog[open]') ?? document.body;
    host.append(preview);
    positionPreview();
  };

  /** Обновляет место вставки и при неподвижном курсоре после прокрутки области. */
  const refresh = (): void => {
    if (!drag?.started) return;
    positionPreview();
    options.onMove(drag.x, drag.y);
  };

  /** Снимает обработчики и временную копию при сбросе, Escape, потере окна или уходе. */
  const cancel = (): void => {
    const started = drag?.started;
    drag?.preview?.remove();
    drag = null;
    document.removeEventListener('pointermove', move, true);
    document.removeEventListener('pointerup', release, true);
    document.removeEventListener('pointercancel', cancel);
    document.removeEventListener('keydown', keydown, true);
    document.removeEventListener('scroll', refresh, true);
    window.removeEventListener('blur', cancel);
    if (started) {
      document.addEventListener('click', suppressDropClick, true);
      document.addEventListener('pointerdown', clearClickGuard, true);
      options.onEnd();
    }
  };

  /** Начинает перенос только после движения, сохраняя обычное открытие одним кликом. */
  const move = (event: PointerEvent): void => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!(event.buttons & 1)) {
      cancel();
      return;
    }
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (!drag.started) {
      if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 6) return;
      drag.started = true;
      drag.onStart();
      createPreview();
    }
    event.preventDefault();
    refresh();
  };

  /** Выполняет прежнюю операцию переноса ровно один раз после отпускания мыши. */
  const release = (event: PointerEvent): void => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    try {
      if (drag.started) {
        drag.x = event.clientX;
        drag.y = event.clientY;
        refresh();
        options.onDrop();
      }
    } finally {
      cancel();
    }
  };

  /** Escape отменяет только активный перенос без записи на сервер. */
  const keydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    if (drag?.started) {
      event.preventDefault();
      event.stopPropagation();
    }
    cancel();
  };

  /** Захватывает нажатие по самой задаче; поля, кнопки и сенсорная прокрутка независимы. */
  const start = (event: PointerEvent, onStart: () => void): void => {
    if (event.button !== 0 || event.pointerType === 'touch' || !event.isPrimary)
      return;
    const target = event.target;
    if (
      !(target instanceof Element) ||
      (!options.getSource &&
        target.closest(
          'button, a, input, textarea, select, [role="button"], [role="combobox"], [contenteditable="true"], [data-kanban-no-drag], .task-card__priority, .task-card__tags, .task-card__date, .task-card__assignees'
        ))
    )
      return;
    const source = options.getSource
      ? options.getSource(event)
      : event.currentTarget;

    if (!(source instanceof HTMLElement)) return;

    cancel();
    clearClickGuard();
    const rect = source.getBoundingClientRect();
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      source,
      started: false,
      onStart,
      preview: null,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top
    };
    // Нативный HTML drag блокирует wheel; вместо него отслеживаем движение мыши.
    event.preventDefault();
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', release, true);
    document.addEventListener('pointercancel', cancel);
    document.addEventListener('keydown', keydown, true);
    document.addEventListener('scroll', refresh, {
      capture: true,
      passive: true
    });
    window.addEventListener('blur', cancel);
  };

  onBeforeUnmount(() => {
    cancel();
    clearClickGuard();
  });
  return { start, cancel };
};
