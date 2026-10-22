<template>
  <form
    class="crm-form"
    novalidate
    :class="{ 'crm-form--attributes': attributes }"
    @submit.prevent
  >
    <fieldset class="crm-form__fieldset" :disabled="busy || readOnly">
      <component
        :is="attributes ? 'section' : YCard"
        v-for="(section, sectionIndex) in sections"
        :key="section.title"
        class="crm-form__card"
      >
        <section class="crm-form__section">
          <h2 v-if="!attributes" class="crm-form__heading">
            {{ section.title }}
          </h2>
          <div class="crm-form__grid">
            <template v-for="field in section.fields" :key="field.name">
              <template v-if="attributes && field.name === titleField">
                <input
                  class="task-modal__title-input"
                  maxlength="255"
                  :aria-invalid="
                    Boolean(errors[field.name] || externalErrors[field.name])
                  "
                  :aria-label="field.label"
                  :disabled="
                    busy || readOnly || field.disabled || field.readOnly
                  "
                  :placeholder="field.label"
                  :required="field.required"
                  :value="draft[field.name] ?? ''"
                  @input="updateTitle"
                />
                <span
                  v-if="errors[field.name] || externalErrors[field.name]"
                  class="crm-form__error"
                  role="alert"
                  >{{ errors[field.name] || externalErrors[field.name] }}</span
                >
              </template>
              <component
                :is="attributes ? TaskAttributeRow : 'div'"
                v-else
                :class="{ 'crm-form__wide': field.type === 'text' }"
                :label="field.label"
                :required="field.required"
              >
                <CrmFieldControl
                  :attribute="attributes"
                  :class="{ 'crm-form__wide': field.type === 'text' }"
                  :disabled="
                    busy || readOnly || field.disabled || field.readOnly
                  "
                  :error="errors[field.name] || externalErrors[field.name]"
                  :field="field"
                  :model-value="draft[field.name] ?? ''"
                  :options="optionsFor(field)"
                  @update:model-value="value => updateField(field.name, value)"
                >
                  <template
                    v-if="$slots[`field-${field.name}`]"
                    #default="slotProps"
                  >
                    <slot :name="`field-${field.name}`" v-bind="slotProps" />
                  </template>
                </CrmFieldControl>
              </component>
            </template>
            <slot
              v-if="sectionIndex === sections.length - 1"
              name="attributes"
            />
          </div>
        </section>
      </component>
    </fieldset>

    <CrmDescription
      v-if="attributes"
      data-testid="CrmRecordEditor-Description"
      :can-upload="canUpload"
      :editable="!busy && !readOnly"
      :model-value="String(draft.description ?? '')"
      :placeholder="descriptionPlaceholder"
      :users="ownerOptions"
      @update:model-value="updateField('description', $event)"
      @uploading-change="handleUploading"
    />
    <span
      v-if="attributes && (errors.description || externalErrors.description)"
      class="crm-form__error"
      role="alert"
      >{{ errors.description || externalErrors.description }}</span
    >

    <div v-if="showActions" class="crm-form__actions">
      <YButton
        v-if="showValidationButton"
        :disabled="busy"
        :size="SizesEnum.small"
        @click.prevent="validateDraft"
      >
        Проверить обязательные поля
      </YButton>
      <YButton
        v-if="canSubmit"
        :disabled="busy || uploading"
        :size="SizesEnum.small"
        :type="ButtonTypeEnum.primary"
        @click.prevent="submitForm"
        >Сохранить</YButton
      >
      <YButton
        :disabled="busy || uploading"
        :size="SizesEnum.small"
        :type="ButtonTypeEnum.secondary"
        @click.prevent="emit('cancel')"
        >Отменить</YButton
      >
    </div>
    <p v-if="validated && !Object.keys(errors).length" role="status">
      Обязательные поля заполнены.
    </p>
  </form>
</template>

<script setup lang="ts">
import TaskAttributeRow from '@/views/TaskBoard/TaskAttributeRow.vue';
import CrmDescription from '../CrmDescription.vue';
import { computed, ref, watch } from 'vue';
import {
  Button as YButton,
  Card as YCard,
  ButtonTypeEnum,
  SizesEnum
} from '@pksep/yui';
import type {
  CrmDraft,
  CrmDraftValue,
  CrmField,
  CrmOption
} from '@pksep/crm-contracts';
import type {
  CrmFormEmits,
  CrmFormErrors,
  CrmFormProps,
  CrmFormSection
} from '../interface/crm-form';
import { createFormDraft, checkRequiredFields } from '../form/form-draft';
import CrmFieldControl from './CrmFieldControl.vue';

const props = withDefaults(defineProps<CrmFormProps>(), {
  currentUserId: '',
  ownerOptions: () => [],
  referenceOptions: () => ({}),
  values: () => ({}),
  busy: false,
  canSubmit: false,
  readOnly: false,
  showValidationButton: true,
  showActions: true,
  titleField: 'potentialname',
  descriptionPlaceholder: 'Описание сделки',
  externalErrors: () => ({})
});

const emit = defineEmits<CrmFormEmits>();

const draft = ref<CrmDraft>({});
const errors = ref<CrmFormErrors>({});
const validated = ref(false);
const uploading = ref(false);

const sections = computed<CrmFormSection[]>(() => {
  const grouped = new Map<string, CrmField[]>();

  for (const field of props.module.fields) {
    // Описание сделки занимает отдельный блок редактора из Проектов.
    if (props.attributes && field.name === 'description') continue;

    const fields = grouped.get(field.section) || [];
    fields.push(field);
    grouped.set(field.section, fields);
  }

  return Array.from(grouped, ([title, fields]) => ({ title, fields }));
});

watch(
  () => [props.module, props.currentUserId, props.values],
  (): void => {
    // Черновики разных модулей и пользователей не должны смешиваться.
    draft.value = createFormDraft(
      props.module,
      props.currentUserId,
      props.values
    );
    errors.value = {};
    validated.value = false;
  },
  { immediate: true }
);

/** Получает справочники владельцев/связей из ERP, а не из исходной CRM. */
function optionsFor(field: CrmField): CrmOption[] {
  if (field.type === 'owner') return props.ownerOptions;

  return props.referenceOptions[field.name] || [];
}

/** Сообщает о пользовательском вводе; загрузка исходных данных не вызывает запись. */
function updateField(name: string, value: CrmDraftValue): void {
  if (props.busy || props.readOnly) return;

  draft.value[name] = value;
  delete errors.value[name];
  validated.value = false;
  emit('change', { ...draft.value }, name);
}

/** Заголовок изменяет тот же черновик, что и остальные атрибуты сделки. */
function updateTitle(event: Event): void {
  if (
    event.target instanceof HTMLInputElement &&
    !props.busy &&
    !props.readOnly
  ) {
    updateField(props.titleField, event.target.value);
  }
}

/** Не допускает сохранение или закрытие до получения постоянных ссылок файлов. */
function handleUploading(value: boolean): void {
  uploading.value = value;
  emit('uploading-change', value);
}

/** Показывает ошибки только подтверждённых обязательных полей. */
function validateDraft(): boolean {
  errors.value = checkRequiredFields(props.module, draft.value);
  validated.value = true;

  return Object.keys(errors.value).length === 0;
}

/** Передаёт проверенный черновик разрешённому сценарию ERP-хоста. */
function submitForm(event?: MouseEvent | KeyboardEvent): void {
  // YUI дополнительно испускает keyup.enter после нативного click кнопки.
  if (event?.type === 'keyup') return;

  if (props.busy || uploading.value || !props.canSubmit || !validateDraft())
    return;

  emit('submit', { ...draft.value });
}

defineExpose({ submitForm });
</script>

<style scoped>
.crm-form,
.crm-form__fieldset {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.crm-form__fieldset {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
.crm-form__section {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 20px;
}
.crm-form__card {
  cursor: default;
}
.crm-form__heading {
  margin: 0 0 20px;
  font-size: 16px;
  color: var(--text-primary);
}
.crm-form__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 24px;
}
.crm-form__wide {
  grid-column: 1 / -1;
}
.crm-form__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.crm-form--attributes .crm-form__section {
  padding: 20px 0 16px;
  border-bottom: 1px solid var(--border-table);
}
.crm-form--attributes,
.crm-form--attributes .crm-form__fieldset {
  gap: 0;
}
.crm-form--attributes .crm-form__grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.crm-form--attributes .crm-form__actions {
  justify-content: flex-end;
}
.crm-form__error {
  color: var(--status-error);
}
@media (max-width: 640px) {
  .crm-form__grid {
    grid-template-columns: 1fr;
  }
}
</style>
