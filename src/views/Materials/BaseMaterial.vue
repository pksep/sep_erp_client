<template>
  <main>
    <h3>База материалов</h3>
    <MaterialTableList light />
    <div class="action-btns" v-if="state.hasAccess">
      <YButton
        size="small"
        type="primary"
        @click="$router.push({ path: '/material/add' })"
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
            path: `/material/edit/true/${state.selectedMaterial?.id}`
          })
        "
        :disabled="!state.isSelected"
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
          router.push({
            path: `/material/edit/false/${state.selectedMaterial?.id}`
          })
        "
        :disabled="!state.isSelected"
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
        :disabled="!state.isSelected"
      >
        <template v-slot:left-icon>
          <YIcon width="16" height="16" name="archive" />
        </template>
        Архив
      </YButton>
    </div>
    <Loader v-if="state.loader" />
  </main>
  <BanDialog
    :dialog-open="state.banDialogOpen"
    :name="state.selectedMaterial?.name"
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
import BanDialog from '@/UI/BanDialog';
import Loader from '@/UI/Loader.vue';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const router = useRouter();

const state = reactive({
  loader: false,
  banDialogOpen: false,
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  ),
  isSelected: false,
  selectedMaterial: computed(() => materialStore.getOneMaterial)
});

const openBan = (): void => {
  state.banDialogOpen = !state.banDialogOpen;
};

const banMaterial = async (): Promise<void> => {
  if (!state.selectedMaterial) return;

  state.loader = true;
  const res = await materialStore.bannedMaterial(state.selectedMaterial.id);
  if (!res) return showMessage('', 'Произошла ошибка', 'e');
  showMessage('', 'Материал перемещен в архив', 's');
  state.banDialogOpen = false;
  state.loader = false;
  state.isSelected = false;
};

watch(
  () => state.selectedMaterial,
  () => {
    if (state.selectedMaterial) state.isSelected = true;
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
