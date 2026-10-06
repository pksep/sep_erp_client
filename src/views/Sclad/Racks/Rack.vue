<template>
  <BasePage
    data-testid="Rack"
    data-tour-id="Rack-Main"
    @unmount-support="startThisTour"
  >
    <template #title> {{ $tt('views.racks.title') }} </template>
    <template #default>
      <div class="racks" data-testid="Rack-Div-MainContainer">
        <PaginationTable
          ref="tableRackRef"
          class="racks__table"
          data-testid="Rack-PaginationTable"
          type="item"
          :count="state.allRacksCount"
          :is-loading="state.loader"
          :item-id="state.selectedRackId"
          :items="state.allRacks"
          :search-string="props.q"
          :show-search="false"
          :title="$tt('views.racks.title')"
          @change="clickItem"
          @pagination-function="unmountPaginationFetch"
          @unmount-clear-items="clearAllRacks"
        />
        <div class="racks__buttons" data-testid="Rack-Div-BtnControl">
          <YButton
            v-permission-disabled="{
              resource: 'warehouse.racks',
              action: 'create'
            }"
            data-testid="Rack-Button-Create"
            data-tour-id="Rack-Button-ViewsButtonsCreate-1"
            size="small"
            @click="createRack"
          >
            <YIcon height="16" name="plus" width="16" />
            {{ $tt('views.buttons.create') }}
          </YButton>
          <YButton
            v-permission-disabled="{
              resource: 'warehouse.racks',
              action: 'update'
            }"
            data-testid="Rack-Button-Edit"
            data-tour-id="Rack-Button-ViewsButtonsEdit-2"
            size="small"
            :disabled="!state.selectedRackId"
            @click="editRack"
          >
            <template v-slot:left-icon>
              <YIcon height="16" name="editing" width="16" />
            </template>
            {{ $tt('views.buttons.edit') }}
          </YButton>
          <YButton
            v-permission-disabled="{
              resource: 'warehouse.racks',
              action: 'archive'
            }"
            data-testid="Rack-Button-Archive"
            data-tour-id="Rack-Button-ViewsButtonsArchive-3"
            size="small"
            :disabled="!state.selectedRackId"
            @click="state.banDialogOpen = true"
          >
            <template v-slot:left-icon>
              <YIcon height="16" name="archive" width="16" />
            </template>
            {{ $tt('views.buttons.archive') }}
          </YButton>
        </div>
      </div>
      <ModalConfirm
        :open="state.banDialogOpen"
        @unmount-close="state.banDialogOpen = false"
        @unmount-confirm="banned"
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
import { useTour } from '@/extensions/use-tour';
import { rackTour } from './rack.tour';
import { useRackStore } from '@/stores/rack';
import PaginationTable from '@/UI/PaginationTable.vue';
import { showMessage } from '@/utils';
import { ModelRack, openInNewTab } from '@pksep/zod-shared';
import { reactive, computed, ref } from 'vue';

import BasePage from '@/components/BasePage/BasePage.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { useRouter } from 'vue-router';
import useFilters from '@/extensions/filters/use-filter';

const rackStore = useRackStore();
const router = useRouter();
const { setQueries } = useFilters();

const props = defineProps<{
  q?: string;
}>();

const state = reactive({
  loader: false,
  banDialogOpen: false,
  selectedRackId: null,
  selectedRackName: null,
  allRacks: computed(() => rackStore.allRacks),
  allRacksCount: computed(() => rackStore.allRacksCount)
});
const tableRackRef = ref(null);

/**
 * Сохраняет поисковую строку в query, чтобы состояние страницы
 * восстанавливалось после перехода по ссылке и обновления.
 */
const syncQueries = (searchString?: string): void => {
  setQueries({
    q: searchString?.trim() || undefined
  });
};

const unmountPaginationFetch = async (data: {
  page: number;
  searchString?: string;
}): Promise<void> => {
  try {
    state.loader = true;
    syncQueries(data.searchString);
    await rackStore.getAllRacks({
      page: data.page,
      searchString: data.searchString?.trim() || ''
    });
  } finally {
    state.loader = false;
  }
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

const { startThisTour } = useTour('rack-tour', rackTour);
</script>

<style scoped>
.racks {
  display: grid;
  grid-template-columns: 0.25fr;
  justify-items: start;
  gap: 15px;
}

.racks__table {
  & :deep(.table-yui-kit) {
    height: calc(100vh - 266px);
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
