<template>
  <div>
    <div class="nav-base-file-page">
      <div class="left-div-bfp">
        <h3>База материалов</h3>
        <div class="nav-base-file-page">
          <div class="cont">
            <MaterialTableList @set_material="unmount_set_material" />
            <div
              class="btn-control"
              style="margin-top: 10px"
              v-if="state.hasAcess"
            >
              <button
                class="btn-small btn-add"
                @click="router.push({ path: `/material/add/create/0` })"
              >
                Создать
              </button>
              <button class="btn-small btn-add" @click="createCopy">
                Создать копированием
              </button>
              <button class="btn-small" @click="editMaterial">
                Редактировать
              </button>
            </div>
            <div class="btn-control" v-if="state.hasAcess">
              <button class="btn-small" @click="banMaterial">В архив</button>
            </div>
          </div>
          <TableNode v-if="state.material" :izd="state.material" />
        </div>
      </div>
      <Loader v-if="state.loader" />
    </div>
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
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
.cont {
  display: flex;
  flex-direction: column;
}

.nav-base-file-page {
  display: flex;
}
</style>
