<template>
  <WaybillTemplateModal
    v-bind="{ ...props, onUnmountSupport: startThisTour }"
    data-tour-id="ModalAddNewWaybill-Main"
    height="auto"
    is-edit
    :class="classes"
    :description="state.description"
    :documents="state.documents"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-description="unmountDescription"
    @unmount-documents="unmountDocuments"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-unmounted="unmountUnmounted"
  >
    <template #default>
      <div
        class="modal-add-new-waybill__main"
        :data-testid="`${dataTestid}-Main`"
      >
        <p
          v-if="!isProvider"
          class="modal-add-new-waybill__provider-label"
          data-tour-id="ModalAddNewWaybill-Source"
          :data-testid="`${dataTestid}-Main-ProviderLabel`"
        >
          <span
            class="modal-add-new-waybill__provider-title"
            :data-testid="`${dataTestid}-Main-ProviderLabel-ProviderTitle`"
          >
            Поставщик:
          </span>

          <span
            class="modal-add-new-waybill__provider"
            :data-testid="`${dataTestid}-Main-ProviderLabel-Provider`"
          >
            {{ props.type }}
          </span>
        </p>

        <FilterSelect
          v-else
          class="modal-add-new-waybill__provider-filter"
          data-tour-id="ModalAddNewWaybill-Filter-Postavschik-1"
          default-value="Не выбрано"
          title="Поставщик:"
          :data-testid="`${dataTestid}-Main-ProviderFilter`"
          :is-open-modal="state.isShowProvidersModal"
          :selected-label="stateProvider.selectedProvider?.name"
          @clear="unmountClearProvider"
          @click="state.isShowProvidersModal = true"
        />

        <ContrastBlock
          v-if="isProvider"
          class="modal-add-new-waybill__block modal-add-new-waybill__orders-block"
          :data-testid="`${dataTestid}-Main-ProviderOrders`"
        >
          <DeliveriesByCompanyTable
            data-tour-id="ModalAddNewWaybill-Orders"
            :data-testid="`${dataTestid}-Main-ProviderOrders-Table`"
            :deliveries="state.providerDeliveries"
            :search-string="state.providerDeliveriesSearchString"
            @unmount-search="unmountSearchProviderDeliveries"
            @unmount-select="unmountSelectProviderDelivery"
          />
        </ContrastBlock>

        <div
          class="modal-add-new-waybill__table-wrapper"
          :data-testid="`${dataTestid}-Main-TableWrapper`"
        >
          <ContrastBlock
            class="modal-add-new-waybill__block"
            :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock`"
          >
            <div
              class="modal-add-new-waybill__block-title"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-BlockTitle`"
            >
              Потенциальные от {{ props.type }}
            </div>

            <div
              v-if="props.type === WaybilTypeComingEnums.metal"
              class="modal-add-new-waybill__available"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available`"
            >
              <Chip
                v-model="stateMetalloworking.filters"
                data-tour-id="ModalAddNewWaybill-Filter-All"
                name="available"
                type="radio"
                value="all"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available-All`"
              >
                Все
              </Chip>

              <Chip
                v-model="stateMetalloworking.filters"
                data-tour-id="ModalAddNewWaybill-Filter-AvailableComing"
                name="available"
                type="radio"
                value="available"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available-Available`"
                :variant="
                  stateMetalloworking.hasAvailableComing ? 'danger' : 'default'
                "
              >
                Доступные на приход
              </Chip>
            </div>

            <div
              v-if="props.type === WaybilTypeComingEnums.cbed"
              class="modal-add-new-waybill__available"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available`"
            >
              <Chip
                v-model="stateAssemble.filters"
                data-tour-id="ModalAddNewWaybill-Filter-All"
                name="available"
                type="radio"
                value="all"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available-All`"
              >
                Все
              </Chip>

              <Chip
                v-model="stateAssemble.filters"
                data-tour-id="ModalAddNewWaybill-Filter-AvailableComing"
                name="available"
                type="radio"
                value="available"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Available-Available`"
                :variant="
                  stateAssemble.hasAvailableComing ? 'danger' : 'default'
                "
              >
                Доступные на приход
              </Chip>
            </div>

            <ComingTable
              v-if="props.type !== WaybilTypeComingEnums.provider"
              class="modal-add-new-waybill__table"
              data-tour-id="ModalAddNewWaybill-ProductionPositions"
              :comings="state.allComing"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Table`"
              :hide-ids="choosedIdsComing"
              :is-loading="state.tableRefreshCount > 0"
              :is-paginating="state.isPaginating"
              :required-date-sort-desc="
                props.type === WaybilTypeComingEnums.metal
                  ? stateMetalloworking.requiredDateSortDesc
                  : stateAssemble.requiredDateSortDesc
              "
              :type="props.type"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectComing"
              @unmount-select-kits="unmountSelecteKits"
              @unmount-sort="unmountRequiredDateSort"
            />

            <template v-else>
              <YSwitch
                class="modal-add-new-waybill__switch"
                data-tour-id="ModalAddNewWaybill-Category"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Switch`"
                :default-value="stateProvider.typeEntity"
                :items="switchTypeEntityItems"
                @change="unmountSwitchTypeEntity"
              />

              <YSwitch
                v-if="stateProvider.typeEntity === RecourcesEntityEnum.material"
                class="modal-add-new-waybill__switch"
                data-tour-id="ModalAddNewWaybill-Direction"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Switch`"
                :default-value="stateProvider.typeDirection"
                :items="switchTypeDirectionItems"
                @change="unmountSwitchTypeDirection"
              />

              <ComingProviderTable
                class="modal-add-new-waybill__table"
                :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Table`"
                :hide-ids="choosedIdsProviderItems"
                :items="filteredProviderItems"
                :provider="stateProvider?.selectedProvider?.id"
                :search-string="stateProvider.searchString"
                @unmount-scroll="callPagination"
                @unmount-search="unmountSearch"
                @unmount-select="unmountSelectProbiveComing"
              />
            </template>
          </ContrastBlock>

          <div class="modal-add-new-waybill__actions-buttons">
            <template v-if="isProvider">
              <input
                ref="supplierInvoiceFiles"
                accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp"
                type="file"
                hidden
                multiple
                @change="recognizeSupplierInvoices"
              />
              <YButton
                v-permission-disabled="WAREHOUSE_RECEIPTS_PERMISSIONS.create"
                data-testid="SupplierWaybill-Recognize"
                data-tour-id="ModalAddNewWaybill-Recognize"
                size="small"
                type="outline"
                :disabled="!canRecognizeSupplierInvoices"
                @click="selectSupplierInvoices"
              >
                {{ recognizingInvoices ? 'Распознавание…' : 'Распознать' }}
              </YButton>
            </template>
            <YButton
              class="modal-add-new-waybill__button"
              data-tour-id="ModalAddNewWaybill-Button-Dobavit-1"
              size="small"
              :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Button-Add`"
              :disabled="!isDisabled"
              @click="handleChoseComings"
            >
              <template #left-icon>
                <YIcon
                  class="modal-add-new-waybill__icon"
                  height="16"
                  name="plus16"
                  width="16"
                  :data-testid="`${dataTestid}-Main-TableWrapper-ContrastBlock-Button-Add-Icon`"
                />
              </template>

              <template #default> Добавить </template>
            </YButton>
          </div>
          <div
            v-if="
              isProvider && (recognitionMessage || recognitionIssues.length)
            "
            class="modal-add-new-waybill__recognition-result"
            role="status"
          >
            <div v-if="recognitionMessage">{{ recognitionMessage }}</div>
            <ul v-if="recognitionIssues.length">
              <li v-for="(issue, index) in recognitionIssues" :key="index">
                {{ issue }}
              </li>
            </ul>
          </div>
          <ContrastBlock
            v-if="isProvider && pendingInvoicePositions.length"
            class="modal-add-new-waybill__block modal-add-new-waybill__pending"
            data-testid="SupplierWaybill-PendingPositions"
          >
            <div class="modal-add-new-waybill__block-title">
              Материалы для сопоставления
            </div>
            <div
              v-for="(pending, index) in pendingInvoicePositions"
              :key="pending.id"
              class="modal-add-new-waybill__pending-position"
            >
              <div>
                <div>{{ pending.position.name }}</div>
                <div class="modal-add-new-waybill__recognition-result">
                  {{ pending.position.quantity }} {{ pending.position.unit }} ·
                  {{ pending.position.amountWithoutVat }} ₽ без НДС
                </div>
                <div class="modal-add-new-waybill__recognition-result">
                  {{ pending.reason }}
                </div>
              </div>
              <YBaseFilter
                default-option="Выбрать материал"
                :data-testid="`SupplierWaybill-Assign-${index}`"
                :model-value="''"
                :options="invoiceMaterialOptions"
                @change="assignInvoicePosition(index, $event)"
              />
            </div>
          </ContrastBlock>
        </div>

        <div
          v-if="isExitsChoosedItems"
          class="modal-add-new-waybill__block"
          data-tour-id="ModalAddNewWaybill-SelectedPositions"
          :data-testid="`${dataTestid}-Main-TableWrapper-Block`"
        >
          <div
            class="modal-add-new-waybill__block-title"
            :data-testid="`${dataTestid}-Main-TableWrapper-Block-Title`"
          >
            Выбранные позиции
          </div>

          <ComingSelectedTable
            v-if="!isProvider"
            class="modal-add-new-waybill__selected-table"
            :comings="state.choosedComing"
            :data-testid="`${dataTestid}-Main-TableWrapper-Block-SelectedTable`"
            :type="props.type"
            @unmount-delete="unmountDeleteChoosed"
            @unmount-select-kits="unmountSelecteKits"
          />

          <ComingProviderSelectedTable
            v-else
            :comings="state.choosedProviderComing"
            :data-testid="`${dataTestid}-Main-TableWrapper-Block-SelectedTable`"
            @unmount-delete="unmountDeleteChoosed"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-add-new-waybill__buttons"
        :data-testid="`${dataTestid}-Buttons`"
      >
        <YButton
          class="modal-add-new-waybill__button"
          data-tour-id="ModalAddNewWaybill-Button-Otmenit-2"
          type="outline"
          autofocus
          :data-testid="`${dataTestid}-Buttons-Cancel`"
          @click="unmountClose"
        >
          Отменить
        </YButton>

        <YButton
          class="modal-add-new-waybill__button"
          data-tour-id="ModalAddNewWaybill-Button-Sozdat-3"
          :data-testid="`${dataTestid}-Buttons-Create`"
          :disabled="!hasAccess || !isExitsChoosedItems || recognizingInvoices"
          @click="handleCreateWaybill"
        >
          Создать
        </YButton>
      </div>

      <ModalKitsList
        :assembly-id="state.selectedAssembleId"
        :data-testid="`${dataTestid}-KitsList`"
        :kits="state.assembleKits[state.selectedAssembleId]"
        :max-create-quantity="state.selectedMaxCreateKol"
        :open="state.isShowKitsAssembled"
        @unmount-close="unmountCloseModal"
        @unmount-save="unmountSaveKits"
      />

      <ModalListWayBillProviders
        v-if="state.isShowProvidersModal"
        :data-testid="`${dataTestid}-ModalListBuyer`"
        :default-buyer="stateProvider.selectedProvider"
        :type-company="EnumCompanyType.provider"
        @change="unmountChangeProvider"
        @unmount="unmountCloseModal"
      />

      <ModalAttachmentCompanyEntity
        :list="state.providersList"
        :open="state.isShowAttachmentCompanyEntity"
        @unmount-close="unmountCloseModal"
      />
    </template>
  </WaybillTemplateModal>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalAddNewWaybillTour } from './modal-add-new-waybill.tour';
import useDelivery from '@/api/delivery';
import type {
  IDeliveryByCompany,
  IModelDeliveriesExtended
} from '@/api/interface/delivery.interface';
import { IFilterAttachmentList } from '@/components/Company/interfaces/interface';
import ModalAttachmentCompanyEntity from '@/components/Company/ModalAttachmentCompanyEntity.vue';
import DeliveriesByCompanyTable from '@/components/Sclad/ComingToSclad/DeliveriesByCompanyTable.vue';
import ComingProviderSelectedTable from '@/components/Sclad/ComingToSclad/comingProviderSelectedTable.vue';
import ComingProviderTable from '@/components/Sclad/ComingToSclad/ComingProviderTable.vue';
import ComingSelectedTable from '@/components/Sclad/ComingToSclad/ComingSelectedTable.vue';
import ComingTable from '@/components/Sclad/ComingToSclad/ComingTable.vue';
import useComingAssembleTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-assemble-table';
import useComingMetalloworkingTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-metalloworking-table';
import useComingProviderTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-provider-table';
import { matchSupplierInvoice } from '@/components/Sclad/ComingToSclad/extensions/match-supplier-invoice';
import {
  IComing,
  IKitAssemble,
  IModalAddNewWaybillEmit,
  IModalAddNewWaybillProps,
  IPendingSupplierInvoicePosition,
  IProviderItem
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalKitsList from '@/components/Sclad/ComingToSclad/ModalKitsList.vue';
import WaybillTemplateModal from '@/components/Sclad/ComingToSclad/WaybillTemplateModal.vue';
import { usePermissionsStore } from '@/stores/permissions';
import useWaybill from '@/api/waybill';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import Chip from '@/UI/Chips/Chip.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import { RecourcesEntityEnum } from '@/utils/enums';
import { showMessage } from '@/utils';
import {
  CreateWaybillProductDto,
  EnumCompanyType,
  EnumStatusOrder,
  ModelCompany,
  ModelDocuments,
  PositionItemType,
  UnitsEnum,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import { computed, reactive, ref, useTemplateRef, watch } from 'vue';
import type { ISupplierInvoicePosition } from '@/api/interface/waybill.interface';
import ModalListWayBillProviders from '@/components/Sclad/ComingToSclad/ModalListWayBillProviders.vue';
import { WAREHOUSE_RECEIPTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
defineOptions({
  name: 'ModalAddNewWaybill'
});

// Тут потому что ограничена видимость
/**
 * Обновляет строки и выбирает индикатор начальной загрузки, поиска или пагинации.
 */
const fetchDecorator = <T extends (...args: any[]) => Promise<any>>(
  calle: T
): ((...args: Parameters<T>) => Promise<ReturnType<T>>) => {
  return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
    // Начальная загрузка сохраняет общий loader; поиск и скролл остаются в таблице.
    const isTableRefresh =
      (props.type === WaybilTypeComingEnums.metal &&
        stateMetalloworking.isRefreshing) ||
      (props.type === WaybilTypeComingEnums.cbed && stateAssemble.isRefreshing);
    const isPaginationFetch =
      !isTableRefresh &&
      ((props.type === WaybilTypeComingEnums.metal &&
        stateMetalloworking.isScrolling) ||
        (props.type === WaybilTypeComingEnums.cbed &&
          stateAssemble.isScrolling));

    try {
      if (isTableRefresh) {
        // Счётчик оставляет скелетоны до завершения всех запросов поиска.
        state.tableRefreshCount++;
        state.allComing = [];
        state.selectedComing = [];
      } else if (isPaginationFetch) state.isPaginating = true;
      else state.loader = true;

      // подгружаем данные
      const result = await calle(...args);
      return result;
    } finally {
      switch (props.type) {
        case WaybilTypeComingEnums.metal:
          // получаем форматированные данные
          state.allComing = getMetalloworkingComing(getMetaloworkings.value);
          break;

        case WaybilTypeComingEnums.cbed:
          // получаем форматированные данные
          state.allComing = getAssembleComing(getAssembles.value);

          // если есть старые данные
          if (state.oldComing.length) {
            // заменяем у сборок кол-во на приход, если запрашиваются старые данные, которые были изменены
            state.allComing = state.allComing.map(coming => {
              const oldComing = state.oldComing.find(
                oldComing => oldComing.id === coming.id
              );

              if (oldComing) {
                return {
                  ...coming,
                  countParish: oldComing.countParish
                };
              }

              return coming;
            });
          }
          break;

        case WaybilTypeComingEnums.provider: {
          await loadProviderItems();
          break;
        }
        default:
          break;
      }
      if (isTableRefresh) state.tableRefreshCount--;
      else if (isPaginationFetch) state.isPaginating = false;
      else state.loader = false;
    }
  };
};

const loadProviderItems = async (): Promise<void> => {
  if (!stateProvider.selectedProvider?.id) return;

  const types = stateProvider.selectedProvider.type;

  if (!types || !types.includes(EnumCompanyType.provider)) {
    showMessage('', 'Выбранная компания не является поставщиком', 'e');
    return;
  }

  // Временно отключили загрузку потенциальных позиций поставщика через deliveries.
  // const deliveries = await fetchDeliveriesByCompany(
  //   stateProvider.selectedProvider.id,
  //   stateProvider.searchString
  // );
  // const providerItems = mapDeliveriesToProviderItems(deliveries);
  const providerItems: IProviderItem[] = [];

  state.allProviderItems = providerItems;
  setProviderItems(state.allProviderItems);
};

const loadProviderDeliveries = async (): Promise<void> => {
  if (!stateProvider.selectedProvider?.id) {
    state.providerDeliveries = [];
    return;
  }

  state.providerDeliveries = await fetchDeliveryOrdersByCompany(
    stateProvider.selectedProvider.id,
    state.providerDeliveriesSearchString,
    providerDeliveriesDefaultStatuses
  );
};

const unmountSearchProviderDeliveries = async (
  searchString: string
): Promise<void> => {
  state.providerDeliveriesSearchString = searchString;
  await loadProviderDeliveries();
};

/**
 *  Оборачивает функцию очистики данных
 */
const clearDecorator = <T extends () => any>(calle: T) => {
  return () => {
    // если модальное окно сборок, то сохраняем старые данные
    if (props.type === WaybilTypeComingEnums.cbed) {
      state.oldComing = JSON.parse(JSON.stringify(state.allComing));
    }

    return calle();
  };
};

const {
  fetchMetaloworkingComing,
  getMetaloworkings,
  getMetalloworkingComing,
  clearPagination: clearPaginationMetalloworking,
  callPagination: callPaginationMetalloworking,
  state: stateMetalloworking,
  resetFilter: resetMetalloworkinFilter
} = useComingMetalloworkingTable({
  decorators: {
    fetch: fetchDecorator
  },
  isCanWatch: () => props.open
});

const {
  fetchAssembleComing,
  getAssembleComing,
  clearPagination: clearPaginationAssemble,
  callPagination: callPaginationAssemble,
  getAssembles,
  state: stateAssemble,
  resetFilter: resetAssembleFilter,
  getKitsByAssembleId
} = useComingAssembleTable({
  decorators: {
    fetch: fetchDecorator,
    clearPagination: clearDecorator
  },
  isCanWach: () => props.open
});

const {
  state: stateProvider,
  callPagination: callPaginationProvider,
  fetchProviderItemsComing,
  clearPagination: clearPaginationProvider,
  unmountSwitchTypeDirection,
  unmountSwitchTypeEntity,
  switchTypeDirectionItems,
  switchTypeEntityItems,
  resetTableFilters: resetProviderTableFilters,
  resetFilters: resetProviderFilters,
  setItems: setProviderItems,
  filteredItems: filteredProviderItems
} = useComingProviderTable({
  decorators: {
    fetch: fetchDecorator
  }
});

const permissionsStore = usePermissionsStore();
const {
  // fetchDeliveriesByCompany,
  fetchDeliveryOrdersByCompany,
  fetchDeliveryPositionsById
} = useDelivery();
const { createWaybill, recognizeSupplierInvoice } = useWaybill();

const props = withDefaults(defineProps<IModalAddNewWaybillProps>(), {
  dataTestid: 'ModalAddNewWaybill'
});
const emit = defineEmits<IModalAddNewWaybillEmit>();
const invoiceFilesInput = useTemplateRef('supplierInvoiceFiles');
const recognizingInvoices = ref(false);
const recognitionMessage = ref('');
const recognitionIssues = ref<string[]>([]);
const pendingInvoicePositions = ref<
  (IPendingSupplierInvoicePosition & { id: number })[]
>([]);
let recognitionRevision = 0;
let deliverySelectionRevision = 0;

const providerDeliveriesDefaultStatuses = [
  EnumStatusOrder.overdue,
  EnumStatusOrder.ordered
];

// блокировка кнопки добавления, прие отсутствие выбранных значений
const isDisabled = computed<boolean>(
  () =>
    Boolean(state.selectedComing.length) ||
    Boolean(state.selectedProviderComing.length)
);

const isExitsChoosedItems = computed<boolean>(
  () =>
    Boolean(state.choosedComing.length) ||
    Boolean(state.choosedProviderComing.length)
);

const choosedIdsComing = computed<number[]>(() =>
  state.choosedComing.map(coming => coming.id)
);
const choosedIdsProviderItems = computed<number[]>(() =>
  state.choosedProviderComing.map(coming => coming.id)
);

const classes = computed(() => [
  {
    'modal-add-new-waybill': true,
    'modal-add-new-waybill_metalloworking':
      props.type === WaybilTypeComingEnums.metal,
    'modal-add-new-waybill_assemble': props.type === WaybilTypeComingEnums.cbed,
    'modal-add-new-waybill_provider':
      props.type === WaybilTypeComingEnums.provider
  }
]);

const hasAccess = computed(() =>
  permissionsStore.canRequirement(WAREHOUSE_RECEIPTS_PERMISSIONS.update)
);

const isProvider = computed(
  () => props.type === WaybilTypeComingEnums.provider
);

const state = reactive<{
  description: string;
  documents: ModelDocuments[];
  loader: boolean;
  tableRefreshCount: number;
  isPaginating: boolean;
  allComing: IComing[];
  // Старый значения, для сохранения измененых данных
  oldComing: IComing[];
  selectedComing: IComing[];
  choosedComing: IComing[];
  allProviderItems: IProviderItem[];
  providerDeliveries: IModelDeliveriesExtended[];
  providerDeliveriesSearchString: string;
  selectedProviderComing: IProviderItem[];
  choosedProviderComing: IProviderItem[];
  isSclad: boolean;
  selectedAssembleId: number | null;
  selectedMaxCreateKol: number;
  isShowKitsAssembled: boolean;
  isShowProvidersModal: boolean;
  isShowAttachmentCompanyEntity: boolean;
  providersList: IFilterAttachmentList;
  assembleKits: Record<number, IKitAssemble[]>;
}>({
  description: '',
  documents: [],
  loader: false,
  tableRefreshCount: 0,
  isPaginating: false,
  allComing: [],
  oldComing: [],
  allProviderItems: [],
  providerDeliveries: [],
  providerDeliveriesSearchString: '',
  selectedComing: [],
  choosedComing: [],
  isSclad: false,
  selectedAssembleId: null,
  selectedMaxCreateKol: 0,
  isShowKitsAssembled: false,
  isShowProvidersModal: false,
  isShowAttachmentCompanyEntity: false,
  choosedProviderComing: [],
  selectedProviderComing: [],
  providersList: {
    equipment: [],
    instrument: [],
    inventary: [],
    material: []
  },
  assembleKits: {}
});

const canRecognizeSupplierInvoices = computed(
  () =>
    props.open &&
    isProvider.value &&
    !state.loader &&
    !recognizingInvoices.value &&
    permissionsStore.canRequirement(WAREHOUSE_RECEIPTS_PERMISSIONS.create) &&
    state.allProviderItems.some(
      item =>
        item.type === RecourcesEntityEnum.material &&
        Boolean(item.entityId) &&
        (item.availableQuantity ?? 0) > 0
    )
);

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountUnmounted = (): void => {
  emit('unmount-unmounted');
};

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowKitsAssembled = false;
  state.isShowAttachmentCompanyEntity = false;
  state.isShowProvidersModal = false;
};

/**
 * Обрабатывает окончание анимации закрытия
 */
const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

/**
 * Обрабатывает поиск
 */
const unmountSearch = async (value: string): Promise<void> => {
  value = value.trim();
  switch (props.type) {
    case WaybilTypeComingEnums.metal:
      stateMetalloworking.searchString = value;
      break;

    case WaybilTypeComingEnums.cbed:
      stateAssemble.searchString = value;
      break;

    case WaybilTypeComingEnums.provider:
      clearPaginationProvider();
      stateProvider.searchString = value;
      break;

    default:
      break;
  }
};

/** Меняет сортировку только основной таблицы, сохраняя выбранные позиции. */
const unmountRequiredDateSort = (sortDesc: boolean | undefined): void => {
  if (props.type === WaybilTypeComingEnums.metal) {
    stateMetalloworking.requiredDateSortDesc = sortDesc;
  } else if (props.type === WaybilTypeComingEnums.cbed) {
    stateAssemble.requiredDateSortDesc = sortDesc;
  }
};

/**
 * Получаем выбранные элементы, но не добавленые
 */
const unmountSelectComing = (comings: IComing[]): void => {
  state.selectedComing = comings;
};

/**
 * Обрабатывает выбор элементов
 * @param comings
 */
const unmountSelectProbiveComing = (comings: IProviderItem[]): void => {
  state.selectedProviderComing = comings;
};

/**
 * Удаляем продукты из зафиксированного списка
 */
const unmountDeleteChoosed = (id: number): void => {
  switch (props.type) {
    // удаляем из списка поставщиков компаний
    case WaybilTypeComingEnums.provider:
      state.choosedProviderComing = state.choosedProviderComing.filter(
        coming => coming.id !== id
      );
      break;

    default:
      state.choosedComing = state.choosedComing.filter(
        coming => coming.id !== id
      );
      break;
  }
};

/**
 * Получаем значение описания
 */
const unmountDescription = (value: string): void => {
  state.description = value;
};

/**
 * Получаем список прикрепленных документов
 */
const unmountDocuments = (documents: ModelDocuments[]): void => {
  state.documents = documents;
};

const unmountSelecteKits = async (assembleId: number): Promise<void> => {
  const assemble = state.allComing.find(assemble => assemble.id === assembleId);
  if (assemble) {
    if (!state.assembleKits[assembleId])
      state.assembleKits[assembleId] = await getKitsByAssembleId(
        assembleId,
        assemble.maxCreateKol
      );

    state.selectedMaxCreateKol = assemble.maxCreateKol;
    state.selectedAssembleId = assembleId;
    state.isShowKitsAssembled = true;
  }
};

/**
 * Очищает данные таблицы и выбранных позиций поставщика.
 */
const clearProviderTableData = (): void => {
  deliverySelectionRevision += 1;
  clearInvoiceRecognition();
  clearPaginationProvider();
  state.allProviderItems = [];
  state.providerDeliveries = [];
  state.providerDeliveriesSearchString = '';
  state.selectedProviderComing = [];
  state.choosedProviderComing = [];
  setProviderItems([]);
};

/**
 * Сбрасывает фильтры поставщика к начальному состоянию.
 * Используется при выборе или смене поставщика, чтобы всегда показывать
 * таблицу в режиме "Материалы" -> "Все".
 */
const resetProviderTableState = (): void => {
  resetProviderTableFilters();
  clearProviderTableData();
};

const clearProviderItemsData = (): void => {
  clearInvoiceRecognition();
  state.allProviderItems = [];
  state.selectedProviderComing = [];
  state.choosedProviderComing = [];
  setProviderItems([]);
};

/**
 * Обрабатывает сохранение наборов сборки
 */
const unmountSaveKits = (kits: IKitAssemble[]): void => {
  if (state.selectedAssembleId) {
    setKitsToAssemble(state.selectedAssembleId, kits);
  }
};

/**
 * Обрабатывает изменения поставщика
 * @param provider
 */
const unmountChangeProvider = async (provider: ModelCompany): Promise<void> => {
  resetProviderTableState();

  if (!provider?.id) {
    stateProvider.selectedProvider = null;
    return;
  }

  stateProvider.selectedProvider = provider;
  await loadProviderDeliveries();
};

const unmountSelectProviderDelivery = async (
  delivery: IModelDeliveriesExtended | null
): Promise<void> => {
  clearProviderItemsData();
  const revision = ++deliverySelectionRevision;

  if (!delivery?.id) {
    return;
  }

  const deliveryWithPositions = await fetchDeliveryPositionsById(delivery.id);
  if (revision !== deliverySelectionRevision) return;
  const providerItems = mapDeliveryToProviderItems(deliveryWithPositions);

  state.allProviderItems = providerItems;
  setProviderItems(state.allProviderItems);
};

/** Убирает результаты старого заказа и игнорирует запоздавшие ответы распознавания. */
function clearInvoiceRecognition(): void {
  recognitionRevision += 1;
  recognizingInvoices.value = false;
  recognitionMessage.value = '';
  recognitionIssues.value = [];
  pendingInvoicePositions.value = [];
}

const invoiceMaterialOptions = computed<{ key: string; value: string }[]>(
  () => {
    const materials = new Map<number, string>();
    for (const line of state.allProviderItems) {
      if (line.type !== RecourcesEntityEnum.material || !line.entityId)
        continue;

      materials.set(line.entityId, `${line.name} (№ ${line.entityId})`);
    }

    return [...materials].map(([id, name]) => ({
      key: String(id),
      value: name
    }));
  }
);

/** После ручного выбора переносит количество и сумму в позиции выбранного заказа. */
function assignInvoicePosition(index: number, value: string | string[]): void {
  if (typeof value !== 'string' || !value) return;

  const pending = pendingInvoicePositions.value[index];
  if (!pending) return;

  const result = matchSupplierInvoice(
    [pending.position],
    state.allProviderItems,
    state.choosedProviderComing,
    Number(value)
  );
  if (!result.additions.length) {
    pending.reason =
      result.pending[0]?.reason ?? 'Не удалось добавить материал.';
    return;
  }

  state.choosedProviderComing.push(...result.additions);
  pendingInvoicePositions.value.splice(index, 1);
  recognitionMessage.value =
    'Материал добавлен. Проверьте количество и сумму перед созданием прихода.';
}

/** Открывает выбор документов для позиций уже выбранного заказа. */
function selectSupplierInvoices(): void {
  if (!canRecognizeSupplierInvoices.value) return;

  invoiceFilesInput.value?.click();
}

/** Добавляет совпавшие материалы в редактируемый список позиций прихода. */
async function recognizeSupplierInvoices(event: Event): Promise<void> {
  if (!(event.target instanceof HTMLInputElement)) return;

  const files = Array.from(event.target.files ?? []);
  event.target.value = '';
  if (!files.length || !canRecognizeSupplierInvoices.value) return;

  clearInvoiceRecognition();
  if (files.length > 10) {
    recognitionMessage.value = 'Можно распознать до 10 документов за раз.';
    return;
  }

  const revision = recognitionRevision;
  recognizingInvoices.value = true;
  const positions: ISupplierInvoicePosition[] = [];
  const issues: string[] = [];

  try {
    for (const file of files) {
      recognitionMessage.value = `Распознаётся ${file.name}…`;
      try {
        const result = await recognizeSupplierInvoice(file);
        positions.push(...result.positions);
        if (result.skippedRows)
          issues.push(
            `${file.name} — строк для проверки: ${result.skippedRows}.`
          );
        if (!result.positions.length && !result.skippedRows) {
          issues.push(`${file.name} — таблица товаров и услуг не найдена.`);
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Не удалось распознать документ';
        issues.push(`${file.name} — ${message}.`);
      }

      if (revision !== recognitionRevision || !props.open) return;
    }

    const result = matchSupplierInvoice(
      positions,
      state.allProviderItems,
      state.choosedProviderComing
    );
    state.choosedProviderComing.push(...result.additions);
    pendingInvoicePositions.value = result.pending.map((pending, id) => ({
      ...pending,
      id
    }));
    recognitionIssues.value = [...issues, ...result.issues];
    recognitionMessage.value = result.additions.length
      ? `Добавлено позиций: ${result.additions.length}. Проверьте количество и сумму перед созданием прихода.`
      : result.pending.length
        ? 'Выберите материалы заказа для распознанных строк.'
        : 'Позиции из документов не добавлены.';
  } finally {
    if (revision === recognitionRevision) recognizingInvoices.value = false;
  }
}

/**
 * Обрабатывает очистку поставщика
 */
const unmountClearProvider = (): void => {
  stateProvider.selectedProvider = null;
  clearProviderTableData();
  resetFilters();
};

/**
 * Фиксирует выбранные элементы
 */
const handleChoseComings = (): void => {
  switch (props.type) {
    case WaybilTypeComingEnums.provider:
      state.selectedProviderComing.forEach(coming => {
        if (
          !state.choosedProviderComing.some(choosed => choosed.id === coming.id)
        )
          state.choosedProviderComing.push(coming);
      });
      break;

    default:
      state.selectedComing.forEach(coming => {
        if (!state.choosedComing.some(choosed => choosed.id === coming.id))
          state.choosedComing.push(coming);
      });
      break;
  }
};

/**
 * Обрабатывает создания накладной
 */
const handleCreateWaybill = async (): Promise<void> => {
  if (recognizingInvoices.value) return;
  if (!hasAccess.value) return showMessage('', 'Недостаточно прав', 'w');

  state.loader = true;

  try {
    const documentsIds = state.documents.map(document => document.id);

    if (props.type === WaybilTypeComingEnums.cbed) {
      for (const coming of state.choosedComing) {
        if (!coming.kitsSelected) {
          const kits = await getKitsByAssembleId(
            coming.id,
            coming.maxCreateKol
          );
          kits.filter(kit => kit.countToReceived > 0);

          coming.kitsSelected = kits.map(kit => ({
            id: kit.id,
            count_to_received: Number(kit.countToReceived)
          }));
        }
      }
    }

    const isProvider = props.type === WaybilTypeComingEnums.provider;

    const productList = getProductList(
      isProvider ? state.choosedProviderComing : state.choosedComing
    );

    if (productList.length === 0) {
      state.loader = false;
      return showMessage('', 'Выберите позиции для прихода', 'w');
    }

    const res = await createWaybill({
      sclad: state.isSclad,
      documentsIds: documentsIds,
      productList,
      typeComing: props.type,
      description: state.description,
      companyId: stateProvider.selectedProvider?.id || null
    });

    showMessage('', 'Приход создан', 's');
    state.loader = false;
    emit('unmount-create', res);
  } catch (error: any) {
    showMessage('', error?.message || 'Не удалось создать приход', 'e');
  } finally {
    state.loader = false;
  }
};

/**
 * Нормализует единицу измерения из ответа поставок к enum, который ожидают таблицы прихода
 * @param unit
 * @returns
 */
const normalizeProviderUnit = (unit?: string): UnitsEnum => {
  switch (unit?.toLowerCase()) {
    case 'л':
      return UnitsEnum.l;
    case 'кг':
      return UnitsEnum.kg;
    case 'м':
      return UnitsEnum.m;
    case 'м.куб':
    case 'м3':
    case 'м^3':
      return UnitsEnum.mCub;
    case 'шт':
    default:
      return UnitsEnum.pc;
  }
};

/**
 * Возвращает числовой id единицы измерения из ответа поставок.
 * Используется для отправки корректного `unitType` на бек.
 * @param unit
 * @returns
 */
const getProviderUnitTypeId = (unit?: string): number => {
  switch (unit?.toLowerCase()) {
    case 'л':
      return 2;
    case 'кг':
      return 3;
    case 'м':
      return 4;
    case 'м.куб':
    case 'м3':
    case 'м^3':
      return 5;
    case 'шт':
    default:
      return 1;
  }
};

/**
 * Преобразует список поставок компании в строки таблицы выбранных позиций.
 */
const mapDeliveriesToProviderItems = (
  deliveries: IDeliveryByCompany[]
): IProviderItem[] => {
  return deliveries.flatMap(delivery => {
    return delivery.delivery_positions.map(position => {
      return {
        id: position.deliveryPositionId,
        deliveryId: position.deliveryId,
        deliveryPositionId: position.deliveryPositionId,
        entityId: position.entityId,
        name: position.name,
        aliases: position.aliases || [],
        unitType: normalizeProviderUnit(position.unit),
        unitTypeId: getProviderUnitTypeId(position.unit),
        instance_type: position.instance_type ?? null,
        orderedQuantity: Number(position.orderedQuantity) || 0,
        availableQuantity:
          Number(position.availableQuantity ?? position.quantity) || 0,
        countParish:
          Number(position.availableQuantity ?? position.quantity) || 0,
        sum: Number(position.sum) || 0,
        note: position.description || '',
        type: position.type as RecourcesEntityEnum,
        ava_path: position.image || undefined
      };
    });
  });
};

const mapDeliveryToProviderItems = (
  delivery: IDeliveryByCompany | null
): IProviderItem[] => {
  if (!delivery) return [];

  return mapDeliveriesToProviderItems([delivery]);
};

/**
 * Устанавливает комплекты для сборки по id
 * @param {number} id
 * @param {IKitAssemble[]} kits если переданы, то подставлются данные значение, иначе подгружатся все комплекты
 */
const setKitsToAssemble = async (
  id: number,
  kits?: IKitAssemble[]
): Promise<void> => {
  // ищем нужную сборку
  const currentComing = state.allComing.find(coming => coming.id === id);

  if (!currentComing) return;

  let kitsSelected = [];

  // если переданны измененные комплекты, то устанавливаем их
  if (kits) {
    kitsSelected = kits.map(kit => ({
      id: kit.id,
      count_to_received: Number(kit.countToReceived)
    }));

    const kitsIds = kits.map(kit => kit.id);

    // сохраняем наборы для повторного открытия модального окна
    state.assembleKits[id] = state.assembleKits[id].map(originKit => {
      if (!kitsIds.includes(originKit.id))
        return { ...originKit, countToReceived: 0 };

      const newKit = kits.find(kit => kit.id === originKit.id);

      return newKit;
    });

    // если не переданы, то получаем все комплекты и устанавливаем их
  } else {
    const assemble = state.allComing.find(coming => coming.id === id);
    const result = await getKitsByAssembleId(id, assemble.maxCreateKol);

    if (result === null) {
      showMessage('', 'Такой сборки не существует', 'e');
      return;
    }

    kitsSelected = result.map(kit => ({
      id: kit.id,
      count_to_received: Number(kit.kolvo_collected)
    }));
  }

  // Считаем новое количество на приход
  const countParish = kitsSelected.reduce(
    (acc, cur) => acc + Number(cur.count_to_received),
    0
  );

  // Заменяем старый объект на новый для реактивности
  Object.assign(currentComing, {
    ...currentComing,
    kitsSelected,
    countParish
  });

  // заменяем также в таблице выбранных элементов
  const choosedComing = state.choosedComing.find(coming => coming.id === id);
  if (choosedComing)
    Object.assign(choosedComing, {
      ...choosedComing,
      kitsSelected,
      countParish
    });
};

type TWaybillProductPayload = CreateWaybillProductDto & {
  deliveryId?: number | null;
  deliveryPositionId?: number | null;
  unitTypeId?: number | null;
};

/**
 * Получаем продукт для отправки на сервер
 * Для поставщиков дополнительно дублируем числовой id единицы измерения
 * в поле `unitTypeId`, а также сохраняем ссылку на исходную позицию заказа
 * через `deliveryId` и `deliveryPositionId`.
 */
const getProductList = (data: IComing[] | any[]): TWaybillProductPayload[] => {
  const cloned = JSON.parse(JSON.stringify(data));

  return cloned
    .map(currentElement => {
      const isCbed = currentElement.type === PositionItemType.cbed;
      const id =
        currentElement.entityId ||
        (isCbed ? currentElement.cbed_id : currentElement.product_id) ||
        currentElement.id;

      const quantity = Number(currentElement.countParish);

      const materialId =
        currentElement.type === PositionItemType.material ? id : null;
      const toolsId =
        currentElement.type === PositionItemType.tools ? id : null;
      const productId =
        currentElement.type === PositionItemType.product ? id : null;
      const inventaryId =
        currentElement.type === PositionItemType.inventary ? id : null;
      const instrumentId =
        currentElement.type === PositionItemType.instrument ? id : null;
      const cbedId = currentElement.type === PositionItemType.cbed ? id : null;
      const detalId =
        currentElement.type === PositionItemType.detal ? id : null;
      const equipmentId =
        currentElement.type === PositionItemType.equipment ? id : null;

      const assembleId =
        props.type === WaybilTypeComingEnums.cbed
          ? currentElement.worker_id
          : null;
      const metalloworkingId =
        props.type === WaybilTypeComingEnums.metal
          ? currentElement.worker_id
          : null;
      const companyId =
        props.type === WaybilTypeComingEnums.provider
          ? stateProvider.selectedProvider?.id
          : null;
      const unitType =
        currentElement?.unitTypeId ?? currentElement?.unitType ?? null;
      const unitTypeId =
        props.type === WaybilTypeComingEnums.provider ? unitType : undefined;
      const deliveryId =
        props.type === WaybilTypeComingEnums.provider
          ? currentElement.deliveryId ?? null
          : undefined;
      const deliveryPositionId =
        props.type === WaybilTypeComingEnums.provider
          ? currentElement.deliveryPositionId ?? null
          : undefined;
      return {
        art: currentElement.designation || currentElement.articl,
        name: currentElement.name,
        quantity,
        ezId: 1,
        entityType: currentElement.type,
        workerType: props.type,
        description: currentElement.note ?? currentElement.description,
        sum: currentElement.sum,
        kitsSelected: currentElement.kitsSelected,
        deliveryId,
        deliveryPositionId,
        unitType,
        unitTypeId,
        materialId,
        toolsId,
        productId,
        inventaryId,
        instrumentId,
        cbedId,
        detalId,
        equipmentId,
        assembleId,
        metalloworkingId,
        companyId
      };
    })
    .filter(productListItem => productListItem.quantity > 0);
};

/**
 * Инициализаруем состояние модального окна при открытие
 */
const init = async (): Promise<void> => {
  // clearPagination();
  state.isSclad = props.type !== WaybilTypeComingEnums.provider;

  if (props.type === WaybilTypeComingEnums.provider) {
    stateProvider.selectedProvider = null;
    resetProviderTableState();
  }

  if (props.parentData) {
    stateAssemble.parentId = props.parentData.parentId;
    stateMetalloworking.parentId = props.parentData.parentId;

    stateMetalloworking.parentType = props.parentData.parentType;
    stateAssemble.parentType = props.parentData.parentType;
  }

  await loadData();
};

const loadData = async (): Promise<void> => {
  switch (props.type) {
    case WaybilTypeComingEnums.metal:
      await fetchMetaloworkingComing();

      break;

    case WaybilTypeComingEnums.cbed:
      await fetchAssembleComing();
      break;

    case WaybilTypeComingEnums.provider:
      await fetchProviderItemsComing();
      break;

    default:
      break;
  }
};

/**
 * Обрабатываем скролл таблицы
 */
const callPagination = (event: Event): void => {
  switch (props.type) {
    case WaybilTypeComingEnums.metal:
      callPaginationMetalloworking(event);
      break;

    case WaybilTypeComingEnums.cbed:
      callPaginationAssemble(event);
      break;

    case WaybilTypeComingEnums.provider:
      callPaginationProvider(event);
      break;

    default:
      clearPagination();
      break;
  }
};

/**
 * Сбрасывает фильтры у всех типов поставщиков
 */
const resetFilters = (): void => {
  resetProviderFilters();
  resetMetalloworkinFilter();
  resetAssembleFilter();
};

/**
 * Сбрасывает все подгруженные данные у всех типов поставщиков
 */
const clearPagination = (): void => {
  clearPaginationAssemble();
  clearPaginationMetalloworking();
  clearPaginationProvider();
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      init();
    } else {
      state.allComing = [];
      state.oldComing = [];
      clearProviderTableData();
      state.selectedComing = [];
      state.choosedComing = [];
      state.assembleKits = {};
      resetFilters();
      clearPagination();
    }
  },
  {
    immediate: true
  }
);

const { startThisTour } = useTour(
  'modal-add-new-waybill-tour',
  modalAddNewWaybillTour
);
</script>

<style scoped>
.modal-add-new-waybill_assemble {
  width: 1200px;
}
.modal-add-new-waybill_provider {
  width: 940px;
}

.modal-add-new-waybill_metalloworking {
  width: 1140px;
}

.modal-add-new-waybill__main,
.modal-add-new-waybill__table-wrapper,
.modal-add-new-waybill__block {
  display: flex;
  flex-direction: column;
}

.modal-add-new-waybill__main {
  gap: 15px;
}

.modal-add-new-waybill__recognition-result {
  color: var(--text-secondary);
  font-size: 14px;
}

.modal-add-new-waybill__recognition-result ul {
  max-height: 120px;
  margin: 4px 0 0;
  padding-inline-start: 20px;
  overflow: auto;
}

.modal-add-new-waybill__pending {
  gap: 12px;
}

.modal-add-new-waybill__pending-position {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(220px, 40%);
  align-items: start;
  gap: 12px;
}

.modal-add-new-waybill__provider-filter {
  height: 44px;
}

.modal-add-new-waybill__orders-block {
  gap: 12px;
}

.modal-add-new-waybill__orders-empty {
  color: var(--text-secondary-color);
}

.modal-add-new-waybill__provider-label {
  display: flex;
  gap: 10px;
  margin: 0;
  font-size: 18px;
}

.modal-add-new-waybill__provider-title {
  color: var(--text-brand);
}

.modal-add-new-waybill__table-wrapper,
.modal-add-new-waybill__block {
  gap: 10px;
}

.modal-add-new-waybill__block:has(.scroll-wrapper__track_vertical) {
  padding: 15px 6px 15px 15px;
}

.modal-add-new-waybill__block-title {
  font-size: 18px;
}

.modal-add-new-waybill__table {
  height: 500px;
}

.modal-add-new-waybill__table-wrapper button.modal-add-new-waybill__button {
  align-self: flex-end;
  padding: 10.5px 13px;
}

:deep(button.modal-add-new-waybill__button span),
.modal-add-new-waybill__actions-buttons,
.modal-add-new-waybill__buttons {
  display: flex;
}

.modal-add-new-waybill__actions-buttons {
  justify-content: flex-end;
  gap: 10px;
}

.modal-add-new-waybill__buttons {
  gap: 20px;
  justify-content: center;
}

button.modal-add-new-waybill__button {
  gap: 10px;
}

.modal-add-new-waybill__switch {
  align-self: flex-start;
}

.modal-add-new-waybill__available {
  display: flex;
  gap: 10px;
}
</style>
