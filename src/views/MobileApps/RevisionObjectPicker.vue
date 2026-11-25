<template>
  <SectionBlock>
    <span>Тип объекта</span>
    <YDropdown
      class="revision-object-picker__type"
      data-testid="RevisionObjectType"
      :default-option="
        chosenType ? revisionTypeNames[chosenType] : 'Выберите тип объекта'
      "
      :options="types"
      @change="chooseType"
    />
    <YSearch
      v-if="chosenType"
      :key="chosenType"
      v-model="search"
      class="revision-object-picker__search"
      data-testid="RevisionObjectSearch"
      global
      :global-results-function="results"
      :placeholder="
        chosenType === RevisionEntityTypes.material
          ? 'Поиск по наименованию или алиасу'
          : 'Поиск по наименованию'
      "
      @choose-result="chooseObject"
      @scroll-paginate="loadMore"
    />
    <span v-if="loading" role="status">Поиск…</span>
    <YButton v-if="failed" size="small" type="secondary" @click="load(page)"
      >Повторить поиск</YButton
    >
  </SectionBlock>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { RevisionEntityTypes } from '@pksep/zod-shared';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import useSclad from '@/api/sclad';
import { revisionType, revisionTypeNames } from './revision-types';

const props = defineProps<{ initialType?: RevisionEntityTypes }>();
const router = useRouter();
const { fetchRemainsPagination } = useSclad();
const types = Object.entries(revisionTypeNames).map(([key, value]) => ({
  key,
  value
}));
const chosenType = ref(props.initialType);
const search = ref('');
const results = ref<{ id: number; nameArea: string; searchResult: string }[]>(
  []
);
const loading = ref(false);
const failed = ref(false);
const page = ref(0);
const total = ref(0);
let generation = 0;

/** При смене справочника сбрасывает запрос предыдущего типа. */
function chooseType(value: string): void {
  chosenType.value = revisionType(value);
  search.value = '';
}

/** Поиск принимает ответы только из текущего справочника и по текущей строке. */
async function load(number: number): Promise<void> {
  const type = chosenType.value;
  if (!type) return;

  const current = ++generation;
  loading.value = true;
  failed.value = false;
  try {
    const result = await fetchRemainsPagination({
      entityType: type,
      searchString: search.value.trim(),
      page: number
    });
    if (current !== generation) return;

    results.value.push(
      ...result.rows.map(item => ({
        id: item.id,
        nameArea: '',
        searchResult: item.name
      }))
    );
    page.value = number + 1;
    total.value = result.count;
  } catch {
    if (current === generation) failed.value = true;
  } finally {
    if (current === generation) loading.value = false;
  }
}

/** Следующая страница дополняет список, когда пользователь прокручивает поиск. */
function loadMore(): void {
  if (!loading.value && !failed.value && results.value.length < total.value)
    void load(page.value);
}

/** В ссылке сохраняются и тип, и номер выбранного объекта. */
async function chooseObject(result: { [key: string]: unknown }): Promise<void> {
  if (!chosenType.value || typeof result.id !== 'number') return;

  await router.replace({
    name: 'mobile-revision-entry',
    params: {
      entityType: chosenType.value,
      materialId: result.id
    }
  });
}

watch(
  [chosenType, search],
  ([type], _, onCleanup) => {
    ++generation;
    page.value = 0;
    total.value = 0;
    results.value = [];
    failed.value = false;
    loading.value = Boolean(type);
    if (!type) return;

    const timer = setTimeout(() => void load(0), search.value ? 220 : 0);
    onCleanup(() => clearTimeout(timer));
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  ++generation;
});
</script>

<style scoped>
.revision-object-picker__type {
  position: relative;
}

.revision-object-picker__type :deep(.select-list-yui-kit__list) {
  position: absolute;
  inset-inline: 0;
  /* Позиция от верхней границы окна здесь заменяется границей поля. */
  top: 100% !important;
  box-sizing: border-box;
  width: auto;
}

.revision-object-picker__search :deep(.result-yui-kit__list) {
  box-sizing: border-box;
}

.revision-object-picker__search
  :deep(.result-yui-kit__list__item > :not(:last-child)) {
  display: none;
}

.revision-object-picker__search
  :deep(.result-yui-kit__list__item > span:last-child) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
