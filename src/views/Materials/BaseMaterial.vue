<template>
  <main>
    <h3 class="material-head">База материалов</h3>
    <section class="material-section">
      <MaterialTableList @set="unmountSet" />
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
          @click="
            $router.push({
              path: `/material/add/copy/${selectedMaterial.id}`
            })
          "
          :disabled="!selectedMaterial?.id"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="plus" />
          </template>
          Создать копированием
        </YButton>
        <YButton
          size="small"
          type="primary"
          @click="
            router.push({ path: `/material/add/edit/${selectedMaterial.id}` })
          "
          :disabled="!selectedMaterial?.id"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="editing" />
          </template>
          Редактировать
        </YButton>
        <YButton
          size="small"
          type="primary"
          @click="openBan"
          :disabled="!selectedMaterial?.id"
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
    :name="selectedMaterial?.name"
    @ban="banMaterial"
  />
</template>
<script setup lang="ts">
import { showMessage } from '@/utils';
import MaterialTableList from '@/components/Materials/MaterialTableList';
import { computed, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { useMaterialStore } from '@/stores/material';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import BanDialog from '@/UI/BanDialog';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const router = useRouter();

const selectedMaterial = computed(() => materialStore.getOneMaterial);

watch(selectedMaterial, () => {
  console.log(selectedMaterial);
});

const state = reactive({
  selected: {
    [PaginationTableTypes.type]: null,
    [PaginationTableTypes.subtype]: null,
    [PaginationTableTypes.item]: null
  },
  loader: false,
  banDialogOpen: false,
  keyModals: 0,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  )
});

const unmountSet = (el, type): void => {
  state.selected[type] = el;
};

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banMaterial = async (): Promise<void> => {
  if (!selectedMaterial.value.id) return;

  state.loader = true;
  const res = await materialStore.bannedMaterial(selectedMaterial.value.id);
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
