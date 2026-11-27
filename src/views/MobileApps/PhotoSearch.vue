<template>
  <SectionBlock class="photo-search mobile-apps-actions-space">
    <input
      ref="cameraInput"
      accept="image/*"
      capture="environment"
      type="file"
      hidden
      @change="selectPhoto"
    />
    <input
      ref="fileInput"
      accept="image/*"
      data-testid="PhotoSearch-File"
      type="file"
      hidden
      @change="selectPhoto"
    />
    <div class="photo-search__inputs">
      <YButton type="outline" @click="cameraInput?.click()">
        <span class="photo-search__input-label">
          <YIcon aria-hidden="true" name="camera" :height="18" :width="18" />
          Снять фото
        </span>
      </YButton>
      <YButton type="outline" @click="fileInput?.click()">
        <span class="photo-search__input-label">
          <YIcon aria-hidden="true" name="folder" :height="18" :width="18" />
          Выбрать фото
        </span>
      </YButton>
    </div>
    <img
      v-if="preview"
      alt="Фото для поиска"
      class="photo-search__preview"
      :src="preview"
    />
    <YDropdown
      v-if="options.length > 2"
      aria-label="Тип объекта"
      class="mobile-apps-dropdown"
      default-option="Все объекты"
      :options="options"
      @change="selectType"
    />
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-else-if="options.length === 1">Нет доступа к фото в справочниках</p>
    <p v-else-if="result && !result.indexed" role="status">
      Фото из справочников ещё не готовы для поиска
    </p>
    <PhotoSearchResults v-else-if="result" :matches="result.matches" />
    <footer class="mobile-apps-actions">
      <YButton
        class="mobile-apps-actions__secondary"
        size="small"
        type="outline"
        @click="router.push({ name: routeNames.photoSearch })"
      >
        Назад
      </YButton>
      <YButton
        class="mobile-apps-actions__primary"
        size="medium"
        :disabled="!file || loading || options.length === 1"
        @click="search"
      >
        {{ loading ? 'Ищем…' : 'Найти по фото' }}
      </YButton>
    </footer>
  </SectionBlock>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { isForbiddenError, isHttpError } from '@pksep/reqi';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import { usePermissionsStore } from '@/stores/permissions';
import serverApi from '@/utils/api/server-api';
import { getAppRouteNames } from '@/router/routes/apps';
import PhotoSearchResults from './PhotoSearchResults.vue';
import { photoSearchTypes } from './photo-search-types';
import type { PhotoSearchResult } from './interface/photo-search';

const router = useRouter();
const routeNames = getAppRouteNames(useRoute().meta);
const maxPhotoSize = 10 * 1024 * 1024;
const permissions = usePermissionsStore();
const cameraInput = ref<HTMLInputElement>();
const fileInput = ref<HTMLInputElement>();
const file = ref<File>();
const preview = ref('');
const requestedType = ref('');
const loading = ref(false);
const error = ref('');
const result = ref<PhotoSearchResult>();
let request = 0;

const options = computed(() => [
  { key: '', value: 'Все объекты' },
  ...Object.entries(photoSearchTypes)
    .filter(
      ([type, config]) =>
        permissions.can(`catalog.${config.catalog}`, 'view') &&
        permissions.can(`files.attachments.${type}`, 'view')
    )
    .map(([key, config]) => ({ key, value: config.title }))
]);

/** Сбрасывает предыдущую выдачу при изменении фотографии или фильтра. */
function resetResult(): void {
  request += 1;
  result.value = undefined;
  error.value = '';
  loading.value = false;
}

/** Сохраняет снимок только в текущей вкладке. */
function selectPhoto(event: Event): void {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;

  const selected = input.files?.[0];
  input.value = '';
  if (!selected) return;

  resetResult();
  if (preview.value) URL.revokeObjectURL(preview.value);
  file.value = undefined;
  preview.value = '';

  if (selected.size > maxPhotoSize) {
    error.value = 'Выберите фото размером до 10 МБ';
    return;
  }

  file.value = selected;
  preview.value = URL.createObjectURL(selected);
}

/** Ограничивает следующий поиск выбранным справочником. */
function selectType(value: string): void {
  requestedType.value = value;
  resetResult();
}

/** Отправляет снимок на общий поиск ERP с текущими правами сотрудника. */
async function search(): Promise<void> {
  if (!file.value || loading.value) return;

  resetResult();
  const current = request;
  loading.value = true;
  const data = new FormData();
  data.append('photo', file.value);
  const query = requestedType.value
    ? `?type=${encodeURIComponent(requestedType.value)}`
    : '';

  try {
    const response: PhotoSearchResult = await serverApi.post(
      `/photo-search${query}`,
      data,
      { parsed: true }
    );
    if (request === current) result.value = response;
  } catch (cause) {
    if (request !== current || isForbiddenError(cause)) return;

    error.value =
      isHttpError(cause) && cause.status === 400
        ? 'Фото не читается. Выберите JPEG, PNG или WebP'
        : 'Не удалось выполнить поиск. Попробуйте ещё раз';
  } finally {
    if (request === current) loading.value = false;
  }
}

onBeforeUnmount(() => {
  request += 1;
  if (preview.value) URL.revokeObjectURL(preview.value);
});
</script>

<style scoped>
.photo-search__inputs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.photo-search__inputs > button {
  justify-content: center;
  min-height: 64px;
  height: auto;
}

.photo-search__input-label {
  display: grid;
  justify-items: center;
  gap: 4px;
}

.photo-search__preview {
  width: 100%;
  max-height: 240px;
  object-fit: contain;
}
</style>
