import { onBeforeUnmount, ref } from 'vue';
import type { Ref } from 'vue';
import type { IGanttPanControls, IGanttPanState } from '../interface/gantt-pan';

/** Прокручивает календарь мышью, не перемещая задачи и не записывая их на сервер. */
export function useGanttPan(
  viewport: Ref<HTMLElement | null>
): IGanttPanControls {
  const isPanning = ref(false);
  let pan: IGanttPanState | null = null;
  let ignoreClick = false;

  /** Завершает жест при отпускании, потере окна или снятии экрана. */
  function cancel(): void {
    if (pan?.started) ignoreClick = true;

    pan = null;
    isPanning.value = false;
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
    window.removeEventListener('blur', cancel);
  }

  /** Отличает перетаскивание от клика и синхронизирует обе оси штатным scroll. */
  function move(event: PointerEvent): void {
    const element = viewport.value;
    if (!pan || !element || event.pointerId !== pan.pointerId) return;
    if (!(event.buttons & 1)) {
      cancel();

      return;
    }

    const deltaX = event.clientX - pan.startX;
    const deltaY = event.clientY - pan.startY;
    if (!pan.started && Math.hypot(deltaX, deltaY) < 6) return;

    pan.started = true;
    isPanning.value = true;
    event.preventDefault();
    // Экранные пиксели учитывают масштаб страницы; scroll использует CSS-пиксели.
    element.scrollLeft = pan.scrollLeft - deltaX / pan.scale;
    element.scrollTop = pan.scrollTop - deltaY / pan.scale;
  }

  /** Завершает только активный указатель, игнорируя другие кнопки и касания. */
  function release(event: PointerEvent): void {
    if (event.pointerId === pan?.pointerId) cancel();
  }

  /** Удержание основной кнопки включает панорамирование после порога движения. */
  function start(event: PointerEvent): void {
    if (event.button !== 0 || !event.isPrimary || event.pointerType !== 'mouse')
      return;

    const element = viewport.value;
    if (!element) return;

    cancel();
    ignoreClick = false;
    const rect = element.getBoundingClientRect();
    // Нативный скроллбар остаётся браузерным контролом, а не областью захвата.
    const scale = rect.width / element.offsetWidth || 1;
    if (
      event.clientX >= rect.left + element.clientWidth * scale ||
      event.clientY >= rect.top + element.clientHeight * scale
    )
      return;

    pan = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: element.scrollLeft,
      scrollTop: element.scrollTop,
      scale,
      started: false
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', cancel);
  }

  /** Отпускание после перемещения не должно открывать полосу как задачу. */
  function suppressClick(event: MouseEvent): void {
    if (!ignoreClick || !event.detail) return;

    ignoreClick = false;
    event.preventDefault();
    event.stopPropagation();
  }

  onBeforeUnmount(cancel);

  return { isPanning, start, suppressClick, cancel };
}
