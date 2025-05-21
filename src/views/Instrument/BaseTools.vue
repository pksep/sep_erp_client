<template>
  <main>
    <h3>База инструмента и оснастки</h3>
    <TableInstrumentList />
    <div class="action-btns" v-if="state.hasAcess">
      <YButton
        size="small"
        @click="$router.push({ path: '/instrument/add/create/' })"
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Создать
      </YButton>
      <YButton
        size="small"
        :disabled="!state.isSelected"
        @click="
          $router.push({
            path: `/instrument/edit/true/${state.getOneNameInstrument.id}`
          })
        "
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="plus" />
        </template>
        Создать копированием
      </YButton>
      <YButton
        size="small"
        :disabled="!state.isSelected"
        @click="
          $router.push({
            path: `/instrument/edit/false/${state.getOneNameInstrument.id}`
          })
        "
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="editing" />
        </template>
        Редактировать
      </YButton>
      <YButton size="small" :disabled="!state.isSelected" @click="openBan">
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="archive" />
        </template>
        Архив
      </YButton>
    </div>
  </main>
  <BanDialog
    :dialogOpen="state.banDialogOpen"
    :name="state.getOneNameInstrument?.name"
    @ban="banned"
  />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import BanDialog from '@/UI/BanDialog';
import TableInstrumentList from '@/components/Instrument/TableInstrumentList';

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  itemFiles: null,
  showFile: false,
  showIs: false,
  parametrs: null,
  banDialogOpen: false,
  showProviders: false,
  span: null,
  loader: false,
  isSelected: false,

  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banned = async (): Promise<void> => {
  if (!state.getOneNameInstrument) return;
  await instrumentStore.banNameInstrument(state.getOneNameInstrument.id);
  state.banDialogOpen = false;
  state.isSelected = false;
};

watch(
  () => state.getOneNameInstrument,
  () => {
    if (state.getOneNameInstrument) state.isSelected = true;
  }
);
</script>

<style scoped>
main {
  display: grid;
  justify-content: start;
}

h3 {
  font-size: 18px;
  margin-top: 10px;
  margin-bottom: 15px;
}

.action-btns {
  margin-top: 10px;
  display: flex;
  justify-content: end;
  gap: 10px;
}
</style>
