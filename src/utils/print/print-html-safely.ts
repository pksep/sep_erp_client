import printJS from 'print-js';

type SafePrintConfiguration = printJS.Configuration;

type HtmlPrintConfiguration = Omit<SafePrintConfiguration, 'type'>;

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
  const { onError, onLoadingEnd, onPrintDialogClose } = configuration;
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

  try {
    printJS({
      ...configuration,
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
