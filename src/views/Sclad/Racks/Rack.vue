<template>
  <BasePage data-testid="Rack">
    <template #title> {{ $tt('views.racks.title') }} </template>
    <template #default>
      <div class="racks" data-testid="Rack-Div-MainContainer">
        <PaginationTable
          class="racks__table"
          :show-search="false"
          ref="tableRackRef"
          :items="state.allRacks"
          :count="state.allRacksCount"
          :title="$tt('views.racks.title')"
          type="item"
          :item-id="state.selectedRackId"
          @pagination-function="unmountPaginationFetch"
          @unmount-clear-items="clearAllRacks"
          @change="clickItem"
          data-testid="Rack-PaginationTable"
        />
        <div class="racks__buttons" data-testid="Rack-Div-BtnControl">
          <YButton
            @click="createRack"
            data-testid="Rack-Button-Create"
            size="small"
          >
            <YIcon width="16" height="16" name="plus" />
            {{ $tt('views.buttons.create') }}
          </YButton>
          <YButton
            :disabled="!state.selectedRackId"
            @click="editRack"
            data-testid="Rack-Button-Edit"
            size="small"
          >
            <template v-slot:left-icon>
              <YIcon width="16" height="16" name="editing" />
            </template>
            {{ $tt('views.buttons.edit') }}
          </YButton>
          <YButton
            :disabled="!state.selectedRackId"
            @click="state.banDialogOpen = true"
            data-testid="Rack-Button-Archive"
            size="small"
          >
            <template v-slot:left-icon>
              <YIcon width="16" height="16" name="archive" />
            </template>
            {{ $tt('views.buttons.archive') }}
          </YButton>
        </div>
      </div>
      <Loader v-if="state.loader" data-testid="Rack-Loader" />
      <ModalConfirm
        :open="state.banDialogOpen"
        @unmount-confirm="banned"
        @unmount-close="state.banDialogOpen = false"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите перенести в архив “{{
            state.selectedRackName
          }}”?
        </template>
      </ModalConfirm>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useRackStore } from '@/stores/rack';
import PaginationTable from '@/UI/PaginationTable.vue';
import { showMessage } from '@/utils';
import { ModelRack, openInNewTab } from '@sep-erp-server/zod-shared';
import { reactive, computed, ref } from 'vue';

import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { useRouter } from 'vue-router';

const rackStore = useRackStore();
const router = useRouter();

const state = reactive({
  loader: false,
  banDialogOpen: false,
  selectedRackId: null,
  selectedRackName: null,
  allRacks: computed(() => rackStore.allRacks),
  allRacksCount: computed(() => rackStore.allRacksCount)
});
const tableRackRef = ref(null);

const unmountPaginationFetch = async (data: {
  page: number;
}): Promise<void> => {
  state.loader = true;
  await rackStore.getAllRacks({ page: data.page });
  state.loader = false;
};

const clearAllRacks = (): void => {
  rackStore.clearRacks();
};

const clickItem = async (rack: ModelRack): Promise<void> => {
  if (!rack?.id) {
    state.selectedRackId = null;
    return;
  }
  state.selectedRackId = rack.id;
  state.selectedRackName = state.allRacks.find(
    entity => entity.id === rack.id
  )?.name;
};

const createRack = (): void => {
  const route = router.resolve({
    name: 'rack-create'
  });
  openInNewTab(route.fullPath);
};

const banned = async (): Promise<void> => {
  if (!state.selectedRackId) {
    showMessage(' ', 'Сначала выберите стеллаж', 'w');
    return;
  }
  await rackStore.banRack(state.selectedRackId);
  state.selectedRackId = null;
};

const editRack = (): void => {
  if (!state.selectedRackId) {
    showMessage(' ', 'Сначала выберите стеллаж', 'w');
    return;
  }

  const route = router.resolve({
    name: 'rack-edit',
    params: { id: state.selectedRackId }
  });

  openInNewTab(route.fullPath);
};
</script>

<style scoped>
.racks {
  display: grid;
  grid-template-columns: 0.25fr;
  justify-items: start;
  gap: 15px;
}

.racks__table {
  & :deep(.table-yui-kit__border) {
    --width: calc(100vw / 3 - 122px);
    margin: 10px;
    width: var(--width);
  }
}

.racks__buttons {
  display: grid;
  grid-auto-flow: column;
  justify-self: end;
  gap: 10px;
}
</style>
