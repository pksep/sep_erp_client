<template>
  <p v-if="!matches.length" role="status">Похожих карточек не найдено.</p>
  <ol
    v-if="visibleMatches.length"
    id="photo-search-matches"
    aria-label="Похожие объекты"
    class="photo-search-results"
  >
    <li v-for="hit in visibleMatches" :key="`${hit.type}:${hit.id}`">
      <RouterLink
        class="photo-search-results__link"
        :to="{
          name: routeNames.photoSearchObject,
          params: { entityType: hit.type, objectId: hit.id },
          query: historyId ? { search: historyId } : {}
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
            'photo-search-results__score--low':
              hit.similarityPercent < weakPhotoMatchThreshold,
            'photo-search-results__score--high': hit.similarityPercent >= 75
          }"
        >
          {{ hit.similarityPercent }}%
        </span>
      </RouterLink>
    </li>
  </ol>
  <YButton
    v-if="weakCount"
    type="outline"
    :aria-expanded="showWeak"
    @click="showWeak = !showWeak"
  >
    {{
      showWeak ? 'Скрыть слабые совпадения' : `Слабые совпадения (${weakCount})`
    }}
  </YButton>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { getAppRouteNames } from '@/router/routes/apps';
import { getFileReadUrl } from '@/utils/file-source';
import {
  photoSearchTypes,
  weakPhotoMatchThreshold
} from './photo-search-types';
import type { PhotoSearchHit } from './interface/photo-search';

const props = defineProps<{ matches: PhotoSearchHit[]; historyId?: number }>();
const routeNames = getAppRouteNames(useRoute().meta);
const showWeak = ref(false);

/** Для старых записей без оценки сохраняем видимую выдачу. */
const strongMatches = computed<PhotoSearchHit[]>(() =>
  props.matches.filter(
    hit => (hit.similarityPercent ?? 100) >= weakPhotoMatchThreshold
  )
);
const weakCount = computed(
  () => props.matches.length - strongMatches.value.length
);
const visibleMatches = computed(() =>
  showWeak.value ? props.matches : strongMatches.value
);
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
