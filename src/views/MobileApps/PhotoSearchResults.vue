<template>
  <p v-if="!matches.length" role="status">Похожих карточек не найдено.</p>
  <ul v-else aria-label="Похожие объекты" class="photo-search-results">
    <li v-for="hit in matches" :key="`${hit.type}:${hit.id}`">
      <RouterLink
        class="photo-search-results__link"
        :to="{
          name: photoSearchTypes[hit.type].route,
          params: { copy: 'false', id: hit.id }
        }"
      >
        <img
          alt=""
          class="photo-search-results__thumbnail"
          loading="lazy"
          :src="getFileReadUrl(hit.photo)"
        />
        <span class="photo-search-results__info">
          <strong>{{ hit.name }}</strong>
          <span
            >{{ photoSearchTypes[hit.type].title
            }}<template v-if="hit.designation">
              · {{ hit.designation }}</template
            >
          </span>
        </span>
      </RouterLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { getFileReadUrl } from '@/utils/file-source';
import { photoSearchTypes } from './photo-search-types';
import type { PhotoSearchHit } from './interface/photo-search';

defineProps<{ matches: PhotoSearchHit[] }>();
</script>

<style scoped>
.photo-search-results {
  display: grid;
  gap: 10px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.photo-search-results__link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border: 1px solid var(--border-table);
  border-radius: 5px;
  color: var(--text-primary);
  text-decoration: none;
}

.photo-search-results__thumbnail {
  width: 70px;
  height: 70px;
  flex: none;
  object-fit: contain;
}

.photo-search-results__info {
  display: grid;
  gap: 4px;
  overflow-wrap: anywhere;
}

.photo-search-results__info > span {
  color: var(--text-secondary);
}
</style>
