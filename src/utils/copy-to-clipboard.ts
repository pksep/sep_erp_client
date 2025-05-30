import i18n from '@/langs/config';
import { showMessage } from '@/utils';

/**
 * Функция копирования текста в буфер обмена
 * @param {string} value Значение для копирования
 * @param {string} element Название копируемого элемента
 * @param {strign} message Сообщения копируемого элемента
 *
 * @example
 * ```ts
 * copyToClipboard('Копируемый текст', 'Наименование', 'было скопировано')
 * ```
 */
export const copyToClipboard = async (
  value: string,
  element?: string,
  message?: string
): Promise<void> => {
  const t = i18n.global.t;

  if (navigator.clipboard) {
    // копируем текст в буфер обмена
    await navigator.clipboard.writeText(value);

    // Назначаем текст для сообщения
    // Если не передан, то используем текст по умолчанию
    const item = element || t('functions.copyToClipboard.element');
    const msg = message || t('functions.copyToClipboard.message');

    showMessage('', `${item} ${msg}`, 'i');
  } else {
    showMessage('', t('functions.copyToClipboard.error'), 'e');
  }
};
