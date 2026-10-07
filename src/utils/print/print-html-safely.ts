import printJS from 'print-js';
import type {
  HtmlPrintConfiguration,
  SafePrintConfiguration
} from './interface';
import { filterPrintColumns } from './filter-print-columns';
import { printElementInPage } from './print-element-in-page';

/**
 * Создаёт печатную копию без элементов, которые пользователь исключил.
 * Удаление надёжнее одного CSS-правила внутри служебного окна печати.
 */
const createFilteredHtmlClone = (
  printable: unknown,
  columnSelection?: ReadonlySet<string>,
  connectClone = true
): HTMLElement | null => {
  const source =
    printable instanceof HTMLElement
      ? printable
      : typeof printable === 'string'
        ? document.getElementById(printable)
        : null;

  if (!source?.parentNode) return null;

  const clone = source.cloneNode(true) as HTMLElement;

  if (columnSelection) filterPrintColumns(clone, columnSelection);

  clone
    .querySelectorAll<HTMLElement>('.no-print')
    .forEach(element => element.remove());

  // Снимаем только оформление выбора, прежде чем PrintJS считает стили копии.
  clone
    .querySelectorAll<HTMLElement>(
      '.selected-th, .assembly__table-checked, [data-column-choice], [data-column-choice-selected]'
    )
    .forEach(element => {
      element.classList.remove('selected-th');
      element.classList.remove('assembly__table-checked');
      element.removeAttribute('data-column-choice');
      element.removeAttribute('data-column-choice-selected');
    });

  // PrintJS считывает вычисленные стили синхронно, поэтому копия должна на
  // короткое время находиться рядом с исходным элементом в том же контексте.
  if (connectClone) source.parentNode.insertBefore(clone, source.nextSibling);

  return clone;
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
