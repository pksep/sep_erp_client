import {
  EnumRequisitesUserType,
  type RequisiteUserZodType
} from '@pksep/zod-shared';

export const WORK_PHONE_KEY = 'workPhone';

/** Извлекает цифры без знаков форматирования. */
const digitsOf = (value: string): string => value.replace(/\D/g, '');

/** Добавляет разделитель, когда появляется первая цифра следующей группы. */
const maskRussianPhone = (digits: string): string => {
  if (!digits) return '+7';

  let result = `+7 (${digits.slice(0, 3)}`;
  if (digits.length > 3) result += `) ${digits.slice(3, 6)}`;
  if (digits.length > 6) result += `-${digits.slice(6, 8)}`;
  if (digits.length > 8) result += `-${digits.slice(8)}`;

  return result;
};

/** Находит рабочий телефон среди сохранённых контактных данных. */
export const findWorkPhone = (
  requisites?: RequisiteUserZodType[] | null
): RequisiteUserZodType | undefined => {
  // Метка отличает рабочий телефон от основного и дополнительных номеров.
  return requisites?.find(
    ({ title }) =>
      title.type === EnumRequisitesUserType.phone &&
      title.value === WORK_PHONE_KEY
  );
};

/** Форматирует черновик номера во время ввода или вставки. */
export const maskWorkPhoneDraft = (value: string): string => {
  const international = value.trimStart().startsWith('+');
  const digits = digitsOf(value);
  if (!digits) return international ? '+' : '';

  if (international) {
    return digits.startsWith('7')
      ? maskRussianPhone(digits.slice(1))
      : `+${digits}`;
  }

  // Полный номер из десяти цифр может начинаться на 7 или 8 без кода страны.
  const hasPrefix = digits.length !== 10 && /^[78]/.test(digits);
  return maskRussianPhone(hasPrefix ? digits.slice(1) : digits);
};

/** Применяет маску до обновления YInput и сохраняет положение курсора. */
export const maskWorkPhoneInput = (event: Event, previous: string): void => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  if (event instanceof InputEvent && event.isComposing) return;

  let value = input.value;
  let caret = input.selectionStart ?? value.length;
  const inputType = event instanceof InputEvent ? event.inputType : '';

  // Если удалён только разделитель, удаляем цифру слева или справа от курсора.
  if (digitsOf(value) === digitsOf(previous)) {
    const backward = inputType === 'deleteContentBackward';
    const adjacent = backward
      ? value.slice(0, caret).search(/\d\D*$/)
      : value.slice(caret).search(/\d/);
    if ((backward || inputType === 'deleteContentForward') && adjacent >= 0) {
      const index = backward ? adjacent : caret + adjacent;
      // Знаки вокруг кода страны не должны удалять сам префикс +7.
      if (!previous.startsWith('+7') || index > 1) {
        value = value.slice(0, index) + value.slice(index + 1);
        if (backward) caret = index;
      }
    }
  }

  const formatted = maskWorkPhoneDraft(value);
  const maxDigits = formatted.startsWith('+7') ? 11 : 15;
  if (digitsOf(formatted).length > maxDigits) {
    // Сохраняем номер целиком, если новая вставка не помещается в маску.
    input.value = previous;
    const restoredCaret = Math.min(caret, previous.length);
    input.setSelectionRange(restoredCaret, restoredCaret);
    return;
  }
  if (formatted === input.value) return;

  const addedDigits = Math.max(
    0,
    digitsOf(formatted).length - digitsOf(value).length
  );
  let remaining = digitsOf(value.slice(0, caret)).length + addedDigits;
  let nextCaret = 0;
  // Позицию определяют цифры слева, даже когда маска добавляет знаки.
  while (remaining > 0 && nextCaret < formatted.length) {
    if (/\d/.test(formatted[nextCaret])) remaining -= 1;
    nextCaret += 1;
  }

  input.value = formatted;
  if (caret === value.length) nextCaret = formatted.length;
  input.setSelectionRange(nextCaret, nextCaret);
};

/** Форматирует полный номер и возвращает null для некорректного ввода. */
export const formatWorkPhone = (value: string): string | null => {
  const phone = value.replace(/[\s()-]/g, '');
  if (!phone) return value.trim() ? null : '';

  // Принимаем российский номер с +7, с 7 или 8 и без кода страны.
  const russian = /^(?:\+7|[78])?(\d{10})$/.exec(phone)?.[1];
  if (russian) return maskRussianPhone(russian);

  // Остальные номера сохраняются с международным префиксом.
  return /^\+(?!7)[1-9]\d{6,14}$/.test(phone) ? phone : null;
};
