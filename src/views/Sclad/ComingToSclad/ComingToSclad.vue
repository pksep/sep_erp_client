<template>
  <BasePage
    id="coming-to-sclad"
    class="coming-to-sclad"
    data-testid="ComingToSclad"
  >
    <template #title>
      {{ $t('sclad.warehouse') }}
    </template>

    <template #default>
      <div class="coming-to-sclad__main" data-testid="ComingToSclad-Main">
        <div
          class="coming-to-sclad__filters"
          data-testid="ComingToSclad-Main-Filters"
        >
          <YCalendar
            class="coming-to-sclad__calendar"
            is-range
            data-testid="ComingToSclad-Main-Filters-Calendar"
            :range
            @change="handleRange"
          />

          <YFilterTag
            class="coming-to-sclad__filter"
            data-testid="ComingToSclad-Main-Filters-Type"
            :options="stateComingToSclad.optionsTypeComing"
            :title="`${$t('comingToSclad.filters.provider')}:`"
            @change="unmountFilter"
          />
        </div>

        <div
          class="coming-to-sclad__content"
          data-testid="ComingToSclad-Content"
        >
          <div
            class="coming-to-sclad__table-wrapper"
            data-testid="ComingToSclad-Content-TableWrapper"
          >
            <ComingToScladTable
              class="coming-to-sclad__table"
              data-testid="ComingToSclad-Content-TableWrapper-Table"
              :waybills="state.getAllWaybills"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
            />
          </div>

          <div
            class="coming-to-sclad__buttons"
            data-testid="ComingToSclad-Content-Buttons"
          >
            <YButton
              class="coming-to-sclad__button"
              size="small"
              disabled
              data-testid="ComingToSclad-Content-Buttons-Print"
              @click="handlePrint"
            >
              <template #left-icon>
                <YIcon
                  class="coming-to-sclad__icon"
                  width="16"
                  height="16"
                  name="printer"
                  data-testid="ComingToSclad-Content-Buttons-Print-Icon"
                />
              </template>

              <template #default>
                {{ $t('comingToSclad.buttons.print') }}
              </template>
            </YButton>

            <YButton
              class="coming-to-sclad__button"
              size="small"
              data-testid="ComingToSclad-Content-Buttons-Parish"
              @click="handleComing"
            >
              {{ $t('comingToSclad.buttons.parish') }}
            </YButton>
          </div>
        </div>
      </div>

      <ModalOpenFile
        v-if="state.itemFiles"
        data-testid="ComingToSclad-Modal-OpenFile"
        :parametrs="state.itemFiles"
        :key="state.keyWhenModalGenerateFileOpen"
      />
      <ModalDescription
        data-testid="ComingToSclad-Modal-Description"
        :open="state.isShowdescription"
        @unmount-close="unmountDescription"
        :parametrs="state.description"
      />
      <ModalUpComing
        data-testid="ComingToSclad-Modal-UpdateComing"
        :open="state.isShowWaybillModal"
        :order="state.order"
        @unmount-close="unmountCloseUpComing"
      />

      <ModalComing
        data-testid="ComingToSclad-Modal-Coming"
        :open="state.isShowComingModal"
        :loader="true"
        @unmount-close="unmountCloseComing"
      />

      <Loader v-if="state.loader" data-testid="ComingToSclad-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { WaybilTypeComingEnums } from '@sep-erp-server/zod-shared';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { reactive, computed, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useWaybillsStore } from '@/stores/waybills';
import BasePage from '@/components/BasePage/BasePage.vue';
import ComingToScladTable from '@/components/Sclad/ComingToSclad/ComingToScladTable.vue';
import useComingToSclad from '@/components/Sclad/ComingToSclad/extensions/use-coming-to-sclad';
import { printFromHtml } from '@/utils/print/print-from-html';
import ModalComing from '@/components/Sclad/ComingToSclad/ModalComing.vue';

const waybillsStore = useWaybillsStore();
const authStore = useAuthStore();

const {
  range,
  handleRange,
  fetchWaybill,
  callPagination,
  state: stateComingToSclad,
  handleChangeTypeComing
} = useComingToSclad({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const state = reactive({
  searchStr: '',
  currentPage: 0,
  range: null,
  isScrolling: false,

  top: '100%',
  left: '-5%',
  bottom: 'auto',

  isShowWaybillModal: false,
  isShowComingModal: false,

  detals_order: [],
  span: null,
  order: null,
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),

  description: '',
  isShowdescription: false,
  key_description: random(1, 999),

  key_coming: random(1, 999),
  show_coming: false,

  loader: false,
  parametrs: 0,
  key_up_coming: null,
  getAllWaybills: computed(() => waybillsStore.getAllWaybills),
  getAllWaybillsCount: computed(() => waybillsStore.getAllWaybillsCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'receiptsWarehouseForSuppliersAndProduction',
      true
    )
  )
});

const unmountSearch = (value: string): void => {
  stateComingToSclad.searchString = value;
};

const unmountFilter = (value: WaybilTypeComingEnums[]): void => {
  if (value.length !== 0) {
    handleChangeTypeComing(value);
  } else {
    handleChangeTypeComing([]);
  }
};

const unmountCloseUpComing = (): void => {
  state.isShowWaybillModal = false;
};

const unmountCloseComing = (): void => {
  state.isShowComingModal = false;
};

const handlePrint = (): void => {
  printFromHtml('#coming-to-sclad', {
    changesStyles: {
      '.coming-to-sclad__table': {
        'max-height': 'none'
      }
    }
  });
};

const handleComing = (): void => {
  state.isShowComingModal = true;
};

const unmountDescription = (): void => {
  state.isShowdescription = false;
  state.description = '';
};

onMounted(async () => {
  waybillsStore.clearWaybill();
  await fetchWaybill();
});

onUnmounted(() => {
  waybillsStore.clearWaybill();
});
</script>

<style scoped>
.coming-to-sclad__content,
.coming-to-sclad__main {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.coming-to-sclad__content {
  max-width: 1251px;
}

.coming-to-sclad__filters {
  display: flex;
  gap: 10px;
}

:deep(.coming-to-sclad__calendar button button) {
  padding: 0;
  min-height: auto;
}

.coming-to-sclad__filter {
  width: 200px;
}

.coming-to-sclad__table-wrapper {
  padding: 10px;
  border-radius: 10px;

  background-color: var(--white);
}

.coming-to-sclad__table {
  max-height: calc(100vh - 285px);
}

.coming-to-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px 3px 10px 10px;
}

.coming-to-sclad__buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.coming-to-sclad__buttons button.coming-to-sclad__button {
  padding: 10.5px 13px;
}
</style>
