import {
  crmCatalog,
  crmDealInputSchema,
  crmLeadInputSchema,
  type CrmDraft,
  type CrmDraftValue,
  type CrmModuleDefinition,
  type CrmRecord,
  type CrmRecordData,
  type CrmRecordKind
} from '@pksep/crm-contracts';
import type { CrmFormErrors } from '../interface/crm-form';

export class CrmFormInputError extends Error {
  constructor(readonly fields: CrmFormErrors) {
    super('Проверьте поля формы');
  }
}

/** Общие схемы могут загружаться отдельным пакетом; ошибки не зависят от экземпляра Zod. */
function validateRecordInput(
  kind: CrmRecordKind,
  input: unknown
): CrmRecordData {
  const result =
    kind === 'deal'
      ? crmDealInputSchema.safeParse(input)
      : crmLeadInputSchema.safeParse(input);
  if (!result.success) {
    const fields: CrmFormErrors = {};
    for (const issue of result.error.issues)
      fields[String(issue.path[0])] = issue.message;
    throw new CrmFormInputError(fields);
  }

  return result.data;
}

/** Адаптирует поля исходной формы к согласованным атрибутам ERP. */
export function recordFormDefinition(kind: CrmRecordKind): CrmModuleDefinition {
  const source = crmCatalog.modules.find(
    module => module.id === (kind === 'deal' ? 'Potentials' : 'Leads')
  );
  if (!source) throw new Error('Форма CRM не найдена');
  const fields = source.fields.map(field => ({
    ...field,
    ...(field.name === 'campaignid' && kind === 'deal'
      ? { name: 'companyId', label: 'Компания' }
      : {}),
    ...(field.name === 'spcompany' && kind === 'deal'
      ? {
          name: 'legalCompanyId',
          type: 'reference' as const,
          defaultValue: '',
          options: undefined
        }
      : {}),
    ...(['firstname', 'lane'].includes(field.name) && kind === 'lead'
      ? { type: 'string' as const }
      : {}),
    ...(field.name === 'salutationtype' && kind === 'lead'
      ? { label: 'Обращение' }
      : {})
  }));
  if (kind === 'deal') {
    fields.push({
      name: 'invoiceNumber',
      label: 'Номер счёта',
      section: 'Информация',
      type: 'string',
      required: false,
      quickCreate: false,
      massEditable: false,
      defaultValue: '',
      readOnly: false,
      disabled: false
    });
  }

  return { ...source, fields };
}

/** Копирует в форму только скалярные поля; связи остаются в редакторе ERP. */
export function recordDraft(record: CrmRecord | null): CrmDraft {
  const values: CrmDraft = {};
  for (const [key, value] of Object.entries(record?.data || {})) {
    if (!Array.isArray(value))
      values[key] = typeof value === 'number' ? String(value) : value;
  }

  return values;
}

/** Принимает исходный формат даты и календарный ISO без изменения дня. */
export function normalizeRecordDate(value: CrmDraftValue): string {
  const text = String(value);
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(text);

  return match ? `${match[3]}-${match[2]}-${match[1]}` : text;
}

/** Проверяет весь ввод общим контрактом перед отправкой; сервер проверяет его повторно. */
export function recordInput(
  kind: CrmRecordKind,
  draft: CrmDraft,
  productIds: number[] = [],
  documentIds: number[] = []
): CrmRecordData {
  const data = { ...draft };
  if (kind === 'deal') {
    data.cf_935 = normalizeRecordDate(data.cf_935);
    data.cf_937 = normalizeRecordDate(data.cf_937);
    // Запятая в русскоязычном денежном вводе означает десятичный разделитель.
    data.amount = String(data.amount ?? '').replace(',', '.');
    data.forecast_amount = String(data.forecast_amount ?? '').replace(',', '.');

    return validateRecordInput(kind, { ...data, productIds, documentIds });
  }

  return validateRecordInput(kind, data);
}

/** Печатает сумму без округления больших десятичных значений в Number. */
export function formatCrmAmount(value: unknown): string {
  if (value === undefined || value === null || value === '') return '—';
  const [integer, fraction] = String(value).split('.');
  const decimal = fraction?.replace(/0+$/, '');

  return `${integer.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${decimal ? `,${decimal}` : ''}`;
}

/** Объединяет фамилию и исходное поле имени/отчества только для отображения. */
export function recordTitle(record: CrmRecord): string {
  return record.kind === 'deal'
    ? String(record.data.potentialname)
    : [record.data.firstname, record.data.lastname].filter(Boolean).join(' ');
}
