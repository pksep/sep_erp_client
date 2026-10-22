import type { CrmDraft, CrmModuleDefinition } from '@pksep/crm-contracts';
import type { CrmFormErrors } from '../interface/crm-form';

/** Создаёт отдельный черновик с наблюдавшимися default и текущим ERP-владельцем. */
export function createFormDraft(
  module: CrmModuleDefinition,
  currentUserId: string,
  values: CrmDraft = {}
): CrmDraft {
  const draft: CrmDraft = {};

  for (const field of module.fields) {
    draft[field.name] =
      values[field.name] ??
      (field.defaultValue === '$currentUser'
        ? currentUserId
        : field.defaultValue);
  }

  return draft;
}

/** Проверяет только подтверждённую обязательность; серверные правила не подменяет. */
export function checkRequiredFields(
  module: CrmModuleDefinition,
  draft: CrmDraft
): CrmFormErrors {
  const errors: CrmFormErrors = {};

  for (const field of module.fields) {
    const value = draft[field.name];

    if (
      field.required &&
      (value === undefined || (typeof value === 'string' && !value.trim()))
    ) {
      errors[field.name] = `Заполните поле «${field.label}»`;
    }
  }

  return errors;
}
