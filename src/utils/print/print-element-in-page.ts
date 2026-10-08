import type { PrintElementInPageConfiguration } from './interface';

const PRINT_HOST_ID = 'in-page-print-host';
const PRINT_STYLE_ID = 'in-page-print-style';

/**
 * Печатает подготовленный элемент из текущего окна браузера.
 * Верхнеуровневый window.print надёжнее скрытого iframe в webview и браузерах.
 */
export const printElementInPage = (
  configuration: PrintElementInPageConfiguration
): void => {
  document.getElementById(PRINT_HOST_ID)?.remove();
  document.getElementById(PRINT_STYLE_ID)?.remove();
  document.getElementById('printJS')?.remove();

  const previouslyFocusedElement =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const previousTitle = document.title;
  const host = document.createElement('div');
  const style = document.createElement('style');
  let isCleanedUp = false;
  let printStarted = false;
  let printFinished = false;
  let cleanupTimer: number | null = null;

  /** Фиксирует начало печати до закрытия системного диалога. */
  const handleBeforePrint = (): void => {
    printStarted = true;
  };

  /** Возвращает исходный документ после завершения или отмены печати. */
  const handleAfterPrint = (): void => {
    printFinished = true;
    cleanup();
  };

  /** Освобождает временную разметку и восстанавливает фокус ровно один раз. */
  const cleanup = (): void => {
    if (isCleanedUp) return;

    isCleanedUp = true;

    if (cleanupTimer !== null) window.clearTimeout(cleanupTimer);

    window.removeEventListener('beforeprint', handleBeforePrint);
    window.removeEventListener('afterprint', handleAfterPrint);
    host.remove();
    style.remove();
    document.title = previousTitle;

    if (previouslyFocusedElement?.isConnected) {
      previouslyFocusedElement.focus({ preventScroll: true });
    }

    configuration.onPrintDialogClose?.();
  };

  host.id = PRINT_HOST_ID;
  host.setAttribute('aria-hidden', 'true');
  host.append(configuration.printable);

  style.id = PRINT_STYLE_ID;
  style.textContent = `
    #${PRINT_HOST_ID} {
      display: none !important;
    }

    @media print {
      body > *:not(#${PRINT_HOST_ID}) {
        display: none !important;
      }

      body > #${PRINT_HOST_ID} {
        display: block !important;
      }
    }

    ${configuration.style}
  `;

  document.body.append(host);
  document.head.append(style);
  document.title = configuration.documentTitle;
  window.addEventListener('beforeprint', handleBeforePrint, { once: true });
  window.addEventListener('afterprint', handleAfterPrint, { once: true });

  try {
    configuration.onLoadingEnd?.();

    const printStartedAt = performance.now();

    window.print();

    const printDuration = performance.now() - printStartedAt;

    if (printFinished && printDuration < 250) {
      configuration.onUnsupported?.();
    } else if (!isCleanedUp && !printStarted) {
      cleanupTimer = window.setTimeout(() => {
        cleanup();
        configuration.onUnsupported?.();
      }, 500);
    } else if (!isCleanedUp) {
      cleanupTimer = window.setTimeout(cleanup, 5000);
    }
  } catch (error: unknown) {
    cleanup();

    if (configuration.onError) {
      configuration.onError(error);
      return;
    }

    throw error;
  }
};
