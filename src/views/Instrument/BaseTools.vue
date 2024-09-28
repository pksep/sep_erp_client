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
        <YButton size="small" :disabled="state.isDisabled" @click="banned">
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="archive" />
          </template>
          Архив
        </YButton>
      </div>
    </section>
    <Loader v-if="state.loader" />
  </main>
</template>
<script setup lang="ts">
import { isEmpty, random } from 'lodash';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import TableInstrumentList from '@/components/Instrument/TableInstrumentList';
const router = useRouter();

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  itemFiles: null,
  showFile: false,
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

const addCopy = () => {
  if (!state.getOneNameInstrument) return 0;
  router.push({
    path: `/instrument/edit/true/${state.getOneNameInstrument.id}`
  });
};

const banned = async () => {
  if (!state.getOneNameInstrument) return 0;
  await instrumentStore.banNameInstrument(state.getOneNameInstrument.id);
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
  if (state.getOneNameInstrument.providers.length > 0) {
    state.keyProvidersModal = random(1, 999);
    state.showProviders = true;
  }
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
