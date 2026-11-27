<template>
  <div class="photo-history mobile-apps-actions-space">
    <SectionBlock class="mobile-apps-history-panel">
      <template #title><BaseTitle>Мои последние поиски</BaseTitle></template>
      <YTable
        aria-label="Мои последние поиски"
        class="mobile-apps-history-table"
        :column-count="3"
      >
        <template #colspan>
          <col class="photo-history__photo-column" />
          <col />
          <col class="mobile-apps-history-date-column" />
        </template>
        <template #head>
          <YHeadTableRow class="mobile-apps-history-head">
            <YTableTh scope="col">Фото</YTableTh>
            <YTableTh scope="col">Результат</YTableTh>
            <YTableTh scope="col">Дата</YTableTh>
          </YHeadTableRow>
        </template>
        <template #body>
          <YTableRow
            v-for="row in rows"
            :key="row.id"
            class="photo-history__row"
          >
            <YTableTd class="center">
              <img
                alt=""
                class="mobile-apps-history-thumbnail"
                loading="lazy"
                :src="photoSearchHistoryImage(row.id, true)"
              />
            </YTableTd>
            <YTableTd>
              <RouterLink
                class="link photo-history__result"
                :to="{
                  name: routeNames.photoSearchResult,
                  params: { id: row.id }
                }"
              >
                {{ row.matches[0]?.name ?? 'Совпадений нет' }}
              </RouterLink>
            </YTableTd>
            <YTableTd class="center">
              <HistoryTimestamp :value="row.createdAt" />
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
      <span v-if="loading" role="status">Загрузка…</span>
      <YButton
        v-else-if="failed || nextBeforeId"
        size="small"
        type="secondary"
        @click="load"
      >
        {{ failed ? 'Повторить загрузку' : 'Показать ещё' }}
      </YButton>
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
        class="mobile-apps-actions__primary"
        size="medium"
        @click="router.push({ name: routeNames.photoSearchNew })"
      >
        <template #left-icon>
          <YIcon aria-hidden="true" height="16" name="plus" width="16" />
        </template>
        Новый поиск
      </YButton>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import { getAppRouteNames } from '@/router/routes/apps';
import { showMessage } from '@/utils';
import serverApi from '@/utils/api/server-api';
import HistoryTimestamp from './HistoryTimestamp.vue';
import { photoSearchHistoryImage } from './photo-search-types';
import type {
  PhotoSearchHistoryEntry,
  PhotoSearchHistoryPage
} from './interface/photo-search';

const router = useRouter();
const routeNames = getAppRouteNames(useRoute().meta);
const rows = ref<PhotoSearchHistoryEntry[]>([]);
const loading = ref(false);
const failed = ref(false);
const nextBeforeId = ref<number | null>(null);

/** Добавляет страницу личной истории, начиная с самых новых снимков. */
async function load(): Promise<void> {
  if (loading.value) return;

  loading.value = true;
  failed.value = false;
  const query = nextBeforeId.value ? `?beforeId=${nextBeforeId.value}` : '';

  try {
    const page: PhotoSearchHistoryPage = await serverApi.get(
      `/photo-search/history${query}`,
      { parsed: true }
    );
    rows.value = [...rows.value, ...page.rows];
    nextBeforeId.value = page.nextBeforeId;
  } catch {
    failed.value = true;
    showMessage('', 'Не удалось загрузить историю поиска', 'e');
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
.photo-history__photo-column {
  width: 54px;
}

.photo-history__row {
  position: relative;
}

.photo-history__result {
  overflow-wrap: anywhere;
}

.photo-history__result::after {
  content: '';
  position: absolute;
  inset: 0;
}
</style>
