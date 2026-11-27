<template>
  <div
    class="revision-history mobile-apps-actions-space"
    :class="{ 'revision-history--read-only': !canUpdate }"
  >
    <SectionBlock class="mobile-apps-history-panel">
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
        <YTable aria-label="Мои последние операции" :column-count="4">
          <template #colspan>
            <col class="revision-history__photo-column" />
            <col />
            <col class="revision-history__delta-column" />
            <col class="revision-history__date-column" />
          </template>
          <template #head>
            <YHeadTableRow class="revision-history__head-row">
              <YTableTh scope="col">Фото</YTableTh>
              <YTableTh scope="col">Наименование объекта</YTableTh>
              <YTableTh scope="col">Изменение</YTableTh>
              <YTableTh scope="col">Дата</YTableTh>
            </YHeadTableRow>
          </template>
          <template #search>
            <YSearch v-model="search" placeholder="Поиск по наименованию" />
          </template>
          <template #body>
            <YTableRow
              v-for="row in filteredRows"
              :key="row.id"
              class="revision-history__row"
            >
              <YTableTd class="center">
                <img
                  v-if="row.entity?.photo"
                  alt=""
                  class="mobile-apps-history-thumbnail"
                  loading="lazy"
                  :src="getFileReadUrl(row.entity.photo)"
                  @error="hideMissingPhoto"
                />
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
              <YTableTd class="center">
                <HistoryTimestamp :value="row.createdAt" />
              </YTableTd>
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
import type { RevisionEntityTypes } from '@pksep/zod-shared';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import useSclad from '@/api/sclad';
import type { IRevisionHistoryRow } from '@/api/interface/sclad.interface';
import { usePermissionsStore } from '@/stores/permissions';
import { showMessage } from '@/utils';
import { getFileReadUrl } from '@/utils/file-source';
import HistoryTimestamp from './HistoryTimestamp.vue';
import { revisionType, revisionTypeNames } from './revision-types';

const router = useRouter();
const routeNames = getAppRouteNames(useRoute().meta);
const permissions = usePermissionsStore();
const canUpdate = computed(() => permissions.can('apps.revision', 'update'));
const { getMyRevisions } = useSclad();
const rows = ref<IRevisionHistoryRow[]>([]);
const search = ref('');
const selectedType = ref<RevisionEntityTypes>();
const typeOptions = [
  { key: 'all', value: 'Все типы объектов' },
  ...Object.entries(revisionTypeNames).map(([key, value]) => ({ key, value }))
];
const loading = ref(true);
const failed = ref(false);
const signed = new Intl.NumberFormat('ru-RU', { signDisplay: 'exceptZero' });

/** Ищет по наименованию в загруженных личных операциях выбранного типа. */
const filteredRows = computed<IRevisionHistoryRow[]>(() => {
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

/** Оставляет поле фото пустым, если файл вложения недоступен. */
function hideMissingPhoto(event: Event): void {
  if (event.target instanceof HTMLImageElement) event.target.hidden = true;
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
  width: 82px;
}

.revision-history__delta-column {
  width: 80px;
}

.revision-history__photo-column {
  width: 54px;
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
