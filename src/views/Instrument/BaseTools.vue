<template>
  <h3 class="basetools__heading">База инструмента и оснастки</h3>

  <main>
    <section class="basetools__section">
      <TableInstrumentList />

      <div class="basetools__btns" v-if="state.hasAcess">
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
          :disabled="!state.getOneNameInstrument"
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
          :disabled="!state.getOneNameInstrument"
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
        <YButton
          size="small"
          :disabled="!state.getOneNameInstrument"
          @click="openBan"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="archive" />
          </template>
          Архив
        </YButton>
      </div>
    </section>
  </main>
  <BanDialog
    :dialogOpen="state.banDialogOpen"
    :name="state.getOneNameInstrument?.name"
    @ban="banned"
  />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue';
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

  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banned = async (): void => {
  if (!state.getOneNameInstrument) return;
  await instrumentStore.banNameInstrument(state.getOneNameInstrument.id);
  state.banDialogOpen = false;
};
</script>

<style scoped>
.basetools__heading {
  font-size: 18px;
  margin-top: 8px;
  margin-bottom: 15px;
}

.basetools__btns {
  display: flex;
  margin-top: -5px;
  justify-self: end;
  gap: 10px;
}

.basetools__section {
  display: grid;
  gap: 15px;
}

.right_info_block {
  margin-top: 40px;
  width: 450px;
}
</style>
