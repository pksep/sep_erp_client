<template>
  <div
    class="revision-history mobile-apps-actions-space"
    :class="{ 'revision-history--read-only': !canUpdate }"
  >
    <SectionBlock>
      <template #title><BaseTitle>Мои последние операции</BaseTitle></template>
      <span v-if="loading" role="status">Загрузка…</span>
      <YButton
        v-else-if="failed"
        class="revision-history__retry"
        size="small"
        type="secondary"
        @click="load"
      >
        Повторить загрузку
      </YButton>
      <template v-else>
        <YDropdown
          aria-label="Тип объекта"
          class="mobile-apps-dropdown"
          data-testid="RevisionHistory-Type"
          :default-option="typeOptions[0].value"
          :options="typeOptions"
          @change="filterByType"
        />
        <YTable aria-label="Мои последние операции" :column-count="3">
          <template #colspan>
            <col class="revision-history__date-column" />
            <col />
            <col class="revision-history__delta-column" />
          </template>
          <template #head>
            <YHeadTableRow class="revision-history__head-row">
              <YTableTh scope="col">Дата</YTableTh>
              <YTableTh scope="col">Наименование объекта</YTableTh>
              <YTableTh scope="col">Изменение</YTableTh>
            </YHeadTableRow>
          </template>
          <template #search>
            <YSearch v-model="search" placeholder="Поиск по наименованию" />
          </template>
          <template #body>
            <YTableRow v-if="!filteredRows.length">
              <YTableTd class="center" :colspan="3">
                {{ rows.length ? 'Операции не найдены' : 'Операций пока нет' }}
              </YTableTd>
            </YTableRow>
            <YTableRow
              v-for="row in filteredRows"
              :key="row.id"
              class="revision-history__row"
            >
              <YTableTd class="center revision-history__date">
                <time>{{ formatDate(row.createdAt) }}</time>
              </YTableTd>
              <YTableTd class="revision-history__material">
                <RouterLink
                  v-if="canUpdate && row.entity?.name"
                  class="link revision-history__material-link"
                  :to="{
                    name: routeNames.entry,
                    params: {
                      materialId: row.entity_id,
                      entityType: row.entity_type
                    }
                  }"
                >
                  {{ row.entity.name }}
                </RouterLink>
                <span v-else>{{
                  row.entity?.name || 'Объект недоступен'
                }}</span>
              </YTableTd>
              <YTableTd class="center revision-history__delta">{{
                signed.format(row.new_count - row.last_count)
              }}</YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </template>
    </SectionBlock>
    <footer class="mobile-apps-actions">
      <YButton
        class="mobile-apps-actions__secondary"
        size="small"
        type="outline"
        @click="router.push({ name: routeNames.catalog })"
      >
        Назад
      </YButton>
      <YButton
        v-if="canUpdate"
        class="mobile-apps-actions__primary"
        size="medium"
        @click="router.push({ name: routeNames.entry })"
      >
        <template #left-icon>
          <YIcon aria-hidden="true" height="16" name="plus" width="16" />
        </template>
        Новая операция
      </YButton>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getAppRouteNames } from '@/router/routes/apps';
import type { ModelRevision, RevisionEntityTypes } from '@pksep/zod-shared';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import useSclad from '@/api/sclad';
import { usePermissionsStore } from '@/stores/permissions';
import { showMessage } from '@/utils';
import { revisionType, revisionTypeNames } from './revision-types';

const router = useRouter();
const routeNames = getAppRouteNames(useRoute().meta);
const permissions = usePermissionsStore();
const canUpdate = computed(() => permissions.can('apps.revision', 'update'));
const { getMyRevisions } = useSclad();
const rows = ref<ModelRevision[]>([]);
const search = ref('');
const selectedType = ref<RevisionEntityTypes>();
const typeOptions = [
  { key: 'all', value: 'Все типы объектов' },
  ...Object.entries(revisionTypeNames).map(([key, value]) => ({ key, value }))
];
const loading = ref(true);
const failed = ref(false);
const signed = new Intl.NumberFormat('ru-RU', { signDisplay: 'exceptZero' });
const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short' });
const timeFormat = new Intl.DateTimeFormat('ru-RU', { timeStyle: 'short' });

/** Ищет по наименованию в загруженных личных операциях выбранного типа. */
const filteredRows = computed<ModelRevision[]>(() => {
  const query = search.value.trim().toLocaleLowerCase('ru-RU');

  return rows.value.filter(
    row =>
      (!selectedType.value || row.entity_type === selectedType.value) &&
      (!query || row.entity?.name?.toLocaleLowerCase('ru-RU').includes(query))
  );
});

/** Сбрасывает фильтр типа при выборе всех объектов. */
function filterByType(value: string): void {
  selectedType.value = revisionType(value);
}

/** Дата и время помещаются в узкой ячейке на отдельных строках. */
function formatDate(value: string | Date): string {
  const timestamp = new Date(value);

  return `${dateFormat.format(timestamp)}\n${timeFormat.format(timestamp)}`;
}

/** Заново получает личную историю при возврате после проведения. */
const load = async (): Promise<void> => {
  loading.value = true;
  failed.value = false;
  try {
    rows.value = (await getMyRevisions()).rows;
  } catch {
    failed.value = true;
    showMessage('', 'Не удалось загрузить операции', 'e');
  } finally {
    loading.value = false;
  }
};

onMounted(load);
</script>

<style scoped>
.revision-history {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 15px;
}

.revision-history--read-only {
  --mobile-apps-primary-height: 0px;
  --mobile-apps-actions-gap: 0px;
}

.revision-history__retry {
  align-self: flex-start;
}

.revision-history :deep(.table__head) {
  position: static;
}

.revision-history__head-row {
  --th-vertical-padding: 12px;
  --th-horizontal-padding: 4px;
}

.revision-history__date-column {
  width: 72px;
}

.revision-history__delta-column {
  width: 88px;
}

.revision-history__date time {
  white-space: pre-line;
  font-variant-numeric: tabular-nums;
}

.revision-history__row {
  position: relative;
}

.revision-history__material,
.revision-history__delta {
  overflow-wrap: anywhere;
}

.revision-history__material-link::after {
  content: '';
  position: absolute;
  inset: 0;
}
</style>
