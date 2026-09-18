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

  const restoreInterface = (): void => {
    if (isInterfaceRestored) return;

    isInterfaceRestored = true;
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

  try {
    printJS({
      ...configuration,
      frameId,
      onLoadingEnd: (): void => {
        try {
          onLoadingEnd?.();
        } finally {
          handleDialogClose();
        }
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
