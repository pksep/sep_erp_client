<template>
  <main class="mobile-app">
    <RouterLink class="mobile-back" :to="{ name: 'mobile-apps' }">
      <YIcon aria-hidden="true" name="chevron-left" /> Приложения
    </RouterLink>
    <h1>Ревизия</h1>
    <RouterLink
      v-if="canUpdate"
      class="mobile-primary"
      :to="{ name: 'mobile-revision-entry' }"
      >Новая операция</RouterLink
    >
    <section>
      <h2>Мои последние операции</h2>
      <p v-if="loading" role="status">Загрузка…</p>
      <button v-else-if="failed" class="mobile-row" @click="load">
        Повторить загрузку
      </button>
      <p v-else-if="!rows.length">Операций пока нет</p>
      <ul v-else class="mobile-list">
        <li v-for="row in rows" :key="row.id">
          <component
            :is="canUpdate && row.entity?.name ? RouterLink : 'div'"
            class="mobile-row"
            :to="
              canUpdate
                ? {
                    name: 'mobile-revision-entry',
                    params: { materialId: row.entity_id }
                  }
                : undefined
            "
          >
            <span class="row-info"
              ><strong>{{ row.entity?.name || 'Материал удалён' }}</strong
              ><time>{{ formatDate(row.createdAt) }}</time></span
            >
            <strong class="row-count">{{
              signed.format(row.new_count - row.last_count)
            }}</strong>
          </component>
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import type { ModelRevision } from '@pksep/zod-shared';
import useSclad from '@/api/sclad';
import { usePermissionsStore } from '@/stores/permissions';
import { showMessage } from '@/utils';

const permissions = usePermissionsStore();
const canUpdate = computed(() =>
  permissions.can('warehouse.revision', 'update')
);
const { getMyMaterialRevisions } = useSclad();
const rows = ref<ModelRevision[]>([]);
const loading = ref(true);
const failed = ref(false);
const signed = new Intl.NumberFormat('ru-RU', { signDisplay: 'exceptZero' });
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'short',
  timeStyle: 'short'
});

const formatDate = (value: string | Date): string =>
  dateFormat.format(new Date(value));

/** Заново получает личную историю при возврате после проведения. */
const load = async (): Promise<void> => {
  loading.value = true;
  failed.value = false;
  try {
    rows.value = (await getMyMaterialRevisions()).rows;
  } catch {
    failed.value = true;
    showMessage('', 'Не удалось загрузить операции', 'e');
  } finally {
    loading.value = false;
  }
};

onMounted(load);
</script>
