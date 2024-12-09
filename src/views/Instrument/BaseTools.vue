<template>
  <h3 class="basetools__heading">База инструмента и оснастки</h3>

  <main>
    <section class="basetools__section">
      <TableInstrumentList @click="val => (state.isDisabled = val)" />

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
        <YButton size="small" :disabled="state.isDisabled" @click="addCopy">
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Создать копированием
        </YButton>
        <YButton size="small" :disabled="state.isDisabled" @click="edit">
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="editing" />
          </template>
          Редактировать
        </YButton>
        <YButton size="small" :disabled="state.isDisabled" @click="openBan">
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
  <ModalAddEditInstrument
      v-if="state.showIs"
      @unmount="unmount"
      :parametrs="state.parametrs"
      :key="state.keyModals"
    />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import BanDialog from '@/UI/BanDialog';
import TableInstrumentList from '@/components/Instrument/TableInstrumentList';
const router = useRouter();

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  itemFiles: null,
  showFile: false,
  showIs: false,
  parametrs: null,
  keyModals: random(20, 999),
  banDialogOpen: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  span: null,
  loader: false,
  isDisabled: true,

  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const edit = () => {
  if (!state.getOneNameInstrument) return 0;
  router.push({
    path: `/instrument/edit/false/${state.getOneNameInstrument.id}`
  });
};

const addCopy = async res => {
  if (!state.getOneNameInstrument) return 0;
   await instrumentStore.updateTInstrument({
        id: state.instrumentType.id,
        name: res.name,
        instance_type: res.instance_type
      });
  router.push({
    path: `/instrument/edit/true/${state.getOneNameInstrument.id}`
  });
};

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banned = async () => {
  if (!state.getOneNameInstrument) return 0;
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
