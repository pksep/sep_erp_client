<template>
  <BasePage
    id="coming-to-sclad"
    class="coming-to-sclad"
    data-testid="ComingToSclad"
    data-tour-id="ComingToSclad-Main"
    @unmount-support="startThisTour"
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
          <YTooltip
            data-testid="ComingToSclad-Main-Filters-Tooltip"
            hint="Дата прихода"
            position="top-center"
          >
            <YCalendar
              class="coming-to-sclad__calendar"
              data-testid="ComingToSclad-Main-Filters-Tooltip-Calendar"
              is-range
              :range
              @change="handleRange"
            />
          </YTooltip>
        </div>

        <div
          class="coming-to-sclad__content"
          data-testid="ComingToSclad-Main-Content"
        >
          <div
            class="coming-to-sclad__table-wrapper"
            data-testid="ComingToSclad-Main-Content-TableWrapper"
          >
            <YSwitch
              class="coming-to-sclad__switch"
              data-testid="ComingToSclad-Main-Content-TableWrapper-Switch"
              theme="contrast"
              :default-value="selecteSwitchLabel"
              :disabled="isDiabledFilters"
              :items="switchType"
              @change="unmountSwitch"
            />

            <ComingToScladTable
              class="coming-to-sclad__table"
              data-testid="ComingToSclad-Main-Content-TableWrapper-Table"
              :is-error-fetch="stateTable.isErrorFetch"
              :is-loading="stateTable.loader"
              :is-paginating="stateTable.isPaginating"
              :waybills="stateTable.waybills"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
            />
          </div>

          <div
            class="coming-to-sclad__buttons"
            data-testid="ComingToSclad-Main-Content-Buttons"
          >
            <YButton
              class="coming-to-sclad__button"
              data-testid="ComingToSclad-Main-Content-Buttons-Print"
              size="small"
              @click="handlePrint"
              data-tour-id="ComingToSclad-Button-ComingtoscladButtonsPrint-1"
            >
              <template #left-icon>
                <YIcon
                  class="coming-to-sclad__icon"
                  data-testid="ComingToSclad-Main-Content-Buttons-Print-Icon"
                  height="16"
                  name="printer"
                  width="16"
                />
              </template>

              <template #default>
                {{ $t('comingToSclad.buttons.print') }}
              </template>
            </YButton>

            <YTooltip
              data-testid="ComingToSclad-Main-Content-Tooltip"
              position="top-center"
              :hint="createButtonHint"
              :is-can-show="isShowTooltipCreateButton"
            >
              <YButton
                class="coming-to-sclad__button"
                data-testid="ComingToSclad-Main-Content-Tooltip-Buttons-Parish"
                size="small"
                :disabled="!hasAccess"
                @click="handleComing"
                data-tour-id="ComingToSclad-Button-ComingtoscladButtonsParish-2"
              >
                {{ $t('comingToSclad.buttons.parish') }}
              </YButton>
            </YTooltip>
          </div>
        </div>
      </div>

      <ModalComing
        data-testid="ComingToSclad-ModalComing"
        :loader="true"
        :open="state.isShowComingModal"
        @unmount-close="unmountCloseComing"
        @unmount-create="unmountCreateWaybill"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { comingToScladTour } from './coming-to-sclad.tour';
import { reactive, computed, onMounted, defineAsyncComponent } from 'vue';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage.vue';
import useComingToSclad from '@/components/Sclad/ComingToSclad/extensions/use-coming-to-sclad';
import { printFromHtml } from '@/utils/print/print-from-html';
import { WaybilTypeComingEnums } from '@pksep/zod-shared';
import ComingToScladTable from '@/components/Sclad/ComingToSclad/ComingToScladTable.vue';

const ModalComing = defineAsyncComponent(
  () => import('@/components/Sclad/ComingToSclad/ModalComing.vue')
);

const authStore = useAuthStore();

const props = defineProps<{
  q?: string;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  type?: WaybilTypeComingEnums;
}>();

const {
  range,
  handleRange,
  fetchWaybill,
  callPagination,
  switchType,
  state: stateTable,
  unmountSwitch,
  selecteSwitchLabel,
  unmountSearch,
  unmountCreateWaybill
} = useComingToSclad({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          return await calle();
        } finally {
          stateTable.loader = false;
        }
      };
    }
  },
  filters: {
    q: props.q,
    rangeStart: props.rangeStart
      ? new Date(props.rangeStart)
      : props.rangeStart === null
        ? null
        : undefined,
    rangeEnd: props.rangeEnd
      ? new Date(props.rangeEnd)
      : props.rangeEnd === null
        ? null
        : undefined,
    type: props.type
  }
});

const state = reactive({
  isShowComingModal: false,

  order: null
});

const hasAccess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'receiptsWarehouseForSuppliersAndProduction',
    true
  )
);

const createButtonHint = computed(() => {
  return !hasAccess.value ? 'Нет прав на создание' : '';
});

const isShowTooltipCreateButton = computed(() => !hasAccess.value);

const isDiabledFilters = computed(
  () => stateTable.loader || stateTable.isPaginating
);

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

/**
 * Повторно загружает текущую страницу приходов на склад после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateTable.loader = true;

  // Повторяем запрос с сохраненными фильтрами и текущей страницей.
  const rows = await fetchWaybill();

  // Не изменяем текущие строки, если повторный запрос снова завершился ошибкой.
  if (stateTable.isErrorFetch || !rows) return;

  // Первая страница заменяет список, а следующая дополняет текущие данные.
  stateTable.waybills =
    stateTable.page === 0 ? rows : stateTable.waybills.concat(rows);
};

onMounted(async () => {
  // Загружаем первую страницу приходов при открытии экрана.
  const rows = await fetchWaybill();

  // Не заменяем массив данных, если запрос завершился ошибкой.
  if (rows) stateTable.waybills = rows;
});

const { startThisTour } = useTour('coming-to-sclad-tour', comingToScladTour);
</script>

<style scoped>
.coming-to-sclad__content,
.coming-to-sclad__main,
.coming-to-sclad__table-wrapper {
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

.coming-to-sclad__table-wrapper {
  padding: 10px;
  border-radius: 10px;

  background-color: var(--surface-overlay);
}

.coming-to-sclad__table {
  height: calc(100vh - 330px);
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

.coming-to-sclad__switch {
  align-self: flex-start;
}
</style>
