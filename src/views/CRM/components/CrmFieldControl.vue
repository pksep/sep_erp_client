<template>
  <div
    class="crm-field"
    role="group"
    :aria-label="attribute ? field.label : undefined"
    :aria-labelledby="attribute ? undefined : labelId"
    :class="{
      'crm-field--attribute': attribute,
      'crm-field--reference-attribute': attribute && field.type === 'reference',
      'crm-field--text-attribute': attribute && field.type === 'text'
    }"
    :data-testid="`CrmField-${field.name}`"
  >
    <span v-if="!attribute" :id="labelId" class="crm-field__label">
      {{ field.label
      }}<span v-if="field.required" class="crm-field__required"> *</span>
    </span>

    <slot :field="field" :update="updateValue" :value="modelValue">
      <CrmAttributeControl
        v-if="attribute && (isSelection || field.type === 'date')"
        :disabled="disabled"
        :field="field"
        :model-value="modelValue"
        :options="options.length ? options : field.options || []"
        @update:model-value="updateValue"
      />
      <YCheckbox
        v-else-if="['boolean', 'checkbox'].includes(field.type)"
        v-native-label="nativeLabelValue"
        :aria-label="field.label"
        :disabled="disabled"
        :model-value="modelValue === true"
        @update:model-value="updateValue"
      />
      <YDropdown
        v-else-if="isSelection"
        :key="`${field.name}:${String(modelValue)}`"
        :aria-label="field.label"
        :default-option="selectedLabel"
        :disabled="disabled || dropdownOptions.length < 2"
        :options="dropdownOptions"
        @change="updateValue"
      />
      <YTextarea
        v-else-if="field.type === 'text'"
        v-native-label="nativeLabelValue"
        :aria-label="field.label"
        :model-modifiers="{}"
        :model-value="String(modelValue)"
        :readonly="disabled"
        :required="field.required"
        @update:model-value="updateValue"
      />
      <div v-else-if="field.type === 'image'" class="crm-field__reference">
        <slot name="image">Изображение не выбрано</slot>
      </div>
      <YInput
        v-else
        v-native-label="nativeLabelValue"
        class="minor"
        :aria-describedby="error ? errorId : undefined"
        :aria-label="field.label"
        :class="{
          error: Boolean(error),
          'task-modal__custom-input': attribute
        }"
        :disabled="disabled"
        :hide-clear-button="disabled || isNumeric"
        :model-value="String(modelValue)"
        :placeholder="field.type === 'date' ? 'дд-мм-гггг' : undefined"
        :required="field.required"
        :spellcheck="!isNumeric"
        :type="inputType"
        @input="updateNumberFromInput"
        @update:model-value="updateTextFromInput"
      />
    </slot>

    <span v-if="error" :id="errorId" class="crm-field__error" role="alert">{{
      error
    }}</span>
  </div>
</template>

<script setup lang="ts">
import CrmAttributeControl from '../CrmAttributeControl.vue';
import { computed, useId } from 'vue';
import {
  Checkbox as YCheckbox,
  Dropdown as YDropdown,
  Input as YInput,
  Textarea as YTextarea,
  TextFieldEnum,
  type OptionsObject
} from '@pksep/yui';
import type { CrmDraftValue } from '@pksep/crm-contracts';
import type { CrmFieldEmits, CrmFieldProps } from '../interface/crm-form';
import { nativeLabel as vNativeLabel } from '../form/native-label';

const props = withDefaults(defineProps<CrmFieldProps>(), {
  disabled: false,
  options: () => []
});

const emit = defineEmits<CrmFieldEmits>();

const instanceId = useId();
const labelId = `crm-label-${instanceId}`;
const errorId = `crm-error-${instanceId}`;

const isNumeric = computed<boolean>(() =>
  ['currency', 'double', 'integer', 'percentage'].includes(props.field.type)
);

const nativeLabelValue = computed(() => ({
  labelId,
  errorId: props.error ? errorId : undefined,
  numericStep: isNumeric.value
    ? props.field.type === 'integer'
      ? ('1' as const)
      : ('any' as const)
    : undefined
}));

const isSelection = computed(() =>
  ['picklist', 'salutation', 'owner', 'reference', 'currencyList'].includes(
    props.field.type
  )
);

const dropdownOptions = computed<OptionsObject[]>(() => {
  const options = props.options.length
    ? props.options
    : props.field.options || [];
  const items = options.map(option => ({
    key: option.value,
    value: option.label
  }));

  if (!items.some(option => option.key === '')) {
    items.unshift({ key: '', value: 'Выберите опцию' });
  }

  return items;
});

const selectedLabel = computed(
  () =>
    dropdownOptions.value.find(
      option => option.key === String(props.modelValue)
    )?.value || 'Выберите опцию'
);

const inputType = computed(() => {
  if (props.field.type === 'email') return TextFieldEnum.email;
  if (props.field.type === 'url') return TextFieldEnum.url;
  if (props.field.type === 'phone') return TextFieldEnum.tel;

  return TextFieldEnum.text;
});

/** Числа читаются из нативного поля отдельно, чтобы Vue не округлял денежную строку. */
function updateNumberFromInput(event: Event): void {
  if (!isNumeric.value || !(event.target instanceof HTMLInputElement)) return;

  // Незаконченный минус или десятичный ввод не должны очищать сохранённую сумму.
  if (!event.target.validity.badInput) updateValue(event.target.value);
}

/** Сохраняет прежние события текстового ввода; числовой ввод обрабатывает native input. */
function updateTextFromInput(value: string): void {
  if (!isNumeric.value) updateValue(value);
}

/** Передаёт выбранное значение черновику; сетевые операции выполняет ERP-хост. */
function updateValue(value: CrmDraftValue): void {
  if (props.disabled) return;

  // YUI возвращает текст пустого пункта, потому что у него нет key.
  const normalized =
    value === 'Выберите опцию' || value === '--нет--' ? '' : value;

  emit('update:modelValue', normalized);
}
</script>

<style scoped>
.crm-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.crm-field__label {
  font-size: 14px;
  color: var(--text-secondary);
}
.crm-field--attribute {
  width: fit-content;
  margin-left: auto;
}
.crm-field--attribute :deep(.task-modal__custom-input) {
  /* В обёртке с вертикальными ошибками ширина атрибута не становится его высотой. */
  flex-basis: auto;
}
.crm-field--attribute :deep(fieldset.input-yui-kit:not(:disabled)) {
  /* Подложка сохраняется без minor, в том числе у активного поля. */
  background-color: var(--table-surface-header);
}
.crm-field--reference-attribute {
  width: fit-content;
  max-width: 50%;
}
.crm-field--text-attribute {
  width: 100%;
}
.crm-field__required,
.crm-field__error {
  color: var(--status-error);
}
.crm-field__error {
  font-size: 12px;
}
.crm-field__reference {
  color: var(--text-secondary);
  padding: 10px 0;
}
</style>
