<template>
  <div :data-testid="props.dataTestid">
    <div
      style="margin-top: 20px; display: flex; gap: 10px; align-items: center"
      data-testid="TableComplect-ShipmentList"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="TableComplect-ShipmentList-ShipmentShow"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="TableComplect-ShipmentList-ShipmentClear"
      >
        Сбросить все фильтры
      </button>
      <button
        class="btn-small btn-del"
        @click="showDesactiveKits"
        :disabled="!Boolean(state.disactiveCount)"
        data-testid="TableComplect-SelectList-Disactive"
      >
        Измененные наборы ({{ state.disactiveCount }})
      </button>
    </div>
    <div
      class="table_block"
      data-testid="TableComplect-ShipmentList-TableBlock"
    >
      <ShipmentList
        v-if="state.isShowShipments"
        @unmount_set="toUnmountSetOrders"
        @unmount_set_work="toUnmountSetOrdersAss"
        @clear_sets="clearSets"
        @update_data="clearFetchAssemble"
        :modelsInclude="props.modelsInclude"
        ref="shipmentListRef"
        data-testid="TableComplect-TableComplect-ShipmentList"
      />

      <div
        class="table-scroll table-scroll__listener"
        ref="scrollRef"
        data-testid="TableComplect-TableComplect-ScrollContainer"
      >
        <table data-testid="TableComplect-TableComplect-Table">
          <thead data-testid="TableComplect-TableComplect-TableHead">
            <tr
              class="fixed_table_85"
              data-testid="TableComplect-TableComplect-HeaderRow"
            >
              <th data-testid="TableComplect-TableComplect-NumberColumn">№</th>
              <th data-testid="TableComplect-TableComplect-ImageColumn">
                Изображение
              </th>
              <th data-testid="TableComplect-TableComplect-DesignationColumn">
                Обозначение
              </th>
              <th data-testid="TableComplect-TableComplect-NameColumn">
                Наименование
              </th>
              <th data-testid="TableComplect-TableComplect-OrderedColumn">
                Заказано
              </th>
              <th data-testid="TableComplect-TableComplect-UrgencyDateColumn">
                Дата по срочности
              </th>
              <th
                data-testid="TableComplect-TableComplect-PlannedShipmentDateColumn"
              >
                Дата план. отгрузки
              </th>
              <th data-testid="TableComplect-TableComplect-ShipmentsColumn">
                Заказы
              </th>
              <th data-testid="TableComplect-TableComplect-OperationsColumn">
                Операции
              </th>
              <th data-testid="TableComplect-TableComplect-StatusColumn">
                Статус
              </th>
              <th data-testid="TableComplect-TableComplect-DeficitsColumn">
                Дефициты
              </th>
              <th
                data-testid="TableComplect-TableComplect-CompletionLevelColumn"
              >
                Ур. готовности к комплектации
              </th>
              <th data-testid="TableComplect-TableComplect-CollectedColumn">
                Сделано, шт
              </th>
              <th data-testid="TableComplect-TableComplect-RemainingColumn">
                Осталось, шт
              </th>
              <th data-testid="TableComplect-TableComplect-ExecutionDateColumn">
                Дата исполнения
              </th>
              <th
                data-testid="TableComplect-TableComplect-CollectedQuantityColumn"
              >
                Кол-во собрано
              </th>
              <th data-testid="TableComplect-TableComplect-ExecutorColumn">
                Исполнитель
              </th>
              <th data-testid="TableComplect-TableComplect-NoteColumn">
                Примечание
              </th>
              <th data-testid="TableComplect-TableComplect-History">
                История Изменений
              </th>
            </tr>
            <tr data-testid="TableComplect-TableComplect-SearchRow">
              <th colspan="4">
                <Search
                  :placeholder="'Поиск по Обозначению и Наименованию'"
                  @unmount="keySearch"
                  data-testid="TableComplect-TableComplect-SearchInput"
                />
              </th>
              <th colspan="14"></th>
            </tr>
          </thead>
          <tbody
            v-for="(ass, inx) of state.getAssembles"
            :key="ass"
            :data-testid="`TableComplect-TableComplect-TBody${ass.id}`"
          >
            <tr
              @click="e => setTr(ass, (e.target as HTMLElement).parentElement)"
              class="td-row"
              :data-testid="`TableComplect-TableComplect-TableRow${ass.id}`"
            >
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
                data-testid="TableComplect-TableComplect-RowNumberCell"
              >
                {{ inx + 1 }}
              </td>
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
                @dblclick="addWaybill()"
                data-testid="TableComplect-TableComplect-RowImageCell"
              >
                <img
                  v-if="ass?.cbed?.ava_path"
                  width="100"
                  height="100"
                  :src="state.pathCDN + ass?.cbed?.ava_path"
                  alt=""
                  data-testid="TableComplect-TableComplect-RowImage"
                />
                <img
                  v-else
                  width="100"
                  height="100"
                  src="@/assets/img/not_fount_img.jpg"
                  alt=""
                  data-testid="TableComplect-TableComplect-RowDefaultImage"
                />
              </td>
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
                @dblclick="addWaybill()"
                data-testid="TableComplect-TableComplect-RowDesignationCell"
              >
                {{
                  props.type === IzdType.product
                    ? ass.cbed?.articl
                    : ass.cbed?.designation
                }}
              </td>
              <td
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                class="center"
                @dblclick="showInformIzdel(ass.cbed)"
                data-testid="TableComplect-TableComplect-RowNameCell"
              >
                {{ ass.cbed?.name }}
                <AlertTriangle
                  v-if="ass.cbed?.attention"
                  :text="ass.cbed?.description"
                />
                <DiscontinuedIcon v-if="ass.cbed?.discontinued" />
              </td>
              <td
                class="center"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                data-testid="TableComplect-TableComplect-RowOrderedCell"
              >
                {{ ass?.cbed?.production_ordered }}
              </td>
              <!-- Заказано -->
              <td
                class="center"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                data-testid="TableComplect-TableComplect-RowUrgencyDateCell"
              >
                {{ returnUrgencyDate(ass) }}
              </td>
              <!-- Дата по срочности -->
              <td
                class="center"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                data-testid="TableComplect-TableComplect-RowPlannedShipmentDateCell"
              >
                {{ returnFirstDate(ass) }}
              </td>
              <!-- Дата план. отгрузки-->
              <td
                class="center"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                data-testid="TableComplect-TableComplect-RowShipmentsCell"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="returnShipmentsDateModal(ass)"
                  class="link_img"
                  alt="Показать"
                  data-testid="TableComplect-TableComplect-RowShipmentsLink"
                />
              </td>
              <!-- Заказы -->
              <td
                class="center"
                id="operation"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                data-testid="TableComplect-TableComplect-RowOperationsCell"
              >
                <p>{{ showOperationLength(ass) }}</p>
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPath(ass)"
                  class="link_img"
                  atl="Показать"
                  data-testid="TableComplect-TableComplect-RowOperationsImage"
                />
              </td>
              <!-- Операции -->
              <td
                :class="[
                  returnStatusHandle(ass.status, ass.precentCreated),
                  'center'
                ]"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                data-testid="TableComplect-TableComplect-RowStatusCell"
              >
                <p>{{ ass.precentCreated }}%</p>
              </td>
              <!-- Статус -->
              <td
                class="center"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                data-testid="TableComplect-TableComplect-RowDeficitsCell"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDeficitForObject(ass)"
                  class="link_img"
                  atl="Показать"
                  data-testid="TableComplect-TableComplect-RowDeficitsLink"
                />
              </td>
              <!-- Дефициты -->
              <td
                class="center"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                data-testid="TableComplect-TableComplect-RowCompletionLevelCell"
              >
                {{ precentComplect(ass) }}
              </td>
              <!-- Ур. готовности к комплектации -->
              <td
                class="center"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                data-testid="TableComplect-TableComplect-RowCollectedCell"
              >
                {{ ass?.collected }}
              </td>
              <!-- Сделано, шт -->
              <td
                class="center"
                :rowspan="
                  ass?.assembly_kits?.length
                    ? ass?.assembly_kits?.length + 2
                    : 1
                "
                data-testid="TableComplect-TableComplect-RowRemainingCell"
              >
                {{ leftToDo(ass) }}
              </td>
              <!-- Осталось, шт -->
              <td
                v-if="!ass?.assembly_kits?.length"
                :colspan="5"
                id="th16"
                class="center hover"
                data-testid="TableComplect-TableComplect-RowNoKitsMessageCell"
              >
                Нет собранных наборов
              </td>
            </tr>
            <tr
              v-for="kit of ass?.assembly_kits"
              :key="kit.id"
              :data-testid="`TableComplect-TableComplect${ass.id}-KitsTableRow${kit.id}`"
              @click="() => selectAssemblyKit(kit)"
              :class="{ red_back: !kit.actual_spetificatoin, 'td-row': true }"
            >
              <td
                class="center"
                data-testid="TableComplect-TableComplect-KitsRowExecutionDateCell"
              >
                {{ new Date(kit?.createdAt).toLocaleDateString('ru-RU') }}
              </td>
              <!-- Дата исполнения -->
              <td
                class="center"
                data-testid="TableComplect-TableComplect-KitsRowCollectedQuantityCell"
              >
                {{ kit.kolvo_collected }}
              </td>
              <!-- Кол-во собрано -->
              <td
                class="center"
                data-testid="TableComplect-TableComplect-KitsRowExecutorCell"
              >
                {{ getUserById(kit?.responsible_id) }}
              </td>
              <!-- Исполнитель -->
              <td
                class="center"
                data-testid="TableComplect-TableComplect-KitsRowNoteCell"
              >
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  @click="openDescription(kit.description)"
                  data-testid="TableComplect-TableComplect-KitsRowNoteLink"
                />
                <!-- Примечание -->
              </td>
              <td
                class="center"
                data-testid="TableComplect-TableComplect-KitsRowHistory"
              >
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  @click="openHistory(kit)"
                />
                <!-- история изменений -->
              </td>
            </tr>
          </tbody>
        </table>
        <div
          data-testid="TableComplect-ButtonControl-Main"
          class="container__out-btn-control"
        >
          <div
            class="btn-control out-btn-control wh_70p"
            v-if="state.selectedAssemblyKit?.id"
          >
            <button
              data-testid="TableComplect-Button-Unassemble"
              class="btn-small btn-del"
              v-if="state.selectedAssemblyKit?.id"
              @click="banComplect"
            >
              В архив
            </button>
          </div>
        </div>
      </div>

      <ModalAddWaybill
        :open="state.showAddWaybill"
        :type-open="state.typeOpen"
        :assemblyId="state.selectedAss?.id"
        @close="clearFetchAssemble"
        :data-testid="`TableComplect-TableComplect-ModalAddWaybill${state.selectedAss?.id}`"
      />
      <ModalOpenFile
        :parametrs="state.itemFiles"
        v-if="state.itemFiles.length"
        :key="state.keyWhenModalGenerateFileOpen"
        :data-testid="`TableComplect-TableComplect-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
      />
      <ModalShipmentsToIzed
        v-if="state.shipmentKey"
        :key="state.shipmentKey"
        :id="state.idForSchipment"
        :type="state.typeForShipment"
        :data-testid="`TableComplect-TableComplect-ModalShipmentsToIzed${state.shipmentKey}`"
      />
      <ModalOperationPath
        :open="state.isShowAssembleOperation"
        :assembleId="state?.ass_props?.id"
        :data-testid="`TableComplect-TableComplect-ModalOperationPath${state.ass_props?.id}`"
        @unmount-close="unmountCloseModal"
        @unmount-save="unmountOperationPath"
      />
      <ModalDescription
        :open="state.modalDescription"
        :parametrs="state.description"
        :data-testid="`TableComplect-TableComplect-ModalDescription`"
        @unmount-close="state.modalDescription = false"
      />
      <ModalCbed
        :id="state.parametrs_cbed"
        :key="state.informModalKey"
        v-if="state.parametrs_cbed"
        :data-testid="`TableComplect-TableComplect-ModalCbed${state.parametrs_cbed}`"
      />
      <ModalDeficitForObject
        :assemblyIdProps="state.selectedAss.id"
        :key="state.keyDefKomplectObject"
        :prev-izd="[]"
        v-if="state.selectedAss && state.keyDefKomplectObject"
        :data-testid="`TableComplect-TableComplect-ModalDeficitForObject${state.selectedAss.id}`"
      />
      <ModalProduct
        :id="state.parametrs_product"
        :key="state.informModalKey"
        v-if="state.parametrs_product"
        :data-testid="`TableComplect-TableComplect-ModalProduct${state.parametrs_product}`"
      />
      <ModalHistoryAction
        v-if="state.actionModalKey && state.selectedAssemblyToShowHistory?.id"
        :key="state.actionModalKey"
        :type="ActionEntityTypes.assembly_kit"
        :entity-id="state.selectedAssemblyToShowHistory?.id"
        :name="[]"
        data-testid="ModalShipments-ShipmentDetails-ModalHistoryAction"
      />
      <Loader
        v-if="state.loader"
        data-testid="TableComplect-TableComplect-Loader"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  moreMinusNum,
  statusWorkings,
  returnStatus,
  IzdType,
  dateToFormat,
  ActionEntityTypes
} from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDeficitForObject from '@/components/Sclad/Complect/ModalDeficitForObject.vue';

import {
  reactive,
  onMounted,
  watch,
  ref,
  computed,
  nextTick,
  onUnmounted
} from 'vue';
import { useAssembleStore } from '@/stores/assemble';
import { useUsersStore } from '@/stores/users';
import { ITableComplectProps } from '@/components/Sclad/Complect/interfaces/interfaces';
import {
  compareShipmentWorkingDate,
  EntityTypes,
  eSelectSpan
} from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalAddWaybill from '@/components/Sclad/Complect/ModalAddWaybill.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const usersStore = useUsersStore();
const assembleStore = useAssembleStore();
const emit = defineEmits(['unmountClearSelectedObject']);

const props = withDefaults(defineProps<ITableComplectProps>(), {
  type: IzdType.cbed,
  modelsInclude: () => [],
  parentType: null
});

const state = reactive({
  showAddWaybill: false,
  isShowDeactivate: false,
  selectedAssemblyKit: null,
  parentTypeFromProp: null,
  cbed_ids: [],
  actionModalKey: null,
  shipmentId: null,
  cbed_ids_workers: [],
  product_id: null,
  product_ids: [],
  disactiveCount: 0,
  isScrolling: false,
  searchString: '',
  page: 1,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,
  loader: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  itemFiles: [],
  selectedAssemblyToShowHistory: null,
  selectedAss: null,
  span: null,
  typeOpen: null,
  assemblyWorkings: [],

  keyOperationPathModal: 0,
  ass_props: null,
  isShowAssembleOperation: false,
  description: '',
  modalDescription: false,

  parametrs_cbed: null,
  informModalKey: null,
  parametrs_product: null,

  keyDefKomplectObject: null,
  statusWorkings: statusWorkings,
  showWaybillModal: false,
  getAssembles: computed(() => assembleStore.getAssembles),
  getUsers: computed(() => usersStore.getUsers),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  isShowShipments: false
});
const shipmentListRef = ref(null);
const scrollRef = ref(null);

watch(
  () => props.parentType,
  async newParentType => {
    state.parentTypeFromProp = newParentType;
    await shipmentListRef.value?.clearFilter();
    state.loader = true;
    await updateAssemble();
    state.loader = false;
  }
);

const unmountCloseModal = (): void => {
  state.isShowAssembleOperation = false;
};

const unmountOperationPath = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const addWaybill = (to = 'add') => {
  state.showWaybillModal = true;
  state.showAddWaybill = true;
  state.typeOpen = to;
};

const selectAssemblyKit = (kit): void => {
  state.selectedAssemblyKit = kit.actual_spetificatoin ? null : kit;
};

const banComplect = async () => {
  if (!state.selectedAssemblyKit?.id)
    return showMessage('', 'Выберите неактивный скомплектованный набор', 'w');
  state.loader = true;
  await assembleStore.fetchAssemblyKitBan(state.selectedAssemblyKit?.id);
  state.disactiveCount = await assembleStore.fetchСountDisactiveKits(
    props.type
  );
  await keySearch('');
  state.loader = false;
};

const toUnmountSetOrders = async shipment => {
  state.loader = true;
  assembleStore.breackFIlterAssembl();
  state.cbed_ids = shipment.cbed_ids;
  state.shipmentId = shipment.id;
  state.product_id = shipment.product_id;
  state.searchString = '';
  state.page = 1;
  state.cbed_ids_workers = [];
  state.product_ids = [];
  assembleStore.clearAssemble();
  emit('unmountClearSelectedObject');
  state.parentTypeFromProp = null;
  await updateAssemble();

  state.loader = false;
};

const clearSets = () => {
  state.cbed_ids = [];
  state.cbed_ids_workers = [];
  state.product_ids = [];
  state.product_id = null;
  state.shipmentId = null;
  state.searchString = '';
  state.page = 1;
  state.isShowDeactivate = false;
  assembleStore.clearAssemble();
};

const toUnmountSetOrdersAss = async work => {
  state.loader = true;
  state.cbed_ids_workers = work.cbed_ids;
  state.product_ids = work.product_ids;
  state.product_id = null;
  state.shipmentId = null;
  state.searchString = '';
  state.page = 1;
  emit('unmountClearSelectedObject');
  assembleStore.clearAssemble();
  state.isShowDeactivate = false;
  state.parentTypeFromProp = null;
  await updateAssemble();
  state.loader = false;
};

const returnFirstDate = ass => {
  return compareShipmentWorkingDate(ass);
};

const returnUrgencyDate = (metall): string =>
  dateToFormat(metall?.shipment?.date_by_urgency);

const showOperationLength = entity => {
  return entity?.tech_process?.operations?.length || 0;
};

const returnShipmentsDateModal = async izd => {
  if (!izd.id) return false;

  state.selectedAss = izd;
  state.typeForShipment =
    state.selectedAss?.type_izd === EntityTypes.cbed
      ? EntityTypes.cbed
      : EntityTypes.product;
  state.idForSchipment = izd.cbed.id;
  state.shipmentKey = random(1, 999);
};

const openOperationPath = ass => {
  if (!ass.tech_process || !ass.tech_process.operations)
    return showMessage('', 'Нет Технологической операции!', 'w');
  state.ass_props = ass;
  state.isShowAssembleOperation = true;
};

const returnStatusHandle = (status, precent = 0) => {
  return returnStatus(status, precent);
};

const openDescription = (description: string) => {
  state.modalDescription = true;
  state.description = description;
};

const openHistory = assKit => {
  state.selectedAssemblyToShowHistory = assKit;
  state.actionModalKey = random(1, 999);
};

const showInformIzdel = cbed => {
  if (!cbed || !cbed?.id)
    return showMessage('', 'Ошибка при открытии подробной информации', 'w');

  if (state.selectedAss.type_izd === 'cbed') state.parametrs_cbed = cbed.id;
  else state.parametrs_product = cbed.id;
  state.informModalKey = random(1, 999);
};

const setTr = (ass, span) => {
  state.span = eSelectSpan(state.span, span);
  state.selectedAss = ass;
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  emit('unmountClearSelectedObject');
  await shipmentListRef.value?.clearFilter();
  state.searchString = str.trim();
  state.page = 1;
  state.parentTypeFromProp = null;
  assembleStore.clearAssemble();
  state.isShowDeactivate = false;
  await updateAssemble();
  state.loader = false;
};

const showDesactiveKits = async (): Promise<void> => {
  state.loader = true;
  emit('unmountClearSelectedObject');
  await shipmentListRef.value?.clearFilter();
  state.searchString = '';
  state.page = 1;
  state.parentTypeFromProp = null;
  assembleStore.clearAssemble();
  state.isShowDeactivate = true;
  await updateAssemble();

  state.loader = false;
};

const precentComplect = (ass: any): string => {
  if (!ass?.collected) return 0 + '%';

  const result = (ass.collected / ass.kolvo_shipments) * 100;
  return Math.ceil(result) + '%';
};

const leftToDo = ({ collected, kolvo_shipments, kolvo_create }): number =>
  moreMinusNum(kolvo_shipments - kolvo_create - collected);

const openDeficitForObject = assembly => {
  state.selectedAss = null;
  state.selectedAss = assembly;
  state.keyDefKomplectObject = random(1, 999);
};

const getUserById = userId => {
  for (const user of state.getUsers) {
    if (user.id == userId) return user.login;
  }
  return '-';
};

const clearFetchAssemble = async () => {
  clearSets();
  state.showAddWaybill = false;
  state.selectedAss = null;
  await updateAssemble();
};

const updateAssemble = async () => {
  const isFilterByShipment = state.cbed_ids.length || state.product_id;
  const isFilterByWorkers =
    state.cbed_ids_workers.length || state.product_ids.length;
  state.loader = true;

  await assembleStore.fetchAssemblePlan({
    type: props.type,
    page: state.page,
    searchString: state.searchString,
    byParent: state.parentTypeFromProp,
    byShipments: isFilterByShipment
      ? {
          cbed_ids: state.cbed_ids,
          product_id: state.product_id
        }
      : null,
    shipmentId: state.shipmentId,
    byWorkers: isFilterByWorkers
      ? {
          cbed_ids: state.cbed_ids_workers,
          product_ids: state.product_ids
        }
      : null,
    isShowDeactivate: state.isShowDeactivate
  });

  state.loader = false;
};

const paginationFetch = async () => {
  state.page++;
  const res = await updateAssemble();
  return res;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAssemblesCount,
    itemsLength: state.getAssembles.length,
    state: state,
    scrollElement: '.table-scroll__listener'
  });
};

const cleanSelectedShipments = async (): Promise<void> => {
  state.loader = true;
  await shipmentListRef.value?.clearFilter();
  await clearFetchAssemble();
  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  state.disactiveCount = await assembleStore.fetchСountDisactiveKits(
    props.type
  );
  assembleStore.clearAssemble();
  await updateAssemble();
  state.loader = false;

  scrollRef.value = document.querySelector('.table-scroll__listener');
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPagination);
    }
  });
});

onUnmounted(() => {
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPagination);
    }
  });
});
</script>

<style scoped>
.main {
  overflow-x: scroll;
  overflow-y: hidden;
}

.table-scroll__listener {
  overflow-y: scroll;
  width: 100%;
  max-height: 700px;
  height: 75vh;
}

table {
  width: 100%;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}

.red_back {
  background-color: #ee09428f;
}

.table_block {
  display: flex;
  gap: 4px;
  position: relative;
}

:deep(.table-td) {
  hyphens: auto;
}
</style>
