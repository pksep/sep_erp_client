import { onScopeDispose, watch, type Ref } from 'vue';
import './viewport-table-result.css';

/** Закрепляет шапку таблицы сверху, итоги и горизонтальный скролл — снизу. */
export const useViewportTableResult = (
  container: Readonly<Ref<HTMLElement | null>>
): void => {
  const stop = watch(
    container,
    (element, _previous, onCleanup): void => {
      if (!element) return;

      let frame = 0;

      // Общие стили включаются только в контейнерах, подключивших закрепление.
      element.classList.add('production-task-viewport-footer');

      /** Удерживает штатную шапку и итоги в видимой области самой таблицы. */
      const update = (): void => {
        frame = 0;

        const viewport = element.querySelector<HTMLElement>(
          '.executive-table .scroll-wrapper__slot'
        );
        const result = viewport?.querySelector<HTMLElement>(
          '.executive-table__row_result'
        );

        if (!viewport) return;

        const head = viewport.querySelector<HTMLTableElement>('table')?.tHead;
        const track = viewport.parentElement?.querySelector<HTMLElement>(
          ':scope > .scroll-wrapper__track_horizont'
        );
        const gap = track
          ? Number.parseFloat(getComputedStyle(track.parentElement).rowGap) || 0
          : 0;
        const trackHeight = track ? track.offsetHeight + gap : 0;

        // Учитываем видимую область при масштабировании и экранной клавиатуре.
        let visibleBottom = window.visualViewport
          ? window.visualViewport.offsetTop + window.visualViewport.height
          : window.innerHeight;
        let visibleTop = window.visualViewport?.offsetTop ?? 0;
        const appHeader = document.querySelector<HTMLElement>(
          '[data-tour-id="AppHeader"]'
        );
        const appHeaderBounds = appHeader?.getBoundingClientRect();

        // Используем фактическую высоту верхней панели, включая мобильный режим.
        if (appHeaderBounds && appHeaderBounds.top <= visibleTop) {
          visibleTop = Math.max(visibleTop, appHeaderBounds.bottom);
        }

        let parent = viewport.parentElement;

        // Обёртки сотрудника и операций могут обрезать полосу ниже своей высоты.
        while (parent) {
          if (getComputedStyle(parent).overflowY !== 'visible') {
            const parentBounds = parent.getBoundingClientRect();

            visibleBottom = Math.min(
              visibleBottom,
              parentBounds.top + parent.clientTop + parent.clientHeight
            );
            visibleTop = Math.max(
              visibleTop,
              parentBounds.top + parent.clientTop
            );
          }

          parent = parent.parentElement;
        }

        const bounds = viewport.getBoundingClientRect();
        // Полоса находится сразу под scrollport: её обычную позицию считаем без top.
        const footerBottom = bounds.bottom + trackHeight;
        // Не даём итогам и полосе подняться выше таблицы, когда она ещё под экраном.
        // Целый отступ не меняется из-за округления дробных координат в CSSOM.
        const bottom = Math.ceil(
          Math.max(
            0,
            Math.min(
              footerBottom - visibleBottom,
              viewport.clientHeight - (result?.offsetHeight ?? 0)
            )
          )
        );
        const offset = `${bottom}px`;

        if (head) {
          // Шапка остаётся в той же таблице и не заходит на закреплённые итоги.
          const top = Math.ceil(
            Math.max(
              0,
              Math.min(
                visibleTop - bounds.top - viewport.clientTop,
                viewport.clientHeight -
                  bottom -
                  (result?.offsetHeight ?? 0) -
                  head.offsetHeight
              )
            )
          );
          const headOffset = `${top}px`;

          if (head.style.top !== headOffset) head.style.top = headOffset;
        }

        // Не запускаем наблюдатели YUI повторно при горизонтальной прокрутке.
        if (result && result.style.bottom !== offset) {
          result.style.bottom = offset;
        }

        // Сдвигаем саму полосу YUI: её ползунок и обработчики остаются штатными.
        const trackOffset = `${-bottom}px`;

        if (track && track.style.top !== trackOffset) {
          track.style.top = trackOffset;
        }
      };

      /** Объединяет прокрутку и изменения размеров в одно обновление за кадр. */
      const schedule = (): void => {
        if (!frame) frame = requestAnimationFrame(update);
      };

      // Capture получает прокрутку страницы и вложенных контейнеров.
      window.addEventListener('scroll', schedule, {
        capture: true,
        passive: true
      });
      window.addEventListener('resize', schedule);
      window.visualViewport?.addEventListener('resize', schedule);
      window.visualViewport?.addEventListener('scroll', schedule);

      const observer = new ResizeObserver(schedule);

      // Загрузка строк, фильтры и сворачивание загрузки оборудования меняют layout.
      observer.observe(element);
      observer.observe(element.closest('main') ?? element);

      const appHeader = document.querySelector<HTMLElement>(
        '[data-tour-id="AppHeader"]'
      );

      // Перенос элементов верхней панели может менять её высоту без resize окна.
      if (appHeader) observer.observe(appHeader);

      const mutations = new MutationObserver(schedule);

      // После пустой выборки итоговая строка создаётся заново без смены контейнера.
      mutations.observe(element, { childList: true, subtree: true });
      schedule();

      onCleanup((): void => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        mutations.disconnect();
        element.classList.remove('production-task-viewport-footer');
        window.removeEventListener('scroll', schedule, true);
        window.removeEventListener('resize', schedule);
        window.visualViewport?.removeEventListener('resize', schedule);
        window.visualViewport?.removeEventListener('scroll', schedule);
        element
          .querySelector<HTMLTableElement>('.executive-table table')
          ?.tHead?.style.removeProperty('top');
        element
          .querySelector<HTMLElement>('.executive-table__row_result')
          ?.style.removeProperty('bottom');
        element
          .querySelector<HTMLElement>('.scroll-wrapper__track_horizont')
          ?.style.removeProperty('top');
      });
    },
    { flush: 'post', immediate: true }
  );

  // Очищаем подписки и при размонтировании, и при закрытии аккордеона.
  onScopeDispose(stop);
};
