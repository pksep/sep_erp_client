<template>
  <BasePage data-testid="Assembly">
    <template #title> {{ $tt('views.assembly.title') }}</template>
    <div class="assembly-order">
      <div
        class="order-filter__with-filters"
        data-testid="DeficitCbed-Filters-Wrapper"
      >
        <YButton
          class="order-filter__build"
          size="small"
          type="outline"
          @click="openBuildOperation"
        >
          Сборка по операциям
        </YButton>
        <OrderFilter
          class="order-filter"
          data-testid="Assembly-Filters-OrderFilter"
          @unmount-select="orderFiltering"
          @unmount-type="typeOrderFiltering"
        />
        <div
          class="order-filter-wrapper__filters"
          data-testid="DeficitCbed-Filters"
        >
          <YFilterTag
            data-testid="Assembly-Filters-Status"
            title="Тип: "
            :multiply="false"
            :options="state.sortTypes"
            :selected-values="[state.sortTypeValue]"
            @change="value => selectTypeFilter('selectType', value)"
          />
          <YFilterTag
            data-testid="Assembly-Filters-Status"
            title="Готовность к сборке: "
            :multiply="false"
            :options="state.sortReadinesTypes"
            :selected-values="[state.sortReadiness]"
            @change="value => selectTypeFilter('selectReadines', value)"
          />
          <YBaseFilter
            title="Исполнители:"
            class="assembly__select"
            is-show-mini-options
            is-posible-to-clear
            default-option="Все"
            :options="state.userInitials"
            v-model="state.choosenUsers"
            @change="clearBaseFilter"
            @click="selectUser"
          />
        </div>

        <section class="order-filter__section" data-testid="Assembly-Section">
          <YTable
            class="assembly-table"
            @unmount-scroll="callPagination"
            data-testid="Assembly-ScrollTable"
            body-id="assemble-table-body"
            search-id="table-search"
          >
            <template #head>
              <YHeadTableRow data-testid="Assembly-TableHead-TableRow">
                <YTableTh
                  id="assembly-table-checkbox"
                  class="assemble__table-th assemble__table-th__checkbox"
                >
                  <YCheckbox
                    size="small"
                    @change="checkAll"
                    data-testid="DeficitCbed-TableHeader-CheckboxSelectAll"
                    :modelValue="
                      state.checkAss.size === state.getAssembles.length &&
                      state.checkAss.size !== 0
                    "
                  />
                </YTableTh>
                <YTableTh
                  class="assemble__table-th assemble__table-th__popover"
                  id="assembly-table-popover"
                />
                <YTableTh
                  class="assemble__table-th assemble__table-th__index"
                  id="assemblyTable-index"
                  data-testid="Assembly-TableHead-Index"
                >
                  №
                </YTableTh>
                <YTableTh
                  v-for="(item, inx) in state.assembleTableItems.header"
                  :key="inx"
                  :id="`assembly-table-${item.label}`"
                  :class="[
                    `assemble__table-th`,
                    `assembly__table-${item.label}`,
                    {
                      'assembly__table-checked': state.checkColumns.has(inx)
                    }
                  ]"
                  :data-testid="`Assembly-TableHead-${toPascalCase(item.label)}`"
                >
                  {{ $tt(`assembleTable.${item.label}`) }}
                </YTableTh>
              </YHeadTableRow>
            </template>
            <template #search>
              <YSearch
                :placeholder="$tt(`views.assembly.placeholder`)"
                @enter="keySearch"
                show-history
                data-testid="Assembly-TableHead-Search"
              />
            </template>
            <template #body>
              <YTableRow
                v-for="(assemble, inx) of state.getAssembles"
                :key="inx"
                @mousedown="getCheck(assemble)"
                @dblclick="openIzd(assemble)"
                :data-testid="`Assembly-TableBody-Tr${assemble.id}`"
              >
                <YTableTd>
                  <YCheckbox
                    size="small"
                    :model-value="state.checkAss.has(assemble.id)"
                    data-testid="DeficitCbed-TableData-Checkbox"
                    @update:modelValue="() => getCheck(assemble)"
                    @mousedown.stop
                  />
                </YTableTd>
                <YTableTd
                  class="td-popover"
                  @mousedown.stop
                  @click.stop="openPopover(assemble.id)"
                >
                  <YPopover
                    tooltip="Заказы, операции и др."
                    :is-show="state.openPopover[assemble.id]"
                    @close="closePopover(assemble.id)"
                    :options="getOptionsPopover(assemble)"
                  />
                </YTableTd>
                <YTableTd
                  class="center"
                  id="th1"
                  data-testid="Assembly-TableBody-Index"
                >
                  {{ inx + 1 }}
                </YTableTd>
                <YTableTd
                  class="center"
                  id="th2"
                  data-testid="Assembly-TableBody-Image"
                >
                  <TableImage
                    :ava-path="assemble?.cbed?.ava_path || ''"
                    :ava-alt="assemble?.cbed?.name"
                  />
                </YTableTd>
                <YTableTd
                  class="assembly__td-type center"
                  id="th3"
                  data-testid="Assembly-TableBody-Type"
                >
                  <div class="assembly__type">
                    <YBadges
                      type="contrast-blue"
                      disabled
                      :text="
                        assemble.type_izd == IzdType.product ? 'ИЗД' : 'СБ'
                      "
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  id="th4"
                  data-testid="Assembly-TableBody-TdDesignation"
                >
                  <span data-testid="Assembly-TableBody-Designation">{{
                    assemble?.cbed?.designation || 'Нет Обозначения'
                  }}</span>
                </YTableTd>
                <YTableTd
                  class="assembly__td-name"
                  id="th5"
                  data-testid="Assembly-TableBody-TdName"
                >
                  <span data-testid="Assembly-TableBody-Name">{{
                    assemble?.cbed?.name || 'Нет наименования'
                  }}</span>
                  <DiscontinuedIcon v-if="assemble?.cbed?.discontinued" />
                </YTableTd>

                <YTableTd
                  class="center tooltip"
                  id="th6"
                  data-testid="Assembly-TableBody-TdKolvo"
                >
                  {{ assemble.cbed.production_ordered }}
                </YTableTd>
                <YTableTd
                  id="th16"
                  class="center"
                  data-testid="Assembly-TableBody-TdUrgencyDate"
                >
                  {{ returnUrgencyDate(assemble) }}
                </YTableTd>
                <YTableTd
                  class="center"
                  id="th7"
                  data-testid="Assembly-TableBody-TdFirstDate"
                >
                  {{ returnFirstDate(assemble) }}
                </YTableTd>
                <YTableTd
                  class="center"
                  id="th9"
                  @click.stop="openOperationPath(assemble)"
                  data-testid="Assembly-TableBody-TdOperation"
                >
                  <button
                    class="none link"
                    @click="openOperationPath(assemble)"
                    @keyup.enter="openOperationPath(assemble)"
                    data-testid="Assembly-TableBodyTrTd9Paragraph"
                  >
                    {{ showOperationLength(assemble) }}
                  </button>
                </YTableTd>
                <YTableTd
                  id="th10"
                  class="center"
                  data-testid="Assembly-TableBody-PrecentCreatedTd"
                >
                  <span
                    class="assembly__circular-progress"
                    data-testid="Assembly-TableBody-PrecentCreated"
                  >
                    <YCircularProgress
                      :percent="assemble.precentCreated || 0"
                      :data-testid="`Assembly-CircleProgress`"
                    />
                    {{ assemble.precentCreated || 0 }}%
                  </span>
                </YTableTd>
                <!-- Готовность -->
                <YTableTd class="center" id="th11">
                  <div class="assemble__table-td-complete">
                    <YBadges
                      v-if="assemble?.collected > 0"
                      type="green"
                      disabled
                      text="Да"
                    />
                    <YBadges v-else type="red" disabled text="Нет" />
                    <span>
                      {{ assemble.collected }}/{{
                        transmittedMinusAccepted(assemble)
                      }}
                    </span>
                  </div>
                </YTableTd>
                <!-- Готовность к сборке -->
                <YTableTd
                  class="hover center"
                  id="th13"
                  data-testid="Assembly-TableBody-TimeComplite"
                >
                  {{ assemble?.timeComplite || 0 }}
                </YTableTd>
                <!-- Время на изготовление -->
              </YTableRow>
            </template>
          </YTable>
        </section>
        <div
          v-if="state.hasAcess"
          class="assembly__buttons"
          data-testid="Assembly-ButtonControl"
        >
          <YTooltip
            position="top-center"
            hint="Сначала закончите настройку столбцов"
            :is-can-show="state.choosePrint"
          >
            <YButton
              @click="openChoosePrint"
              data-testid="Assembly-Button-PrintColumns"
              :disabled="state.choosePrint"
            >
              <template #left-icon>
                <YIcon width="16" height="16" name="printer" />
              </template>
              Столбцы для печати
            </YButton>
          </YTooltip>
          <YButton
            @click="exportToExcel"
            disabled
            data-testid="Assembly-Button-ExportToExcel"
          >
            Экспорт в EXCEL
          </YButton>
          <YButton
            :disabled="state.isDisabled"
            @click="openBanDialog"
            data-testid="BaseDetals-Button-Archive"
          >
            <template #left-icon>
              <YIcon width="16" height="16" name="archive" />
            </template>
            Архив
          </YButton>
        </div>
      </div>
      <PrintChoose
        v-if="state.choosePrint"
        :type="ExportTypesEnum.pdf"
        class="assembly__print-choose"
        data-testid="Assembly"
        translation-prefix="assembleTable"
        @close="state.choosePrint = false"
        @choose-columns="unmountChooseColumns"
        :columns="state.assembleTableItems.header"
      />
      <PrintChoose
        v-if="state.chooseExcel"
        :type="ExportTypesEnum.excel"
        class="assembly__print-choose"
        data-testid="Assembly"
        translation-prefix="assembleTable"
        @close="state.choosePrint = false"
        @choose-columns="unmountChooseColumns"
        :columns="state.assembleTableItems.header"
      />
    </div>
    <BanDialog
      :dialog-open="state.banDialog"
      @ban="banned"
      :name="state.selectAssembly?.cbed?.name"
      @cancel="state.banDialog = false"
      data-testid="Assembly-BanDialog"
    />
    <ModalAttachFileComponent
      v-model="state.itemFiles"
      v-if="state.showModalFiles"
      :data-testid="`Assembly-Modal-OpenFile`"
      @close="state.showModalFiles = false"
    />
    <ModalDescription
      :open="state.showDescriptionModal"
      :parametrs="state.description"
      @unmount-close="state.showDescriptionModal = false"
    />
    <ModalOperationPath
      :open="state.isShowAsembleOperationModal"
      :assembleId="state.assemble_props?.id"
      :data-testid="`Assembly-Modal-OpenPath${state.assemble_props?.id}`"
      @unmount-save="unmountOperationPath"
      @unmount-close="unmountCloseModal"
    />
    <ModalWorkingsOperations
      v-if="state.openBuildOperation"
      :key="state.buildOperationKey"
      is_type="ass"
      data-testid="Assembly-Modal-WorkingsOperations"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :data-testid="`Assembly-Modal-ShipmentsToIzed${state.idForSchipment}`"
    />

    <ModalCbed
      :id="state.cbedId"
      :open="state.modalCbed"
      @unmount="closeCbed"
      :data-testid="`Assembly-ModalCbed${state.cbedId}`"
    />
    <ModalProduct
      :id="state.productId"
      :open="state.modalProduct"
      @unmount="closeProduct"
      :data-testid="`Assembly-Modal-Product${state.productId}`"
    />
    <ModalUsersList
      :open-modal="state.showModalUserList"
      :users-list="[state.userIds]"
      get-one
      @unmount="unmountUser"
      @close="state.showModalUserList = false"
      data-testid="Assembly-Modal-UsersList"
    />
    <Loader v-if="state.loader" />
  </BasePage>
</template>

<script setup lang="ts">
// import * as XLSX from 'xlsx';
import { random } from 'lodash';
import { showMessage, toPascalCase } from '@/utils/';
import {
  AssembleIzdEnum,
  dateToFormat,
  ModelAssemble,
  moreMinusNum,
  OrderTypeEnum,
  SortReadinesEnum
} from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed';
import { computed, onBeforeUnmount, onMounted, reactive, watch } from 'vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalWorkingsOperations from '@/components/Sclad/ModalWorkingsOperations';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import { useAssembleStore } from '@/stores/assemble';
import { useAuthStore } from '@/stores/auth';
import ModalUsersList from '@/components/Users/ModalListUser';
import { AssemblyTypeIzdEnum } from '@/components/Sclad/interfaces/interfaces';
import { IzdType } from '@sep-erp-server/zod-shared';
import {
  compareShipmentWorkingDate,
  EntityTypes
} from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { assembleTableItems } from './assembly-items';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import TableImage from '@/UI/TableImage.vue';
import BanDialog from '@/UI/BanDialog.vue';
import PrintChoose from '@/components/Print/PrintChoose.vue';
import { TCroppedUser } from '@/stores/interfaces/users';
import { useShipmentStore } from '@/stores/shipments';
import { ExportTypesEnum } from '@/components/Print/interfaces/interfaces';
// import { useStockOrderStore } from '@/stores/stock-order';

// const productStore = useProductStore();
// const cbedStore = useCbedStore();

const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const shipmentStore = useShipmentStore();
// const stockStore = useStockOrderStore();

const state = reactive({
  description: '',
  itemFiles: [],
  showModalFiles: false,
  showDescriptionModal: false,

  isShowAsembleOperationModal: false,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,

  assemble_props: null,
  showModalUserList: false,
  openBuildOperation: false,
  buildOperationKey: random(1, 999),
  isDisabled: true,

  loader: false,

  sortTypes: [
    {
      label: 'СБ',
      value: AssembleIzdEnum.cbed,
      type: 'contrast-blue'
    },
    {
      label: 'ИЗД',
      value: AssembleIzdEnum.product,
      type: 'contrast-blue'
    }
  ],
  sortTypeValue: AssembleIzdEnum.all,

  filteringType: OrderTypeEnum.buyer,
  stockIds: [],
  shipmentIds: [],
  cbedIds: [],
  productIds: [],

  sortReadiness: SortReadinesEnum.any,
  sortReadinesTypes: [
    {
      label: 'Нет',
      value: SortReadinesEnum.no,
      type: 'red'
    },
    {
      label: 'Да',
      value: SortReadinesEnum.yes,
      type: 'green'
    }
  ],

  userInitials: [],
  choosenUsers: [],
  userIds: null,

  cbedId: null,
  productId: null,
  modalProduct: false,
  modalCbed: false,

  selectAssembly: null,

  currentPage: 0,
  isScrolling: false,
  isArchive: false,
  searchString: '',
  checkColumns: new Set(),

  isShowShipments: false,
  banDialog: false,
  choosePrint: false,
  chooseExcel: false,
  openPopover: {},
  checkAss: new Set(),

  getAssembles: computed(() => assembleStore.getAssembles),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('assembly', 'changeEverything')
  ),
  assembleTableItems
});

// const shipmentListRef = ref(null);

const unmountUser = (user: TCroppedUser): void => {
  state.userInitials = [
    {
      key: String(user.id),
      value: user.login,
      hint: user.initial
    }
  ];
  state.choosenUsers = [String(user.id)];
  state.userIds = user.id;
};

const unmountCloseModal = (): void => {
  state.isShowAsembleOperationModal = false;
};

const unmountOperationPath = async (assemble: ModelAssemble): Promise<void> => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const unmountChooseColumns = (columns: Set<number>): void => {
  state.checkColumns = columns;
};

const openBuildOperation = () => {
  state.openBuildOperation = true;
  state.buildOperationKey = random(1, 999);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  // state.cbedIds = [];
  // state.productIds = [];
  assembleStore.clearAssemble();
  clearPaginationData();
  state.searchString = str;
  await updateData();
  state.loader = false;
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filteringType = filter;
};

const openBanDialog = (): void => {
  state.banDialog = true;
};

const openChoosePrint = (): void => {
  state.choosePrint = true;
};

const closePopover = (id: number): void => {
  state.openPopover[id] = false;
};

const showOperationLength = (assembly: ModelAssemble): number =>
  assembly?.tech_process?.operations?.length || 0;

const banned = async (): Promise<void> => {
  if (!state.selectAssembly)
    return showMessage('', 'Выберите объект для удаления', 'w');
  await assembleStore.fetchAssemblyDelete(state.selectAssembly.id);

  return showMessage('', 'Статус Сборки изменен', 's');
};

const openIzd = (ass: ModelAssemble): void => {
  const id = ass.cbed.id;
  if (!id) return;
  if (ass.type_izd === AssemblyTypeIzdEnum.cbed) {
    state.cbedId = id;
    state.modalCbed = true;
  } else {
    state.productId = id;
    state.modalProduct = true;
  }
};

const returnShipmentsDateModal = assemble => {
  state.typeForShipment =
    assemble.type_izd === AssembleIzdEnum.cbed
      ? EntityTypes.cbed
      : EntityTypes.product;
  state.idForSchipment = assemble.cbed?.id;
  state.shipmentKey = random(1, 999);
};

const openOperationPath = (assemble: ModelAssemble): void => {
  if (!assemble?.tech_process?.operations)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.assemble_props = assemble;
  state.isShowAsembleOperationModal = true;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const orderFiltering = async (ids: number[]): Promise<void> => {
  state.loader = true;
  switch (state.filteringType) {
    case OrderTypeEnum.buyer:
      state.shipmentIds = ids;
      for (const id of state.shipmentIds) {
        const entity = await getShipments(id);
        state.cbedIds = [...state.cbedIds, ...entity.cbed];
        state.productIds = [...state.cbedIds, ...entity.product];
      }
      break;

    case OrderTypeEnum.sclad:
      state.stockIds = ids;
      /*
      for (const id of state.stockIds) {
        const ids = await getShipments(id);
        state.cbedIds = [...state.cbedIds, ...ids];
      }
      */
      break;
  }

  state.loader = false;
};

const getOptionsPopover = computed(() => {
  return (assembly: ModelAssemble) => [
    {
      value: 'Заказы',
      function: () => returnShipmentsDateModal(assembly)
    },
    {
      value: 'Примечание',
      function: () => openDescription(assembly.description)
    },
    {
      value: 'Операции',
      function: () => openOperationPath(assembly)
    }
  ];
});

const openDescription = (description: string): void => {
  state.description = description;
  state.showDescriptionModal = true;
};

/*
const openDocuments = async (
  id: number,
  typeIzd: AssemblyTypeIzdEnum
): Promise<void> => {
  state.showModalFiles = true;
  state.loader = true;
  const entity =
    typeIzd === AssemblyTypeIzdEnum.cbed
      ? await cbedStore.fetchIncludesCbed({
          includes: ['documents'],
          id
        })
      : await productStore.fetchIncludesProduct({
          includes: ['documents'],
          id
        });
  state.loader = false;

  if (!entity?.documents?.length) return showMessage('', 'Документов нет', 'w');

  state.itemFiles = entity.documents;
};
*/

const returnFirstDate = (ass: ModelAssemble) => {
  return compareShipmentWorkingDate(ass);
};

const exportToExcel = (): void => {
  state.chooseExcel = true;
  /*
  let dt: any = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  const tablebody = document.getElementById('assembly-body');
  const formatName = `Сборка от ${dt}`;

  const workbook = XLSX.utils.table_to_book(tablebody, {
    sheet: 'sheet'
  });

  const wscols = Array.from({ length: 16 }, (_, inx) => {
    if (inx === 0) return { wch: 5 };
    return { wch: 20 };
  });

  const sheet = workbook.Sheets['sheet'];

  sheet['!rows'][0] = { hpt: 25, hpx: 25, level: 2 };
  sheet['!rows'][1] = { hpt: 30, hpx: 30, level: 2 };

  sheet['!cols'] = wscols;
  sheet['!cols'][7] = { hidden: true };
  sheet['!cols'][8] = { hidden: true };
  sheet['!cols'][10] = { hidden: true };
  sheet['!cols'][12] = { hidden: true };
  sheet['!cols'][15] = { hidden: true };

  sheet['A2'] = { t: 's', v: formatName };

  const wopts = {
    bookType: 'xlsx',
    bookSST: false,
    type: 'base64'
  };
  const wbout = XLSX.write(workbook, wopts as any);
  const mediaType =
    'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
    wbout;
  window.location.href = mediaType;
  */
};

const transmittedMinusAccepted = ({ submitted, kolvo_create }) => {
  return moreMinusNum(submitted - kolvo_create);
};

const returnUrgencyDate = (assembly: ModelAssemble): string =>
  dateToFormat(assembly?.shipment?.date_by_urgency);

const closeProduct = (): void => {
  state.modalProduct = false;
  state.productId = null;
};

const closeCbed = (): void => {
  state.modalCbed = false;
  state.cbedId = null;
};

/*
const toSetOrders = async shipments => {
  state.loader = true;

  await clearAllAssemble({
    shipmentId: shipments.id,
    cbed_ids: shipments.cbed_ids,
    product_ids: [shipments.product_id]
  });
  state.loader = false;
};

const toSetOrdersAss = async work => {
  state.loader = true;
  await clearAllAssemble({
    cbed_ids: work.cbed_ids,
    product_ids: work.product_ids
  });
  state.loader = false;
};
*/

const selectTypeFilter = (
  type: 'selectType' | 'selectReadines',
  value: AssembleIzdEnum[] | SortReadinesEnum[]
): void => {
  if (type === 'selectType') {
    state.sortTypeValue = value[0] as AssembleIzdEnum;
  } else {
    state.sortReadiness = value[0] as SortReadinesEnum;
  }
};

const getShipments = async (shipmentsId: number) => {
  const entityIds = {
    cbed: [],
    product: []
  };

  if (state.filteringType === OrderTypeEnum.buyer) {
    state.loader = true;
    const res = await shipmentStore.fetchAllIzdToShipments(shipmentsId);
    state.loader = false;

    res.cbedIds = res.cbeds.map(cbed => cbed?.id).filter(Boolean);
    res.productIds = [res.product.id];

    entityIds.cbed = res.cbedIds;
    entityIds.product = res.productIds;
  } else if (state.filteringType === OrderTypeEnum.sclad) {
    /*
    entityIds = stockStore.getStockOrders
      .filter(
        stock =>
          state.stockIds.includes(stock.id) &&
          stock.items.some(item => item.cbed_id)
      )
      .flatMap(stock =>
        stock.items.map(item => item.cbed_id !== null && item.cbed_id)
      );

    entityIds = entityIds.flat();
    */

    if (state.stockIds.length) {
      clearPaginationData();
      return [];
    }
  }
  return entityIds;
};

const clearBaseFilter = (value: []): void => {
  if (Array.isArray(value)) {
    state.choosenUsers = [];
    state.userInitials = [];
    state.userIds = null;
  }
};

watch(
  [
    () => state.sortTypeValue,
    () => state.userIds,
    () => state.shipmentIds,
    () => state.stockIds,
    () => state.sortReadiness
  ],
  async () => {
    clearPaginationData();
    assembleStore.clearAssemble();
    await updateData();
  }
);

const updateData = async () => {
  state.loader = true;
  await assembleStore.fetchAssemblePagination({
    page: state.currentPage,
    isBan: state.isArchive,
    productIds: state.productIds,
    cbedIds: state.cbedIds,
    shipmentId: state.shipmentIds[0],
    searchString: state.searchString,
    type_izd: state.sortTypeValue,
    parentData: null,
    sortReadines: state.sortReadiness,
    responsibleUserId: state.userIds
  });
  state.loader = false;
};

const clearPaginationData = () => {
  state.currentPage = 0;
  state.isArchive = false;
  state.searchString = '';
};

const selectUser = (): void => {
  state.showModalUserList = true;
};

/*
const clearAllAssemble = async (data?: any): Promise<void> => {
  state.loader = true;
  assembleStore.clearAssemble();
  state.responsibleUserId = null;
  state.sortTypeValue = AssembleIzdEnum.all;
  state.sortReadinessValue = SortReadinesEnum.any;
  state.selectShipmentId = data?.shipmentId ? data.shipmentId : null;
  state.cbedIds = data?.cbed_ids?.length ? data.cbed_ids : [];
  state.productIds = data?.product_ids?.length ? data.product_ids : [];
  clearPaginationData();
  await updateData();
  state.loader = false;
};
*/

const paginationFetch = async () => {
  if (state.getAssembles.length) {
    state.loader = true;
    state.currentPage += 1;
    await updateData();
    state.loader = false;
  }
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAssemblesCount,
    itemsLength: state.getAssembles.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val) state.getAssembles.forEach(user => state.checkAss.add(user.id));
  else state.checkAss.clear();
};

const getCheck = (entity: any): void => {
  state.selectAssembly = entity;
  if (state.checkAss.has(entity.id)) {
    state.isDisabled = true;
    state.checkAss.delete(entity.id);
  } else {
    state.checkAss.add(entity.id);
    state.isDisabled = false;
  }
};

onMounted(async () => {
  state.loader = true;
  assembleStore.clearAssemble();
  clearPaginationData();
  await updateData();
  state.loader = false;
});

onBeforeUnmount(async () => {
  state.loader = true;
  assembleStore.clearAssemble();
  state.loader = false;
});
</script>

<style scoped>
.order-filter__with-filters {
  --order-filter-size: 450px;
  display: grid;
  grid-template-columns: var(--order-filter-size) auto;
  gap: 10px;
  grid-template-areas:
    'build  build'
    'filter filters'
    'table table'
    'footer footer';
}

.order-filter__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'build build'
    'filter filters'
    'filter table'
    'filter footer';
}

.assembly-order {
  display: grid;
  gap: 10px;
  margin-top: -10px;
  align-items: start;
}

.assembly-order:has(aside.print-choose.assembly__print-choose) {
  grid-template-columns: 1fr 312px;
}

aside.print-choose.assembly__print-choose {
  margin-top: -61px;
}

.assembly__select {
  --filter-padding: 11px 10px;
}

td.assembly__td-type {
  div.assembly__type {
    justify-content: center;
    display: grid;
  }
}

.order-filter-wrapper__filters {
  display: grid;
  grid-column: filters;
  grid-auto-flow: column;
  justify-content: start;
  gap: 10px;
}

.order-filter__section {
  grid-column: table;
  overflow-x: hidden;
  padding: 15px;
  background: var(--white);
  border-radius: 10px;
  max-width: calc(100vw - 265px);
}

.assembly-table {
  height: calc(100vh - 358px);
}

.assembly__circular-progress {
  display: inline-flex;
  gap: 10px;
}

.order-filter {
  overflow: hidden;
  padding-block: 9px;
  grid-area: filter;
  --order-filter-table-height: calc(100vh - 330px);
}

.order-filter__build {
  justify-self: start;
  grid-column: build;
}

.assembly__buttons {
  grid-column: footer;
  display: grid;
  grid-auto-flow: column;
  gap: 10px;
  justify-self: end;
}

.assembly-table {
  th.assembly__table-checked {
    background-color: #d1e3ff;
  }
}

.assembly-table {
  th.assemble__table-th__checkbox {
    width: 50px;
  }
  th.assemble__table-th__popover {
    width: 28px;
  }
  th.assemble__table-th__index {
    width: 68px;
  }
  th.assemble__table-image {
    width: 140px;
  }
  th.assemble__table-th__name {
    width: 356px;
  }
  th.assembly__table-type {
    width: 55px;
  }
  th.assembly__table-designation {
    width: 140px;
  }

  th.assembly__table-datePlanOrered,
  th.assembly__table-order,
  th.assembly__table-dateByUrgency {
    width: 100px;
  }

  th.assembly__table-deficit {
    width: 100px;
  }
  th.assembly__table-completionPercent {
    width: 125px;
  }
  td.assembly__td-name {
    overflow: hidden;
    word-wrap: break-word;
  }
}

.assembly-table .assemble__table-td-complete {
  display: grid;
  place-items: center;
  place-content: center;
  text-align: center;
  row-gap: 5px;
}

button.none {
  border: 0;
  outline: none;
  background: transparent;
  height: auto;
  padding: 0;
  border-radius: 0;
  font-size: 14px;
}
</style>
