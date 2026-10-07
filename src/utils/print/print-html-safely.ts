import printJS from 'print-js';
import type {
  HtmlPrintConfiguration,
  SafePrintConfiguration
} from './interface';
import { filterPrintColumns } from './filter-print-columns';

/**
 * Создаёт печатную копию без элементов, которые пользователь исключил.
 * Удаление надёжнее одного CSS-правила внутри служебного окна печати.
 */
const createFilteredHtmlClone = (
  printable: unknown,
  columnSelection?: ReadonlySet<string>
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
      '.selected-th, [data-column-choice], [data-column-choice-selected]'
    )
    .forEach(element => {
      element.classList.remove('selected-th');
      element.removeAttribute('data-column-choice');
      element.removeAttribute('data-column-choice-selected');
    });

  // PrintJS считывает вычисленные стили синхронно, поэтому копия должна на
  // короткое время находиться рядом с исходным элементом в том же контексте.
  source.parentNode.insertBefore(clone, source.nextSibling);

  return clone;
};

/**
 * Opens HTML printing and restores focus to the application after the native
 * print dialog closes. PrintJS otherwise waits for a later window focus event,
 * which can leave the interface focused on its hidden iframe.
 */
export const printSafely = (configuration: SafePrintConfiguration): void => {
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
