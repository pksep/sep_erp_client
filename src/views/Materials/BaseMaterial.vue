<template>
  <main>
    <h3 class="material-head">База материалов</h3>
    <section class="material-section">
      <MaterialTableList
        @set="unmountSet"
        @click="val => (state.isDisabled = val)"
      />
      <div class="material-btns" v-if="state.hasAcess">
        <YButton
          size="small"
          type="primary"
          @click="$router.push({ path: '/material/add/create/0' })"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Создать
        </YButton>
        <YButton
          size="small"
          type="primary"
          :disabled="state.isDisabled"
          @click="createCopy"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Создать копированием
        </YButton>
        <YButton
          size="small"
          type="primary"
          :disabled="state.isDisabled"
          @click="edit"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="editing" />
          </template>
          Редактировать
        </YButton>
        <YButton
          size="small"
          type="primary"
          :disabled="state.isDisabled"
          @click="openBan"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="archive" />
          </template>
          Архив
        </YButton>
      </div>
    </section>
    <Loader v-if="state.loader" />
  </main>
  <BanDialog
    :dialogOpen="state.banDialogOpen"
    :name="state.material?.name"
    @ban="banMaterial"
  />
  <ModalAddEditMat
    @unmount="unmount"
    :typeObject="state.typeObject"
    :typeMaterial="state.selected.material"
    v-if="state.keyModals"
    :key="state.keyModals"
    :instance="Number(route.params.instance)"
    :type_open="state.typeOpenModal"
  />
</template>
<script setup lang="ts">
import { showMessage } from '@/utils';
import MaterialTableList from '@/components/Materials/MaterialTableList';
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter, useRoute } from 'vue-router';
import { useMaterialStore } from '@/stores/material';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import ModalAddEditMat from '@/components/Materials/ModalAddEditMat';
import BanDialog from '@/UI/BanDialog';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const state = reactive({
  selected: {
    [PaginationTableTypes.type]: null,
    [PaginationTableTypes.subtype]: null,
    [PaginationTableTypes.item]: null
  },
  loader: false,
  banDialogOpen: false,
  isDisabled: true,
  keyModals: 0,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  )
});

const unmountSet = (el, type): void => {
  state.selected[type] = el;
};

const createCopy = (): void => {
  if (!state.material) return 0;
  router.push({
    path: `/material/add/copy/${state.material.id}`
  });
};

const edit = (): void => {
  Object.entries(state.selected).map(([type, item]) => {
    if (item !== null) {
      switch (type) {
        case PaginationTableTypes.type:
          state.typeOpenModal = 'edit';
          state.typeObject = type;
          return;
        case PaginationTableTypes.subtype:
          state.typeOpenModal = 'edit';
          state.typeObject = type;
          return;
        case PaginationTableTypes.item:
          router.push({ path: `/material/add/edit/${item.id}` });
          break;
        default:
          break;
      }
    }
  });
  state.keyModals = random(1, 999);
};

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banMaterial = async (): Promise<void> => {
  if (!state.material.id) return 0;

  state.loader = true;
  const res = await materialStore.bannedMaterial(state.material.id);
  if (!res) return showMessage('', 'Произошла ошибка', 'e');
  showMessage('', 'Материал перемещен в архив', 's');
  state.banDialogOpen = false;
  state.loader = false;
};
</script>
<style scoped>
.material-section {
  display: grid;
  justify-content: start;
  gap: 15px;
}

.material-head {
  font-size: 18px;
  margin-top: 10px;
  margin-bottom: 15px;
}

.material-btns {
  display: grid;
  justify-self: end;
  grid-auto-flow: column;
  margin-top: -5px;
  gap: 10px;
}
</style>
