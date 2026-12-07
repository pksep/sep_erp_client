import { onScopeDispose, useId, watch, type Ref } from 'vue';
import { observeElementResize } from '@/utils/observers/shared-element-observers';
import type { IViewportTableCopy } from '../interface/viewport-table-copy';
import { createViewportTableCopy } from './viewport-table-copy';
import './viewport-table-result.css';

/** Закрепляет копии шапки и итогов нативным sticky без пересчёта отступов при скролле страницы. */
export const useViewportTableResult = (
  container: Readonly<Ref<HTMLElement | null>>
): void => {
  const ownerId = useId();

  const stop = watch(
    container,
    (element, _previous, onCleanup): void => {
      const page = element?.closest('main');

      if (!element || !page) return;

      const layer = document.createElement('div');
      const headRegion = document.createElement('div');
      const headSticky = document.createElement('div');
      const bottomSticky = document.createElement('div');
      let viewport: HTMLElement | null = null;
      let table: HTMLTableElement | null = null;
      let header: IViewportTableCopy | null = null;
      let result: IViewportTableCopy | null = null;
      let track: IViewportTableCopy | null = null;
      let frame = 0;
      let horizontalClip = 0;
      let intersection: IntersectionObserver | null = null;
      let intersectionMargin = '';
      let observedParts: HTMLElement[] = [];
      let stopPartResize: Array<() => void> = [];
      const originalVisible = new Map<HTMLElement, boolean>();

      layer.className = 'production-task-viewport-layer no-print';
      layer.dataset.viewportTableOwner = ownerId;
      element.dataset.viewportTableOwner = ownerId;
      headRegion.className = 'production-task-viewport-head-region';
      headSticky.className = 'production-task-viewport-head';
      bottomSticky.className = 'production-task-viewport-bottom';
      headRegion.append(headSticky);
      layer.append(headRegion, bottomSticky);
      // Tab проходит через закреплённый поиск до строк таблицы, как и в оригинале.
      page.prepend(layer);
      element.classList.add('production-task-viewport-footer');

      /** Показывает копии только пока оригиналы закрыты краем экрана или scrollport. */
      const updateVisibility = (): void => {
        header?.setVisible(!originalVisible.get(header.source));
        const showBottom = Boolean(
          (result && !originalVisible.get(result.source)) ||
            (track && !originalVisible.get(track.source))
        );

        result?.setVisible(showBottom);
        track?.setVisible(showBottom);
      };

      /** Синхронизирует горизонтальное движение сразу в событии, без дополнительного кадра. */
      const syncScroll = (): void => {
        if (!viewport) return;

        const left = viewport.scrollLeft + horizontalClip;
        header?.syncScroll(left);
        result?.syncScroll(left);
        const thumb = track?.element.querySelector<HTMLElement>(
          '.scroll-wrapper__bar'
        );

        if (thumb && track) {
          const width = track.source.clientWidth;
          const ratio = viewport.clientWidth / viewport.scrollWidth;
          thumb.style.width = `${width * ratio}px`;
          thumb.style.left = `${(width * (1 - ratio) * viewport.scrollLeft) / Math.max(1, viewport.scrollWidth - viewport.clientWidth)}px`;
        }
      };

      /** Обновляет геометрию только после изменения данных, размеров или вложенного скролла. */
      const refresh = (): void => {
        frame = 0;
        viewport = element.querySelector<HTMLElement>(
          '.executive-table .scroll-wrapper__slot'
        );
        const nextTable =
          viewport?.querySelector<HTMLTableElement>('table') ?? null;
        const root = viewport?.closest<HTMLElement>('.executive-table');

        if (!viewport || !nextTable || !root) {
          layer.hidden = true;
          return;
        }

        layer.hidden = false;
        const headSource = nextTable.tHead;
        const resultSource = nextTable.querySelector<HTMLElement>(
          '.executive-table__row_result'
        );
        const trackSource =
          viewport.parentElement?.querySelector<HTMLElement>(
            ':scope > .scroll-wrapper__track_horizont'
          ) ?? null;
        const changed =
          table !== nextTable ||
          (header?.source ?? null) !== headSource ||
          (result?.source ?? null) !== resultSource ||
          (track?.source ?? null) !== trackSource;
        table = nextTable;

        if (changed) {
          header?.dispose();
          result?.dispose();
          track?.dispose();
          header = headSource
            ? createViewportTableCopy(headSource, root, table, schedule)
            : null;
          result = resultSource
            ? createViewportTableCopy(resultSource, root, table, schedule)
            : null;
          track = trackSource
            ? createViewportTableCopy(trackSource, root, null, schedule)
            : null;
          headSticky.replaceChildren(...(header ? [header.element] : []));
          bottomSticky.replaceChildren(
            ...[result?.element, track?.element].filter(
              (node): node is HTMLDivElement => Boolean(node)
            )
          );
          stopPartResize.forEach(stopResize => stopResize());
          stopPartResize = [viewport, table, headSource, resultSource]
            .filter((node): node is HTMLElement => Boolean(node))
            .map(node => observeElementResize(node, schedule));
        } else {
          header?.refresh();
          result?.refresh();
          track?.refresh();
        }

        const bounds = viewport.getBoundingClientRect();
        const gap = trackSource
          ? parseFloat(getComputedStyle(trackSource.parentElement).rowGap) || 0
          : 0;
        const bottomHeight =
          (resultSource?.offsetHeight ?? 0) +
          (trackSource?.offsetHeight ?? 0) +
          (resultSource && trackSource ? gap : 0);
        let left = bounds.left + viewport.clientLeft;
        let right = left + viewport.clientWidth;
        let top = bounds.top + viewport.clientTop;
        let bottom =
          bounds.top +
          viewport.clientTop +
          viewport.clientHeight +
          (trackSource ? gap + trackSource.offsetHeight : 0);
        let parent = viewport.parentElement;

        // Слой расположен вне этих обёрток: учитываем только их реальную обрезку.
        while (parent && parent !== page) {
          const style = getComputedStyle(parent);
          const rect = parent.getBoundingClientRect();

          if (style.overflowY !== 'visible') {
            top = Math.max(top, rect.top + parent.clientTop);
            bottom = Math.min(
              bottom,
              rect.top + parent.clientTop + parent.clientHeight
            );
          }

          if (style.overflowX !== 'visible') {
            left = Math.max(left, rect.left + parent.clientLeft);
            right = Math.min(
              right,
              rect.left + parent.clientLeft + parent.clientWidth
            );
          }

          parent = parent.parentElement;
        }

        const context = layer.offsetParent;
        const contextRect = context?.getBoundingClientRect();
        const staticBody =
          context === document.body &&
          getComputedStyle(document.body).position === 'static';
        const originTop =
          staticBody || !contextRect
            ? -window.scrollY
            : contextRect.top +
              (context instanceof HTMLElement
                ? context.clientTop - context.scrollTop
                : 0);
        const originLeft =
          staticBody || !contextRect
            ? -window.scrollX
            : contextRect.left +
              (context instanceof HTMLElement
                ? context.clientLeft - context.scrollLeft
                : 0);
        horizontalClip = left - bounds.left - viewport.clientLeft;
        layer.style.top = `${top - originTop}px`;
        layer.style.left = `${left - originLeft}px`;
        layer.style.width = `${Math.max(0, right - left)}px`;
        layer.style.height = `${Math.max(0, bottom - top)}px`;
        layer.style.setProperty(
          '--viewport-table-bottom-height',
          `${bottomHeight}px`
        );
        layer.style.setProperty('--viewport-table-track-gap', `${gap}px`);
        const appHeader = document.querySelector<HTMLElement>(
          '[data-tour-id="AppHeader"]'
        );
        const headerHeight = appHeader?.getBoundingClientRect().height ?? 0;
        layer.style.setProperty(
          '--viewport-table-header-top',
          `${headerHeight}px`
        );
        syncScroll();

        const parts = [headSource, resultSource, trackSource].filter(
          (node): node is HTMLElement => Boolean(node)
        );
        const margin = `-${headerHeight}px 0px 0px 0px`;

        if (
          margin !== intersectionMargin ||
          parts.some((part, index) => part !== observedParts[index]) ||
          parts.length !== observedParts.length
        ) {
          intersection?.disconnect();
          originalVisible.clear();
          intersectionMargin = margin;
          observedParts = parts;
          intersection = new IntersectionObserver(
            entries => {
              for (const entry of entries) {
                // Горизонтальная обрезка широкой таблицы не скрывает её вертикальную шапку.
                originalVisible.set(
                  entry.target as HTMLElement,
                  entry.intersectionRect.height >=
                    entry.boundingClientRect.height - 0.5 &&
                    entry.intersectionRect.width > 0
                );
              }

              updateVisibility();
            },
            {
              rootMargin: margin,
              threshold: Array.from({ length: 101 }, (_, index) => index / 100)
            }
          );

          for (const part of parts) {
            const rect = part.getBoundingClientRect();
            originalVisible.set(
              part,
              rect.top >= Math.max(top, headerHeight) &&
                rect.bottom <= Math.min(bottom, window.innerHeight)
            );
            intersection.observe(part);
          }
        }

        updateVisibility();
      };

      /** Объединяет изменения структуры и размеров; прокрутка страницы сюда не попадает. */
      const schedule = (): void => {
        if (!frame) frame = requestAnimationFrame(refresh);
      };

      /** Обрабатывает только движение внутри самой таблицы и её локальных обёрток. */
      const onScroll = (event: Event): void => {
        if (event.target === viewport) syncScroll();
        else if (
          event.target instanceof HTMLElement &&
          event.target !== document.scrollingElement &&
          viewport &&
          event.target.contains(viewport)
        )
          schedule();
        else header?.hideHints();
      };

      const mutations = new MutationObserver(records => {
        if (
          records.some(
            record =>
              record.type === 'childList' ||
              record.type === 'characterData' ||
              header?.source.contains(record.target) ||
              result?.source.contains(record.target) ||
              (record.target instanceof Element &&
                Boolean(record.target.closest('colgroup')))
          )
        )
          schedule();
      });
      mutations.observe(element, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [
          'class',
          'style',
          'colspan',
          'rowspan',
          'disabled',
          'aria-sort'
        ]
      });
      const stopPageResize = observeElementResize(page, schedule);
      const stopContainerResize = observeElementResize(element, schedule);
      const appHeader = document.querySelector<HTMLElement>(
        '[data-tour-id="AppHeader"]'
      );
      const stopHeaderResize = appHeader
        ? observeElementResize(appHeader, schedule)
        : undefined;
      window.addEventListener('scroll', onScroll, {
        capture: true,
        passive: true
      });
      window.addEventListener('resize', schedule);
      schedule();

      onCleanup((): void => {
        cancelAnimationFrame(frame);
        mutations.disconnect();
        intersection?.disconnect();
        stopPartResize.forEach(stopResize => stopResize());
        stopPageResize();
        stopContainerResize();
        stopHeaderResize?.();
        window.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', schedule);
        header?.dispose();
        result?.dispose();
        track?.dispose();
        layer.remove();
        element.classList.remove('production-task-viewport-footer');
        delete element.dataset.viewportTableOwner;
      });
    },
    { flush: 'post', immediate: true }
  );

  onScopeDispose(stop);
};
