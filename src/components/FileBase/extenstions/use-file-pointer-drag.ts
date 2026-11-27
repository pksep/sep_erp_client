import { watch } from 'vue';
import type { Ref } from 'vue';
import { useKanbanDragScroll, useKanbanPointerDrag } from '@pksep/erp-widgets';

/** Сохраняет прокрутку при переносе файла и использует штатные drop-обработчики папок. */
export const useFilePointerDrag = (
  enabled: Readonly<Ref<boolean>>
): ((event: PointerEvent) => void) => {
  let source: HTMLElement | null = null;
  let target: HTMLElement | null = null;
  let transfer: DataTransfer | null = null;
  let pointerX = 0;
  let pointerY = 0;

  const dragScroll = useKanbanDragScroll({
    getColumns: (): HTMLElement | null =>
      document.scrollingElement instanceof HTMLElement
        ? document.scrollingElement
        : null,
    isDragging: (): boolean => transfer !== null,
    isWheelDragging: (): boolean => transfer !== null,
    isHorizontal: (): boolean => false,
    getViewport: (_x, _y, page): HTMLElement => page
  });

  /** Передаёт тот же payload существующим обработчикам карточки и папки. */
  const dispatchDrag = (
    element: HTMLElement,
    type: string,
    relatedTarget: HTMLElement | null = null
  ): boolean => {
    // Права, подсветка и запись переноса остаются в текущих drag/drop-обработчиках.
    return element.dispatchEvent(
      new DragEvent(type, {
        bubbles: true,
        cancelable: true,
        dataTransfer: transfer,
        clientX: pointerX,
        clientY: pointerY,
        relatedTarget
      })
    );
  };

  /** Разрешает захват превью и названия, сохраняя независимость чекбоксов и меню. */
  const getSource = (event: PointerEvent): HTMLElement | null => {
    const element = event.target;

    if (!enabled.value || !(element instanceof Element)) return null;

    const card = element.closest<HTMLElement>('[data-file-drag-id]');
    const handle = element.closest(
      '.file-image-card__open, .file-image-card__name'
    );

    // Чекбокс, его иконка и меню не входят в область захвата карточки.
    if (
      !card ||
      !handle ||
      !(event.currentTarget instanceof Element) ||
      !event.currentTarget.contains(card)
    )
      return null;

    return card;
  };

  const pointerDrag = useKanbanPointerDrag({
    getSource,
    /** Обновляет цель и при движении мыши, и при прокрутке под неподвижным курсором. */
    onMove(x, y): void {
      pointerX = x;
      pointerY = y;
      dragScroll.update(x, y);
      const next =
        document
          .elementFromPoint(x, y)
          ?.closest<HTMLElement>('.file-folder-card') ?? null;

      if (target !== next) {
        if (target) dispatchDrag(target, 'dragleave', next);
        target = next;
        if (target) dispatchDrag(target, 'dragenter');
      }

      if (target) dispatchDrag(target, 'dragover');
    },
    /** Отпускание выполняет существующий перенос с прежними проверками доступа. */
    onDrop(): void {
      if (target?.isConnected) dispatchDrag(target, 'drop');
    },
    /** Завершение и Escape снимают подсветку, прокрутку и состояние исходной карточки. */
    onEnd(): void {
      dragScroll.stop();
      document.removeEventListener('wheel', dragScroll.handleWheel, true);
      if (target) dispatchDrag(target, 'dragleave');
      if (source) dispatchDrag(source, 'dragend');
      source = null;
      target = null;
      transfer = null;
    }
  });

  /** Смена режима прекращает перенос до удаления карточек сетки. */
  watch(enabled, (isEnabled): void => {
    if (!isEnabled) pointerDrag.cancel();
  });

  /** Начинает перенос после порога движения, оставляя обычный клик открытием файла. */
  return (event: PointerEvent): void => {
    const card = getSource(event);

    if (!card) return;

    pointerDrag.start(event, (): void => {
      source = card;
      pointerX = event.clientX;
      pointerY = event.clientY;
      transfer = new DataTransfer();

      // Исходная карточка сама формирует payload и повторно проверяет доступность переноса.
      if (!dispatchDrag(card, 'dragstart')) {
        pointerDrag.cancel();
        return;
      }

      dragScroll.resetWheel();
      document.addEventListener('wheel', dragScroll.handleWheel, {
        capture: true,
        passive: false
      });
    });
  };
};
