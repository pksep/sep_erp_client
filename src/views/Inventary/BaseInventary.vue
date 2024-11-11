<template>
  <h3>База техники и инвентаря</h3>
  <div class="main_content">
    <div class="body_table">
      <TableInventaryList />
      <div
        class="btn-control btn-control-tools-w"
        style="margin-top: 10px"
        v-if="state.hasAcess"
      >
        <button
          class="btn-small btn-add"
          @click="$router.push({ path: '/inventary/create/' })"
        >
          Создать
        </button>
        <button class="btn-small btn-add" @click="copy">
          Создать копированием
        </button>
        <button class="btn-small" @click="edit">Редактировать</button>
      </div>
      <div class="btn-control btn-control-tools-w" v-if="state.hasAcess">
        <button class="btn-small" @click="banned">В архив</button>
      </div>
    </div>
    <ModalInformation
      v-if="state.getOneInventary"
      :id="state.getOneInventary.id"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useInventaryStore } from '@/stores/inventary';
import { useAuthStore } from '@/stores/auth';
import TableInventaryList from '@/components/Inventary/TableInventaryList';
import ModalInformation from '@/components/Inventary/ModalInformation';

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
</script>

<style scoped>
.title_span {
  font-weight: bold;
  font-size: 13px;
  color: #009fff;
}

.main_content {
  width: 1600px;
  display: flex;
  flex-direction: row;
}

.body_table {
  width: 1150px;
  display: flex;
  flex-direction: column;
}

.right_info_block {
  width: 450px;
}

.btn-control-tools-w {
  width: 1100px;
}
</style>
