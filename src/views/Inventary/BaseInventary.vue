<template>
  <h3 class="inventary__heading">База техники и инвентаря</h3>
  <main class="inventary">
      <Filter />
      <TableInventaryList />
      <div
        class="inventary__btns"
        v-if="state.hasAcess"
      >
        <YButton
          size="small"
          type="primary"
          @click="$router.push({ path: '/inventary/create/' })"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Создать
        </YButton>
        <YButton size="small" type="primary" disabled @click="copy">
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Создать копированием
        </YButton>
        <YButton size="small" type="primary" disabled @click="edit">
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="editing" />
          </template>
          Редактировать
        </YButton>
        <YButton size="small" type="primary" disabled @click="banned">
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="archive" />
          </template>
          В архив
        </YButton>
      </div>
    <Loader v-if="state.loader" />
  </main>
</template>

<script setup lang="ts">
import { random, isEmpty } from 'lodash';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useInventaryStore } from '@/stores/inventary';
import { useAuthStore } from '@/stores/auth';
import TableInventaryList from '@/components/Inventary/TableInventaryList';
import Filter from "@/UI/Filter"

const router = useRouter();
const authStore = useAuthStore();
const inventaryStore = useInventaryStore();

const state = reactive({
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  span: null,
  loader: false,

  getOneInventary: computed(() => inventaryStore.getOneInventary),
  hasRoleAcess: computed(() => authStore.hasRoleAccess),

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTech', 'changeEverything')
  )
});

const edit = () => {
  if (!state.getOneInventary) return 0;
  router.push({ path: `/inventary/edit/${state.getOneInventary.id}` });
};

const copy = () => {
  if (!state.getOneInventary) return 0;
  router.push({ path: `/inventary/copy/${state.getOneInventary.id}` });
};

const banned = async () => {
  if (!state.getOneInventary) return 0;
  await inventaryStore.banInventary(state.getOneInventary.id);
};

const setDocs = dc => {
  state.itemFiles = dc;
};

const openDock = () => {
  if (isEmpty(state.itemFiles)) return 0;
  state.showFile = true;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

const providershow = () => {
  if (state.getOneInventary.providers.length) {
    state.keyProvidersModal = random(1, 999);
    state.showProviders = true;
  }
};
</script>

<style scoped>
.inventary__heading {
  font-size: 18px;
  margin-top: 8px;
  margin-bottom: 15px;
}

.inventary {
  display: grid;
  gap: 15px;
}

.inventary__btns {
  display: flex;
  margin-top: -5px;
  justify-self: end;
  gap: 10px;
}
</style>
