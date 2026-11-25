<template>
  <div class="revision-history">
    <YButton
      v-if="canUpdate"
      class="revision-history__new"
      size="small"
      @click="router.push({ name: 'mobile-revision-entry' })"
    >
      <template #left-icon
        ><YIcon aria-hidden="true" height="16" name="plus" width="16"
      /></template>
      Новая операция
    </YButton>
    <SectionBlock>
      <template #title><BaseTitle>Мои последние операции</BaseTitle></template>
      <span v-if="loading" role="status">Загрузка…</span>
      <YButton
        v-else-if="failed"
        class="revision-history__retry"
        size="small"
        type="secondary"
        @click="load"
      >
        Повторить загрузку
      </YButton>
      <span v-else-if="!rows.length">Операций пока нет</span>
      <YTableSimple v-else aria-label="Мои последние операции">
        <template #head>
          <YHeadTableRow>
            <YTableTh scope="col">Материал</YTableTh>
            <YTableTh class="revision-history__delta-column" scope="col"
              >Изменение</YTableTh
            >
          </YHeadTableRow>
        </template>
        <template #body>
          <YTableRow
            v-for="row in rows"
            :key="row.id"
            class="revision-history__row"
          >
            <YTableTd class="revision-history__material">
              <RouterLink
                v-if="canUpdate && row.entity?.name"
                class="link revision-history__material-link"
                :to="{
                  name: 'mobile-revision-entry',
                  params: { materialId: row.entity_id }
                }"
              >
                {{ row.entity.name }}
              </RouterLink>
              <span v-else>{{ row.entity?.name || 'Материал удалён' }}</span>
              <time>{{ formatDate(row.createdAt) }}</time>
            </YTableTd>
            <YTableTd class="center revision-history__delta">{{
              signed.format(row.new_count - row.last_count)
            }}</YTableTd>
          </YTableRow>
        </template>
      </YTableSimple>
    </SectionBlock>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { ModelRevision } from '@pksep/zod-shared';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import SectionBlock from '@/UI/Block/SectionBlock.vue';
import useSclad from '@/api/sclad';
import { usePermissionsStore } from '@/stores/permissions';
import { showMessage } from '@/utils';

const router = useRouter();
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

<style scoped>
.revision-history {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 15px;
}

.revision-history__new {
  justify-self: start;
}

.revision-history__retry {
  align-self: flex-start;
}

.revision-history__row {
  position: relative;
}

.revision-history__material,
.revision-history__delta {
  overflow-wrap: anywhere;
}

.revision-history__material time {
  display: block;
  color: var(--text-secondary);
}

.revision-history__material-link::after {
  content: '';
  position: absolute;
  inset: 0;
}

.revision-history__delta-column {
  width: 35%;
}
</style>
