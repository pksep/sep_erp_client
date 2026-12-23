<template>
  <ContrastBlock class="purchase-request-picker">
    <h3 class="purchase-request-picker__title">Прикрепить заявку</h3>
    <YSearch
      v-model="search"
      placeholder="Поиск по названию и номеру заявки"
      show-history
      @choosed="searchRequests"
      @enter="searchRequests"
      @update:model-value="clearSearch"
    />

    <YLoader v-if="loading && !items.length" />
    <p v-else-if="error" role="alert">Не удалось загрузить заявки.</p>
    <p v-else-if="!items.length">Сохранённых заявок пока нет.</p>

    <ul v-if="items.length" class="purchase-request-picker__list">
      <li v-for="request in items" :key="request.id">
        <label class="purchase-request-picker__row">
          <YCheckbox
            size="small"
            :disabled="props.busy || props.attachedIds.includes(request.id)"
            :model-value="
              props.attachedIds.includes(request.id) || selected.has(request.id)
            "
            @update:model-value="toggle(request.id, Boolean($event))"
          />
          <span>№{{ request.id }} · {{ request.name }}</span>
        </label>
      </li>
    </ul>

    <p
      v-if="props.attachmentError"
      class="purchase-request-picker__error"
      role="alert"
    >
      {{ props.attachmentError }}
    </p>

    <div class="purchase-request-picker__actions">
      <YButton
        size="small"
        type="outline"
        :disabled="props.busy"
        @click="emit('cancel')"
      >
        Отменить
      </YButton>
      <YButton v-if="error" size="small" type="outline" @click="load()"
        >Повторить</YButton
      >
      <YButton
        v-if="hasMore"
        size="small"
        type="outline"
        :disabled="loading"
        @click="load(true)"
        >Показать ещё</YButton
      >
      <YButton
        size="small"
        :disabled="!selected.size || props.busy"
        @click="emit('attach', [...selected])"
      >
        {{ props.busy ? 'Прикрепление…' : 'Прикрепить выбранные' }}
      </YButton>
    </div>
  </ContrastBlock>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { IMaterialPurchaseRequestSummary } from '@/api/interface/material-purchase-request.interface';
import { listMaterialPurchaseRequests } from '@/api/material-purchase-requests';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';

const props = defineProps<{
  attachedIds: number[];
  attachmentError: string;
  busy: boolean;
}>();
const emit = defineEmits<{ attach: [ids: number[]]; cancel: [] }>();
const items = ref<IMaterialPurchaseRequestSummary[]>([]);
const selected = ref(new Set<number>());
const search = ref('');
const query = ref('');
const hasMore = ref(false);
const loading = ref(false);
const error = ref(false);
let revision = 0;

/** Загружает страницу личных заявок с учётом поиска. */
async function load(next = false): Promise<void> {
  if (next && (loading.value || !hasMore.value)) return;

  const current = ++revision;
  error.value = false;
  loading.value = true;

  try {
    const rows = await listMaterialPurchaseRequests(
      next ? items.value.at(-1)?.id : undefined,
      { q: query.value }
    );
    if (revision !== current) return;

    items.value = next ? [...items.value, ...rows] : rows;
    hasMore.value = rows.length === 30;
  } catch {
    if (revision === current) error.value = true;
  } finally {
    if (revision === current) loading.value = false;
  }
}

/** Применяет поиск, сохраняя уже выбранные заявки. */
function searchRequests(value: string): void {
  search.value = value;
  const nextQuery = value.trim().slice(0, 160);
  if (nextQuery === query.value) return;

  query.value = nextQuery;
  void load();
}

/** Возвращает полный список после очистки строки поиска. */
function clearSearch(value: string): void {
  if (!value) searchRequests('');
}

/** Обновляет список выбранных заявок. */
function toggle(id: number, checked: boolean): void {
  if (checked) selected.value.add(id);
  else selected.value.delete(id);
}

onMounted((): void => {
  void load();
});
</script>

<style scoped>
.purchase-request-picker {
  display: grid;
  gap: 10px;
}

.purchase-request-picker__title {
  margin: 0;
  color: var(--text-primary);
  font-size: 18px;
}

.purchase-request-picker__error {
  margin: 0;
  color: var(--status-error);
}

.purchase-request-picker__list {
  max-height: 240px;
  overflow-y: auto;
  list-style: none;
  padding: 0;
  margin: 0;
}

.purchase-request-picker__row,
.purchase-request-picker__actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.purchase-request-picker__row {
  min-height: 40px;
  padding: 0 8px;
  border-bottom: 0.5px solid var(--border-table);
}

.purchase-request-picker__actions {
  justify-content: flex-end;
}
</style>
