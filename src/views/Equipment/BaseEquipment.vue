<template>
  <h3>База Оборудования</h3>
  <div class="main_content">
    <div class="body_table">
      <TableEquipmentList />
      <div
        class="btn-control btn-control-eq-w"
        style="margin-top: 10px"
        v-if="state.hasAcess"
      >
        <button
          class="btn-small btn-add"
          @click="$router.push({ path: '/equipment/add' })"
        >
          Создать
        </button>
        <button class="btn-small btn-add" @click="copyEquipment">
          Создать копированием
        </button>
        <button class="btn-small" @click="edit">Редактировать</button>
      </div>
      <div class="btn-control btn-control-eq-w" v-if="state.hasAcess">
        <button class="btn-small" @click="banned">В архив</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { isEmpty, random } from 'lodash';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useEquipmentStore } from '@/stores/equipment';
import { useAuthStore } from '@/stores/auth';
import TableEquipmentList from '@/components/Equipment/TableEquipmentList';

const authStore = useAuthStore();
const equipmentStore = useEquipmentStore();
const router = useRouter();
const state = reactive({
  loader: false,
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),

  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  ),

  equipment: computed(() => equipmentStore.equipment),
  getAuth: computed(() => authStore.getAuth)
});

const edit = () => {
  if (isEmpty(state.equipment)) return 0;
  router.push({ path: `/equipment/edit/false/${state.equipment.id}` });
};

const copyEquipment = () => {
  if (isEmpty(state.equipment)) return 0;
  router.push({ path: `/equipment/edit/true/${state.equipment.id}` });
};

const banned = async () => {
  if (isEmpty(state.equipment)) return 0;
  await equipmentStore.banEquipment(state.equipment.id);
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

.btn-control-eq-w {
  width: 1100px;
}
</style>
