<template>
  <div class="photo-history-detail mobile-apps-actions-space">
    <SectionBlock>
      <span v-if="loading" role="status">Загрузка…</span>
      <template v-else-if="entry">
        <img
          alt="Сохранённые фото поиска"
          class="photo-history-detail__preview"
          :src="photoSearchHistoryImage(entry.id)"
        />
        <PhotoSearchResults :history-id="entry.id" :matches="entry.matches" />
      </template>
      <p v-else-if="notFound" role="status">Поиск не найден</p>
      <YButton v-else type="secondary" @click="load">
        Повторить загрузку
      </YButton>
    </SectionBlock>
    <footer class="mobile-apps-actions">
      <YButton
        class="mobile-apps-actions__secondary"
        size="small"
        type="outline"
        @click="router.push({ name: routeNames.photoSearch })"
      >
        Назад
      </YButton>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { isHttpError } from '@pksep/reqi';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import { getAppRouteNames } from '@/router/routes/apps';
import { showMessage } from '@/utils';
import serverApi from '@/utils/api/server-api';
import PhotoSearchResults from './PhotoSearchResults.vue';
import { photoSearchHistoryImage } from './photo-search-types';
import type { PhotoSearchHistoryEntry } from './interface/photo-search';

const router = useRouter();
const route = useRoute();
const routeNames = getAppRouteNames(route.meta);
const entry = ref<PhotoSearchHistoryEntry>();
const loading = ref(true);
const notFound = ref(false);

/** Загружает сохранённую выдачу по её личной ссылке. */
async function load(): Promise<void> {
  loading.value = true;
  notFound.value = false;

  try {
    entry.value = await serverApi.get(
      `/photo-search/history/${Number(route.params.id)}`,
      { parsed: true }
    );
  } catch (error) {
    notFound.value = isHttpError(error) && error.status === 404;
    if (!notFound.value)
      showMessage('', 'Не удалось открыть результаты поиска', 'e');
  } finally {
    loading.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
.photo-history-detail {
  --mobile-apps-primary-height: 0px;
  --mobile-apps-actions-gap: 0px;
}

.photo-history-detail__preview {
  width: 100%;
  max-height: 320px;
  object-fit: contain;
}
</style>
