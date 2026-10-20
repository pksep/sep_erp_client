import changeStyleProperties from '@/utils/changeStyleProperties';
import type {
  TPrinterChangesStyles,
  PrintFromHtmlOptions
} from '@/utils/print/interface';
import {
  printHtmlSafely,
  printTableSafely
} from '@/utils/print/print-html-safely';
/**
 * Вызывает печать переданного элемента
 * @param html печатуемый элемент
 * @param options параметры
 *
 * @example изменение стилей для печати
 * ```ts
 *  const changesStyles = {
 *    'th': {
 *      width: '100%'
 *    }
 *  }
 * ```
 * @returns
 */
export const printFromHtml = (
  html: HTMLElement | string,
  options?: PrintFromHtmlOptions
): void | Promise<void> => {
  // Получаем элемент для печати из строки или уже переданного элемента
  const element: HTMLElement | null = getHTMLElement(html);

  if (!element) {
    return;
  }

  // Клонируем элемент, чтобы не изменять оригинал
  const cloned = element.cloneNode(true);

  // создаем контейнер для печати с id
  const container = document.createElement('div');
  container.id = 'print-container';
  container.innerText = options?.documentTitle || '';
  container.appendChild(cloned);
  document.body.appendChild(container);

  // Инициализируем изменения стилей
  initChangesStyles(container, options?.changesStyles);

  if (options?.columnSelection) {
    return printTableSafely({
      type: 'html',
      printable: container,
      columnSelection: options.columnSelection,
      ignoreElements: options.ignoreElements,
      documentTitle: options.documentTitle,
      onLoadingEnd: (): void => container.remove(),
      onError: (error: unknown): void => {
        container.remove();
        throw error;
      }
    });
  }

  // функция для очистки dom дерева от лишнего элемента после печати
  const clearFunction = (): void => {
    document.body.removeChild(container);
  };

  // Получаем все исппользуемые стили
  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map(node => node.outerHTML)
    .join('\n');

  // Печатаем содержимое контейнера
  printHtmlSafely({
    printable: 'print-container',
    targetStyles: ['*'],
    ignoreElements: options?.ignoreElements,
    onLoadingEnd: clearFunction,
    documentTitle: options?.documentTitle,
    style: `

    ${styles}



    @media print {
        .no-print {
          display: none !important;
        }

        .static {
          position: static !important;
        }

        .td:last-child {
          border-right: 0.5px solid var(--border-table) !important;
        }

      }
    `
  });
};

/**
 * Инициализация изменений стилей для элементов внутри root
 * @param {HTMLElement} root
 * @param {TPrinterChangesStyles} changes
 */
const initChangesStyles = (
  root: HTMLElement,
  changes?: TPrinterChangesStyles
): void => {
  const changesStyles = changes || {};

  // Дефолтные изменения стилей для печати прокручиваемых элементов
  // в частности table
  changesStyles['.scroll-wrapper__slot'] = {
    // установка длины элемента переданного или по умолчанию 800pt
    width: changesStyles['.scroll-wrapper__slot']?.width || '800pt',
    'max-height': 'none',
    height: 'auto',
    overflow: 'visible'
  };

  changeStyles['.td:last-child'] = {
    'border-right': '0.5px solid var(--border-table)'
  };

  changeStyles['.no-print'] = {
    display: 'none !important'
  };

  changeStyles(root, changesStyles);
};

/**
 * Выполняем изменения стилей для переданных селекторов внутри root по переданным функциям
 * @param {HTMLElement} root
 * @param {TPrinterChangesStyles} changesStyles
 */
const changeStyles = (
  root: HTMLElement,
  changesStyles: TPrinterChangesStyles
): void => {
  const elementChanges = Object.entries(changesStyles);

  elementChanges.forEach(([selector, styles]) => {
    const elements = root.querySelectorAll(selector);

    if (elements.length === 0) return;

    elements.forEach(element => {
      if (!(element instanceof HTMLElement)) return;

      changeStyleProperties(styles, element);
    });
  });
};

/**
 * Получаем объект HTMLElement из строки или уже существующего элемента
 * @param {HTMLElement | string} html
 */
const getHTMLElement = (html: HTMLElement | string): HTMLElement | null => {
  if (html instanceof HTMLElement) {
    return html;
  }

  const element = document.querySelector(html);

  if (element) return element as HTMLElement;

  return null;
};
