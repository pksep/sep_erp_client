<template>
  <TaskDetailLayout
    data-testid="CrmRecordEditor-Window"
    :data-save-state="saveState"
    :disable-close-on-outside-click="busy || contentUploading"
    :expanded="expanded"
    :open="true"
    @unmount-close="close"
  >
    <template #header>
      <TaskDetailHeader
        data-testid="CrmRecordEditor"
        :can-duplicate="Boolean(record && access.create)"
        :can-share="Boolean(record)"
        :disabled="busy || contentUploading"
        :duplicate-hint="
          kind === 'deal' ? 'Копировать сделку' : 'Копировать обращение'
        "
        :number="
          record
            ? `CRM-${record.id}`
            : sourceRecord
              ? kind === 'deal'
                ? 'Копия сделки'
                : 'Копия обращения'
              : kind === 'deal'
                ? 'Новая сделка'
                : 'Новое обращение'
        "
        :share-hint="
          kind === 'deal'
            ? 'Копировать ссылку на сделку'
            : 'Копировать ссылку на обращение'
        "
        @duplicate="duplicate"
        @share="copyLink"
        @toggle-expanded="expanded = !expanded"
      />
    </template>
    <section
      class="crm-editor crm-editor--task"
      data-testid="CrmRecordEditor"
      @compositionend.capture="handleCompositionEnd"
      @compositionstart.capture="handleCompositionStart"
      @focusout.capture="handleBlur"
      @keydown.capture="handleSaveShortcut"
    >
      <p v-if="error" class="crm-editor__error" role="alert">{{ error }}</p>
      <p v-if="conflict">
        Сохранённая запись изменилась. Ваш ввод остаётся в форме. Скопируйте
        изменения перед обновлением страницы, чтобы загрузить актуальную запись.
      </p>
      <CrmRecordForm
        ref="form"
        attributes
        :busy="formBusy"
        :current-user-id="String(host?.currentUserId() || '')"
        :can-submit="editable && !conflict"
        :description-placeholder="
          kind === 'deal' ? 'Описание сделки' : 'Описание обращения'
        "
        :can-upload="access.attach"
        :module="definition"
        :owner-options="ownerOptions"
        :read-only="!editable"
        :show-actions="false"
        :show-validation-button="false"
        :external-errors="fieldErrors"
        :title-field="kind === 'deal' ? 'potentialname' : 'lastname'"
        :values="values"
        @cancel="close"
        @change="changeDraft"
        @submit="save"
        @uploading-change="handleUploading"
      >
        <template #field-related_to="{ field, update }">
          <CrmAttributeControl
            :disabled="formBusy || !editable"
            :field="field"
            :model-value="contact ? String(contact.id) : ''"
            :options="
              contact
                ? [{ value: String(contact.id), label: contact.label }]
                : []
            "
            @pick="chooseContact(update)"
          />
        </template>
        <template
          v-for="companyField in companyFields"
          :key="companyField.name"
          #[`field-${companyField.name}`]="{ field, update }"
        >
          <CrmAttributeControl
            :disabled="formBusy || !editable"
            :field="field"
            :model-value="
              companyField.reference ? String(companyField.reference.id) : ''
            "
            :options="
              companyField.reference
                ? [
                    {
                      value: String(companyField.reference.id),
                      label: companyField.reference.label
                    }
                  ]
                : []
            "
            @pick="chooseCompany(update, companyField.name)"
            @update:model-value="clearCompany(update, companyField.name)"
          />
        </template>
        <template v-if="kind === 'deal'" #attributes>
          <TaskAttributeRow
            data-testid="CrmRecordEditor-Products"
            label="Изделия"
          >
            <TaskTagsSelect
              data-testid="CrmRecordEditor-ProductsSelect"
              data-tour-id="CrmRecordEditor-Product"
              external-picker
              :allow-pick="access.attach"
              :allow-remove="access.detach"
              :disabled="
                formBusy || !editable || (!access.attach && !access.detach)
              "
              :model-value="products.map(product => String(product.id))"
              :options="productOptions"
              @pick="chooseProduct"
              @update:model-value="updateProducts"
            />

            <span
              v-if="fieldErrors.productIds"
              class="crm-editor__error"
              role="alert"
            >
              {{ fieldErrors.productIds }}
            </span>
          </TaskAttributeRow>
        </template>
      </CrmRecordForm>
      <div
        v-show="!expanded"
        ref="compactCommentsTarget"
        class="task-modal__comments-section"
      />
    </section>
    <Teleport v-if="activeCommentsTarget" :to="activeCommentsTarget">
      <CrmComments
        :editable="access.update"
        :kind="kind"
        :record-id="record?.id || null"
      >
        <template #history>
          <CrmHistory
            v-if="record"
            :key="record.version"
            :kind="kind"
            :record-id="record.id"
          />
        </template>
      </CrmComments>
    </Teleport>
    <template #right>
      <div ref="expandedCommentsTarget" class="task-modal__comments-section" />
    </template>
    <template v-if="!record" #bottom>
      <div class="task-modal__bottom-buttons">
        <YButton
          data-testid="CrmRecordEditor-CancelBtn"
          :disabled="busy || contentUploading"
          :type="ButtonTypeEnum.outline"
          @click="close"
          >Отмена</YButton
        >
        <YButton
          v-if="editable"
          data-testid="CrmRecordEditor-CreateBtn"
          :aria-busy="busy || contentUploading"
          :disabled="busy || contentUploading || !canCreate"
          @click="form?.submitForm()"
          >Создать</YButton
        >
      </div>
    </template>
  </TaskDetailLayout>
</template>

<script setup lang="ts">
import TaskDetailLayout from '@/views/TaskBoard/TaskDetailLayout.vue';
import TaskDetailHeader from '@/views/TaskBoard/TaskDetailHeader.vue';
import CrmAttributeControl from '../CrmAttributeControl.vue';
import TaskAttributeRow from '@/views/TaskBoard/TaskAttributeRow.vue';
import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';
import CrmComments from '../CrmComments.vue';
import { computed, inject, onBeforeUnmount, ref, shallowRef } from 'vue';
import { ButtonTypeEnum, Button as YButton } from '@pksep/yui';
import type {
  CrmDraft,
  CrmDraftValue,
  CrmRecord,
  CrmReference
} from '@pksep/crm-contracts';
import {
  CRM_WORKSPACE_HOST,
  type CrmBoardTagOption,
  type CrmPendingSave,
  type CrmRecordEditorProps
} from '../interface/crm-workspace';
import type { CrmFormErrors, CrmFormHandle } from '../interface/crm-form';
import { createFormDraft, checkRequiredFields } from '../form/form-draft';
import { crmApi, CrmApiError } from '../api/crm-api';
import {
  CrmFormInputError,
  recordDraft,
  recordFormDefinition,
  recordInput
} from '../form/record-data';
import CrmRecordForm from './CrmRecordForm.vue';
import CrmHistory from './CrmHistory.vue';

const props = defineProps<CrmRecordEditorProps>();
const emit = defineEmits<{
  (event: 'close'): void;
  (event: 'duplicate'): void;
  (event: 'saved', record: CrmRecord): void;
  (event: 'updated', record: CrmRecord): void;
}>();
const host = inject(CRM_WORKSPACE_HOST);
const definition = recordFormDefinition(props.kind);
const initialRecord = props.record || props.sourceRecord || null;
const values = recordDraft(initialRecord);

// Плюс в колонке задаёт стадию только новому черновику, сохраняя стадии копий и записей.
if (!initialRecord && props.kind === 'deal' && props.initialStage) {
  values.sales_stage = props.initialStage;
}

// В копии сохраняются ограничения текущего пользователя на назначение ответственного.
if (props.sourceRecord && props.access.scope === 'own')
  values.assigned_user_id = String(host?.currentUserId() || '');

const expanded = ref(false);
const form = ref<CrmFormHandle | null>(null);
const latestDraft = ref<CrmDraft>(
  createFormDraft(definition, String(host?.currentUserId() || ''), values)
);
const compactCommentsTarget = ref<HTMLElement | null>(null);
const expandedCommentsTarget = ref<HTMLElement | null>(null);
const activeCommentsTarget = computed(() =>
  expanded.value ? expandedCommentsTarget.value : compactCommentsTarget.value
);
const contact = ref<CrmReference | null>(initialRecord?.contact || null);
const company = ref<CrmReference | null>(initialRecord?.company || null);
const legalCompany = ref<CrmReference | null>(
  initialRecord?.legalCompany || null
);
const companyFields = computed(() => [
  { name: 'companyId' as const, reference: company.value },
  { name: 'legalCompanyId' as const, reference: legalCompany.value }
]);
const products = ref<CrmReference[]>([
  ...(!props.sourceRecord || props.access.attach
    ? initialRecord?.products || []
    : [])
]);
const productOptions = computed((): CrmBoardTagOption[] =>
  products.value.map(product => ({
    value: String(product.id),
    label: product.label,
    color: 'var(--text-brand)',
    bg: '#E8EEFF'
  }))
);
// Удаление блока документов из интерфейса не открепляет сохранённые документы.
const documentIds = ref<number[]>(
  (!props.sourceRecord || props.access.attach) &&
    Array.isArray(initialRecord?.data.documentIds)
    ? [...initialRecord.data.documentIds]
    : []
);
const busy = ref(false);
const autosave = computed((): boolean => Boolean(props.record));
const formBusy = computed((): boolean => busy.value && !autosave.value);
const composing = ref(false);
const version = ref(props.record?.version || 0);
const pendingSave = shallowRef<CrmPendingSave | null>(null);
const contentUploading = ref(false);
const error = ref('');
const fieldErrors = ref<CrmFormErrors>({});
const conflict = ref(false);
const editable = computed(() =>
  props.record ? props.access.update : props.access.create
);
const canCreate = computed(
  (): boolean =>
    Object.keys(checkRequiredFields(definition, latestDraft.value)).length === 0
);
const savedSnapshot = ref(snapshot());
const dirty = computed(
  (): boolean =>
    Boolean(pendingSave.value) || snapshot() !== savedSnapshot.value
);
const saveState = computed((): string =>
  error.value
    ? 'error'
    : busy.value
      ? 'saving'
      : dirty.value
        ? 'pending'
        : 'saved'
);
let autosaveTimer: ReturnType<typeof setTimeout> | null = null;
let autosaveInFlight: Promise<boolean> | null = null;
const ownerOptions = computed(() =>
  props.users
    .filter(
      user => props.access.scope === 'all' || user.id === host?.currentUserId()
    )
    .map(user => ({ value: String(user.id), label: user.label }))
);
let lastPayload = '';
let operationId = '';
let disposed = false;

onBeforeUnmount((): void => {
  // Закрытие старой оболочки при переходе к копии не закрывает новый черновик.
  disposed = true;
  if (autosaveTimer) clearTimeout(autosaveTimer);
  window.removeEventListener('beforeunload', handlePageExit);
});

/** Копирует адрес сохранённой сделки через штатный буфер обмена ERP. */
async function copyLink(): Promise<void> {
  if (!props.record || !host?.copyText) return;

  const url = new URL(window.location.href);
  url.searchParams.set(props.kind, String(props.record.id));

  await host.copyText(url.toString());
}

/** Существующая сделка закрывается после подтверждения правок, новый черновик отменяется. */
async function close(): Promise<void> {
  if (disposed || contentUploading.value) return;
  if (autosave.value && !(await flushChanges())) return;
  if (!busy.value && !disposed) emit('close');
}

/** Копия получает последние подтверждённые данные, как переход из задачи проекта. */
async function duplicate(): Promise<void> {
  if (!props.access.create || !(await flushChanges()) || disposed) return;

  emit('duplicate');
}

/** Использует существующий выбор контактов ERP вместо второго справочника. */
async function chooseContact(
  update: (value: CrmDraftValue) => void
): Promise<void> {
  if (!host || formBusy.value || !editable.value) return;
  const selected = await host.selectContact(contact.value);
  if (selected) {
    contact.value = selected;
    update(String(selected.id));
  }
}

/** Выбирает компанию из существующей базы ERP по уточнённому требованию. */
async function chooseCompany(
  update: (value: CrmDraftValue) => void,
  name: 'companyId' | 'legalCompanyId'
): Promise<void> {
  if (!host || formBusy.value || !editable.value) return;
  const target = name === 'legalCompanyId' ? legalCompany : company;
  const selected = await host.selectCompany(target.value);
  if (selected && !disposed && editable.value) {
    target.value = selected;
    update(String(selected.id));
  }
}

/** Необязательная связь с компанией очищается без удаления записи ERP. */
function clearCompany(
  update: (value: CrmDraftValue) => void,
  name: 'companyId' | 'legalCompanyId'
): void {
  if (formBusy.value || !editable.value) return;
  const target = name === 'legalCompanyId' ? legalCompany : company;
  target.value = null;
  update('');
}

/** Добавляет ссылку на изделие; его состав и цена здесь не изменяются. */
async function chooseProduct(): Promise<void> {
  if (!host || formBusy.value || !editable.value || !props.access.attach)
    return;
  const selected = await host.selectProduct();
  if (disposed || formBusy.value || !editable.value || !props.access.attach)
    return;

  if (selected && !products.value.some(product => product.id === selected.id)) {
    products.value.push(selected);
    scheduleAutosave(false);
  }
}

/** Штатный тег меняет только существующие связи; добавление идёт через базу ERP. */
function updateProducts(values: string[]): void {
  if (formBusy.value || !editable.value || !props.access.detach) return;

  products.value = products.value.filter(product =>
    values.includes(String(product.id))
  );
  scheduleAutosave(false);
}

/** Повтор одинакового запроса сохраняет operationId и не создаёт дубликат. */
async function save(draft: CrmDraft): Promise<void> {
  if (autosave.value) {
    latestDraft.value = { ...draft };
    await flushChanges();
    return;
  }
  if (busy.value || contentUploading.value || !editable.value || conflict.value)
    return;
  error.value = '';
  fieldErrors.value = {};
  try {
    const data = recordInput(
      props.kind,
      props.kind === 'deal'
        ? {
            ...draft,
            spcompany: String(initialRecord?.data.spcompany ?? 'Default')
          }
        : draft,
      products.value.map(product => product.id),
      documentIds.value
    );
    const payload = JSON.stringify(data);
    if (payload !== lastPayload) {
      lastPayload = payload;
      operationId = crypto.randomUUID();
    }
    busy.value = true;
    const result = props.record
      ? await crmApi.update(
          props.kind,
          props.record.id,
          props.record.version,
          data,
          operationId
        )
      : await crmApi.create(props.kind, data, operationId);
    emit('saved', result);
  } catch (cause) {
    reportSaveError(cause);
  } finally {
    busy.value = false;
  }
}

/** Снимок отделяет подтверждённый ввод от новых правок во время запроса. */
function snapshot(): string {
  return JSON.stringify({
    draft: latestDraft.value,
    products: products.value.map(product => product.id),
    documents: documentIds.value
  });
}

/** Сохраняет прежнее отображение ошибок, обязательность полей и конфликт версий. */
function reportSaveError(cause: unknown): void {
  if (cause instanceof CrmFormInputError) {
    fieldErrors.value = cause.fields;
    error.value = cause.message;
  } else if (cause instanceof CrmApiError) {
    error.value = cause.message;
    conflict.value = cause.status === 409;
    for (const [field, messages] of Object.entries(cause.fields))
      fieldErrors.value[field] = messages.join('. ');
  } else {
    error.value =
      cause instanceof Error ? cause.message : 'Не удалось сохранить запись';
  }
}

/** Пишет через прежнюю операцию CRM последовательно, не теряя ввод и неопределённый ответ. */
async function flushChanges(): Promise<boolean> {
  if (autosaveTimer) clearTimeout(autosaveTimer);
  autosaveTimer = null;
  if (disposed || contentUploading.value || composing.value) return false;
  if (!autosave.value) return !busy.value;
  if (autosaveInFlight) return autosaveInFlight;
  if (!dirty.value) return true;
  if (!editable.value || conflict.value) return false;

  /** Один цикл повторяет потерянный ответ до отправки следующей версии ввода. */
  const persist = async (): Promise<boolean> => {
    busy.value = true;
    try {
      while (!disposed && dirty.value) {
        if (!editable.value || contentUploading.value || composing.value)
          return false;
        error.value = '';
        fieldErrors.value = {};
        if (!pendingSave.value) {
          const data = recordInput(
            props.kind,
            props.kind === 'deal'
              ? {
                  ...latestDraft.value,
                  spcompany: String(initialRecord?.data.spcompany ?? 'Default')
                }
              : latestDraft.value,
            products.value.map(product => product.id),
            documentIds.value
          );
          pendingSave.value = {
            snapshot: snapshot(),
            data,
            version: version.value,
            operationId: crypto.randomUUID(),
            references: {
              contact: contact.value,
              company: company.value,
              legalCompany: legalCompany.value,
              products: [...products.value]
            }
          };
        }
        const pending = pendingSave.value;
        const result = await crmApi.update(
          props.kind,
          props.record!.id,
          pending.version,
          pending.data,
          pending.operationId
        );
        version.value = result.version;
        savedSnapshot.value = pending.snapshot;
        pendingSave.value = null;
        if (!disposed) emit('updated', { ...result, ...pending.references });
      }
      return !disposed;
    } catch (cause) {
      // После сетевого сбоя повторяется тот же запрос: сервер мог уже принять его.
      // Отказ валидации/прав не записывает данные и допускает исправленный ввод.
      if (
        cause instanceof CrmApiError &&
        cause.status >= 400 &&
        cause.status < 500
      )
        pendingSave.value = null;
      reportSaveError(cause);
      return false;
    } finally {
      busy.value = false;
    }
  };

  autosaveInFlight = persist();
  try {
    return await autosaveInFlight;
  } finally {
    autosaveInFlight = null;
  }
}

/** Как в задачах: выбор сохраняется сразу, набор текста объединяется паузой 600 мс. */
function scheduleAutosave(text: boolean): void {
  if (
    !autosave.value ||
    !editable.value ||
    disposed ||
    composing.value ||
    contentUploading.value ||
    conflict.value
  )
    return;
  if (autosaveTimer) clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(
    () => {
      void flushChanges();
    },
    text ? 600 : 0
  );
}

/** Изменение черновика приходит только от пользователя, не от загрузки или разворачивания. */
function changeDraft(draft: CrmDraft, name: string): void {
  if (!editable.value || formBusy.value) return;
  latestDraft.value = draft;
  const field = definition.fields.find(item => item.name === name);
  const discrete =
    field &&
    [
      'picklist',
      'multipicklist',
      'owner',
      'reference',
      'date',
      'boolean',
      'checkbox'
    ].includes(field.type);
  scheduleAutosave(!discrete);
}

/** Загрузка файла завершает запись только после получения постоянной ссылки. */
function handleUploading(uploading: boolean): void {
  contentUploading.value = uploading;
  if (!uploading) scheduleAutosave(false);
}

/** Составной ввод сохраняется после завершения символа, а не между его частями. */
function handleCompositionStart(event: CompositionEvent): void {
  if (event.target instanceof Element && event.target.closest('.crm-form'))
    composing.value = true;
}

/** Продолжает сохранение после окончания составного ввода. */
function handleCompositionEnd(): void {
  composing.value = false;
  scheduleAutosave(true);
}

/** Уход из поля отправляет последние символы без ожидания задержки. */
function handleBlur(event: FocusEvent): void {
  if (
    event.target instanceof Element &&
    event.target.closest('.crm-form') &&
    autosave.value
  )
    void flushChanges();
}

/** Штатное сочетание сохранения повторяет запись или создаёт заполненный новый черновик. */
function handleSaveShortcut(event: KeyboardEvent): void {
  if (
    !(event.ctrlKey || event.metaKey) ||
    event.altKey ||
    event.shiftKey ||
    event.code !== 'KeyS'
  )
    return;
  event.preventDefault();
  event.stopPropagation();
  if (event.repeat || event.isComposing) return;
  if (autosave.value) void flushChanges();
  else form.value?.submitForm();
}

/** Закрытие вкладки предупреждает о неподтверждённых изменениях, как окно задачи. */
function handlePageExit(event: BeforeUnloadEvent): void {
  if (
    !autosave.value ||
    (!dirty.value && !busy.value && !contentUploading.value)
  )
    return;
  event.preventDefault();
  event.returnValue = '';
}

window.addEventListener('beforeunload', handlePageExit);
defineExpose({ flushChanges });
</script>

<style scoped>
.crm-editor {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.crm-editor--task {
  padding: 0;
}
.crm-editor__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.crm-editor__header h2 {
  margin: 0;
}
.crm-editor__error {
  color: var(--status-error);
}
</style>
