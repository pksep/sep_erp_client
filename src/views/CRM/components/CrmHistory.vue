<template>
  <section class="crm-history" data-testid="CrmHistory">
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="busy" role="status">Загрузка истории…</p>
    <p v-if="!busy && !rows.length && !error">Изменений пока нет.</p>
    <CrmHistoryFeed
      v-if="rows.length"
      :entries="entries"
      :kind="kind"
      :record-id="recordId"
    />

    <YButton
      v-if="hasMore || error"
      :disabled="busy"
      :size="SizesEnum.small"
      @click="load"
      >{{ error ? 'Повторить' : 'Показать ещё' }}</YButton
    >
  </section>
</template>

<script setup lang="ts">
import CrmHistoryFeed from '../CrmHistoryFeed.vue';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { SizesEnum, Button as YButton } from '@pksep/yui';
import { CRM_STAGES, type CrmHistory } from '@pksep/crm-contracts';
import { crmApi } from '../api/crm-api';
import { recordFormDefinition } from '../form/record-data';
import type { CrmHistoryProps } from '../interface/crm-workspace';

const props = withDefaults(defineProps<CrmHistoryProps>(), { kind: 'deal' });
const rows = ref<CrmHistory[]>([]);
const busy = ref(false);
const error = ref('');
const hasMore = ref(true);
let page = 0;
let active = true;
const fields = recordFormDefinition(props.kind).fields;
const createdLabel = computed((): string =>
  props.kind === 'deal' ? 'Сделка создана' : 'Обращение создано'
);

const entries = computed(() =>
  rows.value.map(row => ({
    id: row.id,
    createdAt: row.createdAt,
    actorLabel: row.actorLabel,
    lines: [
      ...(row.action === 'created' ? [createdLabel.value] : []),
      ...visibleChanges(row).map(
        change =>
          `${fieldLabel(change.field)}: ${display(change.field, change.before)} → ${display(change.field, change.after)}`
      )
    ]
  }))
);

/** История добавляется страницами без повторения уже загруженных записей. */
async function load(): Promise<void> {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    const result = await crmApi.history(props.recordId, page, props.kind);
    if (!active) return;
    rows.value.push(...result);
    hasMore.value = result.length === 30;
    page += 1;
  } catch (cause) {
    if (active)
      error.value =
        cause instanceof Error ? cause.message : 'Не удалось получить историю';
  } finally {
    if (active) busy.value = false;
  }
}

/** Использует те же подписи, что и поля редактирования сделки. */
function fieldLabel(field: string): string {
  return (
    fields.find(item => item.name === field)?.label ||
    { productIds: 'Изделия', documentIds: 'Документы' }[field] ||
    field
  );
}

/** Старые метаданные рекламной кампании не входят в согласованную карточку CRM. */
function visibleChanges(row: CrmHistory): CrmHistory['changes'] {
  return row.changes.filter(
    change =>
      change.field !== 'campaignid' &&
      !(row.action === 'created' && empty(change.before) && empty(change.after))
  );
}

/** Пустые начальные поля не перегружают событие создания сделки. */
function empty(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  );
}

/** Не интерпретирует пользовательские значения как разметку. */
function display(field: string, value: unknown): string {
  if (value === null || value === undefined || value === '')
    return 'Не указано';
  if (Array.isArray(value)) return value.map(String).join(', ') || 'Не указано';

  return (
    CRM_STAGES.find(stage => stage.value === value)?.label ||
    fields
      .find(item => item.name === field)
      ?.options?.find(option => option.value === String(value))?.label ||
    String(value)
  );
}

onMounted(load);
onUnmounted(() => {
  active = false;
});
</script>

<style scoped>
.crm-history {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.crm-history p {
  margin: 4px 0;
  overflow-wrap: anywhere;
}
</style>
