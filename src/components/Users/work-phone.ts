import {
  EnumRequisitesUserType,
  type RequisiteUserZodType
} from '@pksep/zod-shared';

export const WORK_PHONE_KEY = 'workPhone';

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

/** Форматирует полный номер и возвращает null для некорректного ввода. */
export const formatWorkPhone = (value: string): string | null => {
  const phone = value.replace(/[\s()-]/g, '');
  if (!phone) return value.trim() ? null : '';

  // Принимаем российский номер с +7, с 7 или 8 и без кода страны.
  const russian = /^(?:\+7|[78])?(\d{10})$/.exec(phone)?.[1];
  if (russian) {
    return `+7 (${russian.slice(0, 3)}) ${russian.slice(3, 6)}-${russian.slice(6, 8)}-${russian.slice(8)}`;
  }

  // Остальные номера сохраняются с международным префиксом.
  return /^\+(?!7)[1-9]\d{6,14}$/.test(phone) ? phone : null;
};
