import printJS from 'print-js';
import type {
  HtmlPrintConfiguration,
  SafePrintConfiguration
} from './interface';
import { filterPrintColumns } from './filter-print-columns';
import { printElementInPage } from './print-element-in-page';
import {
  filterHtmlTableColumns,
  getHtmlPrintColumns,
  getHtmlPrintColumnSelection
} from './html-table-columns';
import { waitForPrintImages } from './create-json-print-table';
import { showMessage } from '@/utils/helpers/show-message';

/**
 * Создаёт печатную копию без элементов, которые пользователь исключил.
 * Удаление надёжнее одного CSS-правила внутри служебного окна печати.
 */
const createFilteredHtmlClone = (
  printable: unknown,
  columnSelection?: ReadonlySet<string>,
  connectClone = true,
  filterUnmarkedColumns = false
): HTMLElement | null => {
  const source =
    printable instanceof HTMLElement
      ? printable
      : typeof printable === 'string'
        ? document.getElementById(printable)
        : null;

  if (!source || (connectClone && !source.parentNode)) return null;

  const clone = source.cloneNode(true) as HTMLElement;

  if (!columnSelection && filterUnmarkedColumns) {
    // Считываем индексы до удаления no-print, иначе оставшиеся ячейки сдвинутся.
    columnSelection = new Set(Object.keys(getHtmlPrintColumns(clone)));
  }

  if (columnSelection) {
    if (
      Array.from(columnSelection).some(
        field =>
          field.startsWith('print-table-') || field.startsWith('print-field-')
      )
    ) {
      filterHtmlTableColumns(clone, columnSelection);
    } else {
      // Итоги объединяют несколько столбцов: вычисляем их colspan по исходной шапке.
      filterHtmlTableColumns(
        clone,
        getHtmlPrintColumnSelection(clone, columnSelection),
        true
      );
      filterPrintColumns(clone, columnSelection);
    }
  }

  clone
    .querySelectorAll<HTMLElement>('.no-print')
    .forEach(element => element.remove());

  // Снимаем только оформление выбора, прежде чем PrintJS считает стили копии.
  clone
    .querySelectorAll<HTMLElement>(
      '.selected-th, .assembly__table-checked, .excel-export-column-selected, [data-column-choice], [data-column-choice-selected]'
    )
    .forEach(element => {
      element.classList.remove('selected-th');
      element.classList.remove('assembly__table-checked');
      element.classList.remove('excel-export-column-selected');
      element.removeAttribute('data-column-choice');
      element.removeAttribute('data-column-choice-selected');
    });

  // У старых Excel-таблиц отдельные классы подсветки, также не относящиеся к отчёту.
  clone.querySelectorAll<HTMLElement>('th').forEach(element => {
    Array.from(element.classList)
      .filter(name => /(?:__table-th_selected|__th_selected)$/.test(name))
      .forEach(name => element.classList.remove(name));
  });

  // PrintJS считывает вычисленные стили синхронно, поэтому копия должна на
  // короткое время находиться рядом с исходным элементом в том же контексте.
  if (connectClone) source.parentNode?.insertBefore(clone, source.nextSibling);

  return clone;
};

/** Печатает выбранные HTML-столбцы без обхода вычисленных стилей и бесконечного ожидания файлов. */
export const printTableSafely = async (
  configuration: SafePrintConfiguration
): Promise<void> => {
  const printable = createFilteredHtmlClone(
    configuration.printable,
    configuration.columnSelection,
    false,
    true
  );

  if (!printable) throw new Error('Не найдена таблица для печати.');

  const ignoredIds =
    typeof configuration.ignoreElements === 'string'
      ? [configuration.ignoreElements]
      : configuration.ignoreElements ?? [];

  ignoredIds.forEach(id => {
    printable.querySelectorAll<HTMLElement>('[id]').forEach(element => {
      if (element.id === id) element.remove();
    });
  });

  let printDocument = printable;

  // Берём заголовки из текущей страницы, сохраняя подписи и scoped-стили.
  // Они добавляются после фильтрации, поэтому не сдвигают индексы столбцов.
  if (configuration.contextSelectors?.length) {
    const context = document.createElement('header');
    context.className = 'print-table-context';

    configuration.contextSelectors.forEach(selector => {
      // Один селектор может описывать несколько строк: ресурс и его операции.
      document.querySelectorAll<HTMLElement>(selector).forEach(source => {
        if (source.closest('.no-print')) return;

        const clone = source.cloneNode(true) as HTMLElement;
        clone
          .querySelectorAll('.no-print')
          .forEach(element => element.remove());
        context.append(clone);
      });
    });

    if (context.childElementCount) {
      // Обёртка сохраняет валидную разметку, даже если исходный элемент сам table.
      printDocument = document.createElement('div');
      printDocument.append(context, printable);
    }
  }

  // Копия ещё не подключена к странице: lazy-loading не должен задержать выбранные картинки.
  printDocument.querySelectorAll('img').forEach(image => {
    image.loading = 'eager';
  });
  configuration.onLoadingStart?.();

  await waitForPrintImages(printDocument);

  printElementInPage({
    printable: printDocument,
    documentTitle: configuration.documentTitle ?? document.title,
    style: `@media print {
        @page { size: A4 landscape; margin: 8mm; }
        #in-page-print-host { font-size: ${configuration.font_size ?? '10pt'}; }
        #in-page-print-host, #in-page-print-host * { max-height: none !important; overflow: visible !important; }
        #in-page-print-host div, #in-page-print-host main, #in-page-print-host section { height: auto !important; }
        #in-page-print-host .scroll-wrapper__slot { width: auto !important; height: auto !important; }
        #in-page-print-host table { border-collapse: collapse; width: 100% !important; max-width: 100% !important; }
        #in-page-print-host th, #in-page-print-host td { white-space: normal !important; overflow-wrap: anywhere; }
        #in-page-print-host th { background: transparent !important; color: #000 !important; }
        #in-page-print-host .print-table-context { display: flex; flex-direction: column; gap: 15px; margin-bottom: 15px; break-inside: avoid; break-after: avoid; }
      }\n${configuration.style ?? ''}`,
    onLoadingEnd: configuration.onLoadingEnd,
    onPrintDialogClose: configuration.onPrintDialogClose,
    onUnsupported:
      configuration.onUnsupported ??
      ((): void => {
        showMessage(
          '',
          'Этот встроенный браузер не поддерживает системную печать. Откройте страницу в Chrome или Edge.',
          'e'
        );
      }),
    onError: configuration.onError
  });
};

/**
 * Opens HTML printing and restores focus to the application after the native
 * print dialog closes. PrintJS otherwise waits for a later window focus event,
 * which can leave the interface focused on its hidden iframe.
 */
export const printSafely = (configuration: SafePrintConfiguration): void => {
  // Оптимизированный путь включается только для явно переведённых HTML-страниц.
  if (configuration.inCurrentWindow && configuration.type === 'html') {
    const printable = createFilteredHtmlClone(
      configuration.printable,
      configuration.columnSelection,
      false
    );

    if (!printable) {
      const error = new Error('Не найдена таблица для печати.');

      if (configuration.onError) configuration.onError(error);
      else throw error;

      return;
    }

    configuration.onLoadingStart?.();
    printElementInPage({
      printable,
      documentTitle: configuration.documentTitle ?? document.title,
      style: configuration.style ?? '',
      onLoadingEnd: configuration.onLoadingEnd,
      onPrintDialogClose: configuration.onPrintDialogClose,
      onUnsupported: configuration.onUnsupported,
      onError: configuration.onError
    });

    return;
  }

  const frameId = configuration.frameId ?? 'printJS';
  const previouslyFocusedElement =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const { columnSelection, ...printConfiguration } = configuration;
  const { onError, onLoadingEnd, onPrintDialogClose } = printConfiguration;
  let isInterfaceRestored = false;
  let isDialogCloseHandled = false;
  let didWindowLoseFocus = false;

  const handleWindowBlur = (): void => {
    didWindowLoseFocus = true;
  };

  const restoreInterface = (): void => {
    if (isInterfaceRestored) return;

    isInterfaceRestored = true;
    window.removeEventListener('blur', handleWindowBlur);
    window.removeEventListener('focus', handleWindowFocus);
    window.removeEventListener('afterprint', handleDialogClose);
    document.getElementById(frameId)?.remove();
    window.focus();

    if (previouslyFocusedElement?.isConnected) {
      previouslyFocusedElement.focus({ preventScroll: true });
    }
  };

  const handleDialogClose = (): void => {
    restoreInterface();

    if (isDialogCloseHandled) return;

    isDialogCloseHandled = true;
    onPrintDialogClose?.();
  };

  function handleWindowFocus(): void {
    if (didWindowLoseFocus) handleDialogClose();
  }

  window.addEventListener('blur', handleWindowBlur);
  window.addEventListener('focus', handleWindowFocus);
  window.addEventListener('afterprint', handleDialogClose, { once: true });

  const filteredHtmlClone =
    configuration.type === 'html'
      ? createFilteredHtmlClone(configuration.printable, columnSelection)
      : null;

  try {
    printJS({
      ...printConfiguration,
      printable: filteredHtmlClone ?? configuration.printable,
      frameId,
      onLoadingEnd: (): void => {
        onLoadingEnd?.();
      },
      onPrintDialogClose: handleDialogClose,
      onError: (error: unknown, request?: XMLHttpRequest): void => {
        restoreInterface();

        if (onError) {
          onError(error, request);
          return;
        }

        throw error;
      }
    });

    const printFrame = document.getElementById(frameId);

    if (printFrame instanceof HTMLIFrameElement) {
      printFrame.contentWindow?.addEventListener(
        'afterprint',
        handleDialogClose,
        {
          once: true
        }
      );
    }
  } catch (error: unknown) {
    restoreInterface();
    throw error;
  } finally {
    // К этому моменту PrintJS уже создал собственную печатную копию.
    filteredHtmlClone?.remove();
  }
};

/** Prints an HTML element using the common safe print lifecycle. */
export const printHtmlSafely = (
  configuration: HtmlPrintConfiguration
): void => {
  printSafely({
    ...configuration,
    type: 'html'
  });
};
