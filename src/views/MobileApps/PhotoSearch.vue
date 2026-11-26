<template>
  <SectionBlock class="photo-search">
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
        <template #left-icon>
          <YIcon aria-hidden="true" name="camera" :height="18" :width="18" />
        </template>
        Снять фото
      </YButton>
      <YButton type="outline" @click="fileInput?.click()">Выбрать фото</YButton>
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
    <YButton
      class="photo-search__submit"
      :disabled="!file || loading || options.length === 1"
      @click="search"
    >
      {{ loading ? 'Ищем…' : 'Найти по фото' }}
    </YButton>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-else-if="options.length === 1">Нет доступа к фото в справочниках</p>
    <p v-else-if="result && !result.indexed" role="status">
      Фото из справочников ещё не готовы для поиска
    </p>
    <p v-else-if="result && !result.matches.length" role="status">
      Похожих карточек не найдено. Попробуйте снять предмет крупнее или с
      другого ракурса.
    </p>
    <ul
      v-else-if="result"
      aria-label="Похожие объекты"
      class="photo-search__results"
    >
      <li v-for="hit in result.matches" :key="`${hit.type}:${hit.id}`">
        <RouterLink class="photo-search__result" :to="cardLink(hit)">
          <img
            alt=""
            class="photo-search__thumbnail"
            loading="lazy"
            :src="getFileReadUrl(hit.photo)"
          />
          <span class="photo-search__result-info">
            <strong>{{ hit.name }}</strong>
            <span
              >{{ objectTypes[hit.type].title
              }}<template v-if="hit.designation">
                · {{ hit.designation }}</template
              ></span
            >
          </span>
        </RouterLink>
      </li>
    </ul>
  </SectionBlock>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import type { RouteLocationRaw } from 'vue-router';
import { isForbiddenError, isHttpError } from '@pksep/reqi';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import { usePermissionsStore } from '@/stores/permissions';
import serverApi from '@/utils/api/server-api';
import { getFileReadUrl } from '@/utils/file-source';
import type {
  PhotoSearchHit,
  PhotoSearchResult
} from './interface/photo-search';

const objectTypes = {
  material: { title: 'Материал', catalog: 'materials', route: 'material-edit' },
  detal: { title: 'Деталь', catalog: 'detals', route: 'detal-edit' },
  cbed: { title: 'Сборка', catalog: 'cbeds', route: 'cbed-edit' },
  product: { title: 'Изделие', catalog: 'products', route: 'product-edit' }
};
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
  ...Object.entries(objectTypes)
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

/** Открывает штатную карточку найденной позиции. */
function cardLink(hit: PhotoSearchHit): RouteLocationRaw {
  return {
    name: objectTypes[hit.type].route,
    params: { copy: 'false', id: hit.id }
  };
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

.photo-search__inputs > button,
.photo-search__submit {
  justify-content: center;
}

.photo-search__preview {
  width: 100%;
  max-height: 240px;
  object-fit: contain;
}

.photo-search__results {
  display: grid;
  gap: 10px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.photo-search__result {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border: 1px solid var(--border-table);
  border-radius: 5px;
  color: var(--text-primary);
  text-decoration: none;
}

.photo-search__thumbnail {
  width: 70px;
  height: 70px;
  flex: none;
  object-fit: contain;
}

.photo-search__result-info {
  display: grid;
  gap: 4px;
  overflow-wrap: anywhere;
}

.photo-search__result-info > span {
  color: var(--text-secondary);
}
</style>
