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
      multiple
      @change="selectPhoto"
    />
    <div class="photo-search__inputs">
      <YButton type="outline" :disabled="loading" @click="cameraInput?.click()">
        <span class="photo-search__input-label">
          <YIcon aria-hidden="true" name="camera" :height="18" :width="18" />
          Снять фото
        </span>
      </YButton>
      <YButton type="outline" :disabled="loading" @click="fileInput?.click()">
        <span class="photo-search__input-label">
          <YIcon aria-hidden="true" name="folder" :height="18" :width="18" />
          Выбрать фото
        </span>
      </YButton>
    </div>
    <div
      v-if="photos.length"
      class="photo-search__previews"
      :style="{ '--photo-count': photos.length }"
    >
      <div v-for="(photo, index) in photos" :key="photo.preview">
        <img alt="Фото для поиска" :src="photo.preview" />
        <YButton
          size="small"
          type="outline"
          :aria-label="`Убрать фото ${index + 1}`"
          :disabled="loading"
          @click="removePhoto(index)"
        >
          Убрать
        </YButton>
      </div>
    </div>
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
    <PhotoSearchResults
      v-else-if="result"
      :history-id="result.historyId"
      :matches="result.matches"
    />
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
        :disabled="!photos.length || loading || options.length === 1"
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
import type {
  PhotoSearchInput,
  PhotoSearchResult
} from './interface/photo-search';

const router = useRouter();
const routeNames = getAppRouteNames(useRoute().meta);
const maxPhotoSize = 10 * 1024 * 1024;
const maxPhotos = 3;
const permissions = usePermissionsStore();
const cameraInput = ref<HTMLInputElement>();
const fileInput = ref<HTMLInputElement>();
const photos = ref<PhotoSearchInput[]>([]);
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

/** Добавляет снимки к тем, которые уже выбраны или сняты на камеру. */
function selectPhoto(event: Event): void {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;

  const selected = Array.from(input.files ?? []);
  input.value = '';
  if (!selected.length || loading.value) return;

  resetResult();

  if (photos.value.length + selected.length > maxPhotos) {
    error.value = 'Для одного поиска можно выбрать до трёх фото';
    return;
  }
  if (selected.some(file => file.size > maxPhotoSize)) {
    error.value = 'Выберите фото размером до 10 МБ';
    return;
  }

  photos.value.push(
    ...selected.map(file => ({ file, preview: URL.createObjectURL(file) }))
  );
}

/** Удаляет выбранный ракурс до отправки. */
function removePhoto(index: number): void {
  const [removed] = photos.value.splice(index, 1);
  URL.revokeObjectURL(removed.preview);
  resetResult();
}

/** Ограничивает следующий поиск выбранным справочником. */
function selectType(value: string): void {
  requestedType.value = value;
  resetResult();
}

/** Отправляет все ракурсы одним запросом. */
async function search(): Promise<void> {
  if (!photos.value.length || loading.value) return;

  resetResult();
  const current = request;
  loading.value = true;
  const data = new FormData();
  photos.value.forEach(({ file }) => data.append('photo', file));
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
  photos.value.forEach(photo => URL.revokeObjectURL(photo.preview));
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

.photo-search__previews {
  display: grid;
  grid-template-columns: repeat(var(--photo-count), minmax(0, 1fr));
  gap: 10px;
}

.photo-search__previews > div {
  display: grid;
  gap: 4px;
}

.photo-search__previews img {
  width: 100%;
  aspect-ratio: 1;
  max-height: 240px;
  object-fit: contain;
}

.photo-search__previews button {
  justify-content: center;
}
</style>
