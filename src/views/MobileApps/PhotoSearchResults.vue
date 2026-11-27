<template>
  <p v-if="!matches.length" role="status">Похожих карточек не найдено.</p>
  <ol v-else aria-label="Похожие объекты" class="photo-search-results">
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
        <span
          v-if="hit.similarityPercent !== undefined"
          class="photo-search-results__score"
          role="img"
          title="Визуальное сходство"
          :aria-label="`Визуальное сходство ${hit.similarityPercent}%`"
          :class="{
            'photo-search-results__score--low': hit.similarityPercent < 55,
            'photo-search-results__score--high': hit.similarityPercent >= 75
          }"
        >
          {{ hit.similarityPercent }}%
        </span>
      </RouterLink>
    </li>
  </ol>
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
  flex: 1;
  min-width: 0;
  gap: 4px;
  overflow-wrap: anywhere;
}

.photo-search-results__info > span {
  color: var(--text-secondary);
}

.photo-search-results__score {
  --score-color: var(--status-warning);

  flex: none;
  color: color-mix(in srgb, var(--score-color) 55%, var(--text-primary));
  font-size: 20px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.photo-search-results__score--low {
  --score-color: var(--status-errorDark);
}

.photo-search-results__score--high {
  --score-color: var(--status-success);
}

@media (max-width: 400px) {
  .photo-search-results__link {
    display: grid;
    grid-template-columns: 52px minmax(0, 1fr);
    gap: 4px 10px;
  }

  .photo-search-results__thumbnail {
    width: 52px;
    height: 52px;
    align-self: start;
  }

  .photo-search-results__info {
    grid-column: 2;
    grid-row: 1 / span 2;
  }

  .photo-search-results__score {
    grid-column: 1;
    justify-self: center;
    align-self: start;
  }
}
</style>
