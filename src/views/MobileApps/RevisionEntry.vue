<template>
  <main class="mobile-app">
    <RouterLink class="mobile-back" :to="{ name: 'mobile-revision' }">
      <YIcon aria-hidden="true" name="chevron-left" /> Ревизия
    </RouterLink>
    <h1>Новая операция</h1>
    <div v-if="!material" class="mobile-search">
      <label for="material-search">Материал</label>
      <input
        id="material-search"
        v-model="search"
        autocomplete="off"
        placeholder="Поиск по названию или алиасу"
        type="search"
        :disabled="selecting"
        @focus="openSearch"
        @keydown.esc="searchOpen = false"
      />
      <p v-if="selecting" role="status">Загрузка материала…</p>
      <section
        v-else-if="searchOpen"
        aria-label="Выбор материала"
        class="material-options"
      >
        <p v-if="searching" role="status">Поиск…</p>
        <button
          v-else-if="searchFailed"
          class="mobile-row"
          type="button"
          @click="findMaterials(nextPage)"
        >
          Повторить поиск
        </button>
        <p v-else-if="!options.length">Материалы не найдены</p>
        <button
          v-for="item in options"
          :key="item.id"
          class="mobile-row"
          type="button"
          @click="selectMaterial(item.id)"
        >
          {{ item.name }}
        </button>
        <button
          v-if="!searching && !searchFailed && options.length < total"
          class="mobile-row"
          type="button"
          @click="findMaterials(nextPage)"
        >
          Показать ещё
        </button>
      </section>
    </div>
    <form v-else @submit.prevent="submit">
      <div class="material-heading">
        <h2>Материал</h2>
        <button
          class="mobile-link"
          type="button"
          :disabled="saving"
          @click="changeMaterial"
        >
          Изменить
        </button>
      </div>
      <article class="material-card">
        <img
          v-if="material.photo && !photoFailed"
          class="material-photo"
          :alt="material.name"
          :src="getFileReadUrl(material.photo)"
          @error="photoFailed = true"
        />
        <strong class="material-name">{{ material.name }}</strong>
        <p v-if="aliases">{{ aliases }}</p>
        <p v-if="classification">{{ classification }}</p>
        <p>
          На складе <b>{{ material.quantity }} {{ unit }}</b>
        </p>
      </article>
      <fieldset class="mobile-direction" :disabled="saving">
        <legend class="sr-mobile">Операция</legend>
        <label
          v-for="item in directions"
          :key="item.sign"
          :class="{ active: sign === item.sign }"
        >
          <input
            v-model="sign"
            name="direction"
            type="radio"
            :value="item.sign"
          />{{ item.label }}
        </label>
      </fieldset>
      <label for="material-amount"
        >Количество{{ unit ? ', ' + unit : '' }}</label
      >
      <input
        id="material-amount"
        v-model="amount"
        inputmode="numeric"
        max="2147483647"
        min="1"
        placeholder="0"
        step="1"
        type="number"
        required
        :disabled="saving"
      />
      <button class="mobile-primary" type="submit" :disabled="!valid || saving">
        {{ saving ? 'Проведение…' : 'Провести' }}
      </button>
    </form>
  </main>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch
} from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { v4 as uuid } from 'uuid';
import { RevisionEntityTypes } from '@pksep/zod-shared';
import { getFileReadUrl } from '@/utils/file-source';
import { $tt } from '@/utils/translate';
import useSclad from '@/api/sclad';
import type { IRevisionMaterial } from '@/api/interface/sclad.interface';
import { useAuthStore } from '@/stores/auth';
import { showMessage } from '@/utils';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const { fetchRemainsPagination, getRevisionMaterial, adjustMaterial } =
  useSclad();
const directions = [
  { sign: -1, label: 'Списать' },
  { sign: 1, label: 'Увеличить' }
];
const sign = ref(-1);
const amount = ref<number | string>('');
const material = ref<IRevisionMaterial | null>(null);
const photoFailed = ref(false);
const search = ref('');
const options = ref<{ id: number; name: string }[]>([]);
const searchOpen = ref(false);
const searching = ref(false);
const nextPage = ref(0);
const total = ref(0);
const searchFailed = ref(false);
const selecting = ref(false);
const saving = ref(false);
let sequence = 0;
let timer: ReturnType<typeof setTimeout>;

const unit = computed(() =>
  material.value?.baseUnit
    ? $tt('unitDefignation', material.value.baseUnit)
    : ''
);
const aliases = computed(() => material.value?.aliases.join(', '));
const classification = computed(() =>
  [material.value?.type, material.value?.subtype].filter(Boolean).join(' / ')
);
const valid = computed(
  () =>
    Number.isInteger(Number(amount.value)) &&
    Number(amount.value) > 0 &&
    Number(amount.value) <= 2147483647
);

/** Загружает варианты со склада. Поздний ответ предыдущего поиска пропускается. */
const findMaterials = async (pageNumber = 0): Promise<void> => {
  const current = ++sequence;
  searching.value = true;
  searchFailed.value = false;
  if (pageNumber === 0) {
    options.value = [];
    nextPage.value = 0;
    total.value = 0;
  }
  try {
    const page = await fetchRemainsPagination({
      entityType: RevisionEntityTypes.material,
      page: pageNumber,
      searchString: search.value.trim()
    });
    if (current !== sequence) return;
    options.value.push(...page.rows.map(({ id, name }) => ({ id, name })));
    total.value = page.count;
    nextPage.value = pageNumber + 1;
  } catch {
    if (current === sequence) searchFailed.value = true;
  } finally {
    if (current === sequence) searching.value = false;
  }
};

const openSearch = (): void => {
  if (searchOpen.value) return;
  searchOpen.value = true;
  void findMaterials();
};

watch(search, () => {
  ++sequence;
  clearTimeout(timer);
  options.value = [];
  searching.value = true;
  searchOpen.value = true;
  timer = setTimeout(findMaterials, 220);
});

/** По ссылке из личной истории запрашивается актуальная карточка материала. */
const selectMaterial = async (id: number): Promise<void> => {
  clearTimeout(timer);
  const current = ++sequence;
  selecting.value = true;
  photoFailed.value = false;
  searchOpen.value = false;
  try {
    const result = await getRevisionMaterial(id);
    if (current === sequence) material.value = result;
  } catch (error) {
    if (current === sequence)
      showMessage(
        '',
        error instanceof Error ? error.message : 'Не удалось открыть материал',
        'e'
      );
  } finally {
    if (current === sequence) selecting.value = false;
  }
};

const changeMaterial = async (): Promise<void> => {
  material.value = null;
  amount.value = '';
  await nextTick();
  document.getElementById('material-search')?.focus();
};

/** При разрыве связи повтор отправляет тот же идентификатор операции. */
const submit = async (): Promise<void> => {
  if (!material.value || !valid.value || saving.value) return;
  saving.value = true;
  const materialId = material.value.id;
  const delta = sign.value * Number(amount.value);
  const key = `mobile-revision:${auth.getAuth.id}:${materialId}:${delta}`;
  try {
    const requestId = sessionStorage.getItem(key) || uuid();
    sessionStorage.setItem(key, requestId);
    const revisionId = await adjustMaterial({ materialId, delta, requestId });
    if (!Number.isInteger(revisionId) || revisionId <= 0)
      throw new Error('Не удалось подтвердить проведение ревизии');
    sessionStorage.removeItem(key);
    await router.replace({ name: 'mobile-revision' });
  } catch (error) {
    showMessage(
      '',
      error instanceof Error ? error.message : 'Не удалось провести ревизию',
      'e'
    );
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  const id = Number(route.params.materialId);
  if (id) void selectMaterial(id);
});

onBeforeUnmount(() => {
  clearTimeout(timer);
  ++sequence;
});
</script>
