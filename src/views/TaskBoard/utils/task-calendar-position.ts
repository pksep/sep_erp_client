import { nextTick } from 'vue';
import { closeTaskFieldPopovers } from './task-field-popovers';
import '../styles/task-calendar.css';

let disposeCalendar: (() => void) | null = null;
let calendarRequest = 0;

/** Удерживает штатный календарь доски внутри окна, включая масштаб и прокрутку. */
export const handleTaskCalendarOpen = (event: MouseEvent): void => {
  disposeCalendar?.();
  const request = ++calendarRequest;
  const trigger = event.currentTarget as HTMLElement | null;
  if (!trigger) return;

  // YCalendar создаёт телепортированный popover после обработчика клика.
  void nextTick(() => {
    requestAnimationFrame(() => {
      if (request !== calendarRequest || !trigger.isConnected) return;
      const container = trigger.closest('dialog') ?? document.body;
      const popovers = container.querySelectorAll<HTMLElement>(
        ':scope > .popover-content.popover-show:has(.date-picker-yui-kit)'
      );
      const popover = popovers[popovers.length - 1];
      if (!popover) return;

      let left =
        Number.parseFloat(
          popover.style.getPropertyValue('--task-calendar-x')
        ) || 0;
      let top =
        Number.parseFloat(
          popover.style.getPropertyValue('--task-calendar-y')
        ) || 0;
      let frame = 0;
      let disposed = false;
      popover.classList.add('task-board-calendar-popover');

      /** Переводит координаты окна в CSS-пиксели текущего контейнера календаря. */
      const updatePosition = (): void => {
        frame = 0;
        if (!popover.isConnected || !trigger.isConnected) {
          dispose();
          return;
        }
        const bounds = popover.getBoundingClientRect();
        const anchor = trigger.getBoundingClientRect();
        const styles = getComputedStyle(popover);
        const scaleX = bounds.width / Number.parseFloat(styles.width) || 1;
        const scaleY = bounds.height / Number.parseFloat(styles.height) || 1;
        const originX = bounds.left - left * scaleX;
        const originY = bounds.top - top * scaleY;
        const viewport = window.visualViewport;
        const viewportLeft = viewport?.offsetLeft ?? 0;
        const viewportTop = viewport?.offsetTop ?? 0;
        const viewportRight = viewportLeft + (viewport?.width ?? innerWidth);
        const viewportBottom = viewportTop + (viewport?.height ?? innerHeight);
        const gap = 10;
        const x = Math.max(
          viewportLeft + gap,
          Math.min(
            anchor.right - bounds.width,
            viewportRight - bounds.width - gap
          )
        );
        const below = anchor.bottom + gap;
        const preferredY =
          below + bounds.height <= viewportBottom - gap
            ? below
            : anchor.top - bounds.height - gap;
        const y = Math.max(
          viewportTop + gap,
          Math.min(preferredY, viewportBottom - bounds.height - gap)
        );
        left = (x - originX) / scaleX;
        top = (y - originY) / scaleY;
        popover.style.setProperty('--task-calendar-x', `${left}px`);
        popover.style.setProperty('--task-calendar-y', `${top}px`);
      };

      /** Объединяет изменения геометрии в один перерасчёт за кадр. */
      const schedulePosition = (): void => {
        if (!disposed && !frame) frame = requestAnimationFrame(updatePosition);
      };

      /** Доставляет внешний клик штатному закрытию, даже если поле останавливает всплытие. */
      const handleOutsideClick = (event: MouseEvent): void => {
        // Не обрабатываем повторно собственное уведомление; учитываем shadow DOM календаря.
        const path = event.composedPath();
        if (
          event.target === document ||
          path.includes(trigger) ||
          path.includes(popover)
        )
          return;
        closeTaskFieldPopovers();
      };

      const resizeObserver = new ResizeObserver(schedulePosition);
      // Изменение размещения самим YCalendar не должно отменять ограничение окна.
      let floatingTransform = popover.style.transform;
      const mutationObserver = new MutationObserver(() => {
        if (!popover.isConnected || !trigger.isConnected) {
          dispose();
        } else if (floatingTransform !== popover.style.transform) {
          floatingTransform = popover.style.transform;
          schedulePosition();
        }
      });

      /** Освобождает наблюдатели сразу после закрытия календаря или удаления строки. */
      const dispose = (): void => {
        disposed = true;
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        mutationObserver.disconnect();
        window.removeEventListener('resize', schedulePosition);
        document.removeEventListener('scroll', schedulePosition, true);
        document.removeEventListener('click', handleOutsideClick, true);
        window.visualViewport?.removeEventListener('resize', schedulePosition);
        window.visualViewport?.removeEventListener('scroll', schedulePosition);
        if (disposeCalendar === dispose) disposeCalendar = null;
      };
      disposeCalendar = dispose;
      resizeObserver.observe(popover);
      resizeObserver.observe(trigger);
      mutationObserver.observe(container, { childList: true });
      mutationObserver.observe(popover, {
        attributes: true,
        attributeFilter: ['style']
      });
      window.addEventListener('resize', schedulePosition);
      document.addEventListener('scroll', schedulePosition, true);
      document.addEventListener('click', handleOutsideClick, true);
      window.visualViewport?.addEventListener('resize', schedulePosition);
      window.visualViewport?.addEventListener('scroll', schedulePosition);
      updatePosition();
    });
  });
};
