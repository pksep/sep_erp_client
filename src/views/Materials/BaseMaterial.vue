<template>
  <main>
    <h3 class="material-head">База материалов</h3>
    <section class="material-section">
      <MaterialTableList
        @set_material="unmount_set_material"
        @click="val => (state.isDisabled = val)"
      />
      <div class="btn-control" style="margin-top: 10px" v-if="state.hasAcess">
        <YButton
          size="small"
          type="primary"
          @click="router.push({ path: `/material/add/create/0` })"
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
          @click="editMaterial"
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
          @click="banMaterial"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="archive" />
          </template>
          Архив
        </YButton>
      </div>
    </section>
    <TableNode v-if="state.material" :izd="state.material" />
    <Loader v-if="state.loader" />
  </main>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils';
import MaterialTableList from '@/components/Materials/MaterialTableList';
import TableNode from '@/components/Materials/TableNode';
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { useMaterialStore } from '@/stores/material';

const materialStore = useMaterialStore();
const authStore = useAuthStore();
const router = useRouter();

const state = reactive({
  material: null,
  loader: false,
  isDisabled: true,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  )
});

const unmount_set_material = material => {
  state.material = material;
};

const editMaterial = () => {
  if (!state.material) return 0;
  router.push({
    path: `/material/add/edit/${state.material.id}`
  });
};

const createCopy = () => {
  if (!state.material) return 0;
  router.push({
    path: `/material/add/copy/${state.material.id}`
  });
};

const banMaterial = async () => {
  if (!state.material.id) return 0;

  state.loader = true;
  const res = await materialStore.bannedMaterial(state.material.id);
  if (!res) return showMessage('', 'Произошла ошибка', 'e');
  showMessage('', 'Материал перемещен в архив', 's');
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
</style>
