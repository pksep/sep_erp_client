<template>
  <div data-testid="Rack-Div-Container">
    <h3 data-testid="Rack-Heading-Title">Стеллажи</h3>
    <div class="main-container" data-testid="Rack-Div-MainContainer">
      <PaginationTable
        :width="350"
        :show-search="false"
        ref="tableRackRef"
        :items="state.allRacks"
        :count="state.allRacksCount"
        :title="'Стеллажи'"
        :type="'rack'"
        :item-id="state.selectedRackId"
        @pagination-function="unmountPaginationFetch"
        @unmount-clear-items="clearAllRacks"
        @change="clickItem"
        data-testid="Rack-PaginationTable-AllRacks"
      />
      <div class="btn-control" data-testid="Rack-Div-BtnControl">
        <button
          class="btn-small btn-add"
          @click="createRack"
          data-testid="Rack-Button-Create"
        >
          Создать
        </button>
        <button
          class="btn-small btn-add"
          :disabled="!state.selectedRackId"
          @click="editRack"
          data-testid="Rack-Button-Edit"
        >
          Редактировать
        </button>
        <button
          class="btn-small btn-del"
          :disabled="!state.selectedRackId"
          @click="banRack"
          data-testid="Rack-Button-Archive"
        >
          В архив
        </button>
      </div>
    </div>

    <Loader v-if="state.loader" data-testid="Rack-Loader" />
  </div>
</template>
<script setup lang="ts">
import { useRackStore } from '@/stores/rack';
import PaginationTable from '@/UI/PaginationTable.vue';
import { showMessage } from '@/utils';
import { openInNewTab } from '@sep-erp-server/zod-shared';
import { reactive, computed, ref } from 'vue';

const rackStore = useRackStore();

const state = reactive({
  loader: false,
  selectedRackId: null,
  allRacks: computed(() => rackStore.allRacks),
  allRacksCount: computed(() => rackStore.allRacksCount)
});
const tableRackRef = ref(null);

const unmountPaginationFetch = async data => {
  state.loader = true;
  await rackStore.getAllRacks({ page: data.page });
  state.loader = false;
};

const clearAllRacks = () => {
  rackStore.clearRacks();
};

const clickItem = async rack => {
  if (!rack?.id) {
    state.selectedRackId = null;
    return;
  }
  state.selectedRackId = rack.id;
};

const createRack = () => {
  openInNewTab(`/racks/create`);
};

const banRack = async () => {
  if (!state.selectedRackId) {
    showMessage(' ', 'Сначала выберите стеллаж', 'w');
    return;
  }
  const res = await rackStore.banRack(state.selectedRackId);
  if (res.id) showMessage('', 'Стеллаж отправлен в архив', 's');
};

const editRack = () => {
  if (!state.selectedRackId) {
    showMessage(' ', 'Сначала выберите стеллаж', 'w');
    return;
  }
  openInNewTab(`/racks/edit/${state.selectedRackId}`);
};
</script>

<style scoped>
.btn-control {
  gap: 15px;
  align-items: flex-start;
}
.btn-control button {
  margin: 2px;
}
.main-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: flex-start;
}
</style>
