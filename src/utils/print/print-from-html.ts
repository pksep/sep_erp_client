import changeStyleProperties from '@/utils/changeStyleProperties';
import { TChangeStyleProperties } from '@/utils/changeStyleProperties/interface';
import printJS from 'print-js';

export const printFromHtml = (
  html: HTMLElement | string,
  options?: {
    changesStyles?: Record<string, TChangeStyleProperties<string>>;
  }
): void => {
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
  container.appendChild(cloned);
  document.body.appendChild(container);

  // Инициализируем изменения стилей
  initChangesStyles(container, options?.changesStyles);

  // функция для очистки dom дерева от лишнего элемента после печати
  const clearFunction = () => {
    document.body.removeChild(container);
  };

  // Печатаем содержимое контейнера
  printJS({
    printable: 'print-container',
    type: 'html',
    targetStyles: ['*'],
    onLoadingEnd: clearFunction
  });
};

/**
 * Инициализация изменений стилей для элементов внутри root
 * @param {HTMLElement} root
 * @param {Record<string, TChangeStyleProperties<string>>} changes
 */
const initChangesStyles = (
  root: HTMLElement,
  changes?: Record<string, TChangeStyleProperties<string>>
) => {
  const changesStyles = changes || {};

  // Дефолтные изменения стилей для печати прокручиваемых элементов
  // в частности table
  changesStyles['.scroll-wrapper__slot'] = {
    'max-height': 'none',
    overflow: 'visible'
  };

  changeStyles(root, changesStyles);
};

/**
 * Выполняем изменения стилей для переданных селекторов внутри root по переданным функциям
 * @param {HTMLElement} root
 * @param {Record<string, TChangeStyleProperties<string>>} changesStyles
 */
const changeStyles = (
  root: HTMLElement,
  changesStyles: Record<string, TChangeStyleProperties<string>>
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
