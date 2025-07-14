<template>
  <div data-testid="Assembly-Container">
    <h3 data-testid="Assembly-Title">Сборка</h3>

    <div class="block" data-testid="Assembly-Block">
      <button
        class="btn"
        @click="openOperation"
        data-testid="Assembly-Button-AssemblyByOperations"
      >
        Сборка по операциям
      </button>
      <strong style="margin-left: 20px" data-testid="Assembly-Label-SortByType"
        >Сортировка по типу:</strong
      >
      <select
        class="btn-small select-small"
        v-model="state.sort_type"
        data-testid="Assembly-Select-SortByType"
      >
        <option :value="AssembleIzdEnum.all">Все</option>
        <option :value="AssembleIzdEnum.cbed">Сборки</option>
        <option :value="AssembleIzdEnum.product">Изделия</option>
      </select>
      <strong
        style="margin-left: 20px"
        data-testid="Assembly-Label-ReadinessForAssembly"
        >Готовность к сборке:</strong
      >
      <select
        class="btn-small select-small"
        v-model="state.sort_readiness"
        data-testid="Assembly-Select-ReadinessForAssembly"
      >
        <option value="any">Любой</option>
        <option value="yes">Да</option>
        <option value="no">Нет</option>
      </select>
      <div class="filter-resp" data-testid="Assembly-Filter-Response">
        <strong
          style="margin-left: 20px"
          data-testid="Assembly-Label-FilterByAssemblers"
          >Фильтрация по сборщикам:</strong
        >
        <img
          src="@/assets/img/link.jpg"
          @click="selectUser()"
          class="link_img"
          alt="Show"
          data-testid="Assembly-Image-FilterByAssemblers"
        />
      </div>
    </div>
    <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="Assembly-TableBlock-Div"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="Assembly-TableBlock-ButtonHide"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="Assembly-TableBlock-ButtonClear"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div class="table_block" data-testid="Assembly-TableBlock">
      <ShipmentList
        v-if="state.isShowShipments"
        ref="shipmentListRef"
        :models-include="[IzdType.product, IzdType.cbed]"
        @unmount_set="toSetOrders"
        @update_data="clearAllAssemble"
        @unmount_set_work="toSetOrdersAss"
        data-testid="Assembly-ShipmentList"
      />
      <div
        class="scroll-table"
        @scroll="callPagination"
        data-testid="Assembly-ScrollTable"
      >
        <table id="tablebody" data-testid="Assembly-Table">
          <thead data-testid="Assembly-Table-Head">
            <tr class="fixed_table" data-testid="Assembly-TableHead-TableRow">
              <th id="th1" data-testid="Assembly-TableHead-Index">
                №
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th1')"
                  @change="thToggleShow('th1')"
                  data-testid="Assembly-TableHeadFixed-Checkbox"
                />
              </th>
              <th id="th2" data-testid="Assembly-TableHead-Image">
                Изображение
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th2')"
                  @change="thToggleShow('th2')"
                  data-testid="Assembly-TableHead-ImageCheckbox"
                />
              </th>
              <th id="th3" data-testid="Assembly-TableHead-Type">
                Тип
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th3')"
                  @change="thToggleShow('th3')"
                  data-testid="Assembly-TableHead-TypeCheckbox"
                />
              </th>
              <th id="th4" data-testid="Assembly-TableHead-Designation">
                Обозначение
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th4')"
                  @change="thToggleShow('th4')"
                  data-testid="Assembly-TableHead-DesignationCheckbox"
                />
              </th>
              <th id="th5" data-testid="Assembly-TableHead-Name">
                Наименование
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th5')"
                  @change="thToggleShow('th5')"
                  data-testid="Assembly-TableHead-NameCheckbox"
                />
              </th>
              <th id="th6" data-testid="Assembly-TableHead-Order">
                Заказано
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th6')"
                  @change="thToggleShow('th6')"
                  data-testid="Assembly-TableHead-OrderCheckbox"
                />
              </th>
              <th id="th16" data-testid="Assembly-TableHead-DateByUrgency">
                Дата по срочности
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th16')"
                  @change="thToggleShow('th16')"
                  data-testid="Assembly-TableHead-DateByUrgencyCheckbox"
                />
              </th>
              <th id="th7" data-testid="Assembly-TableHead-DatePlanShipment">
                Дата план. отгрузки
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th7')"
                  @change="thToggleShow('th7')"
                  data-testid="Assembly-TableHead-DatePlanShipmentCheckbox"
                />
              </th>
              <th id="th8" data-testid="Assembly-TableHead-Order">
                Заказы
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th8')"
                  @change="thToggleShow('th8')"
                  data-testid="Assembly-TableHead-OrderCheckbox"
                />
              </th>
              <th id="th9" data-testid="Assembly-TableHead-OrderOperation">
                Операции
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th9')"
                  @change="thToggleShow('th9')"
                  data-testid="Assembly-TableHead-OrderOperationCheckbox"
                />
              </th>
              <th id="th10" data-testid="Assembly-TableHead-Complete">
                Готовность
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th10')"
                  @change="thToggleShow('th10')"
                  data-testid="Assembly-TableHead-CompleteCheckbox"
                />
              </th>
              <th id="th11" data-testid="Assembly-TableHead-CompleteBuilder">
                Готовность к сборке
                <span
                  style="font-size: 10px; font-weight: normal"
                  data-testid="Assembly-TableHead-CompleteBuilderText"
                >
                  Кол-во на складе | Кол-во на сборке
                </span>
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th11')"
                  @change="thToggleShow('th11')"
                  data-testid="Assembly-TableHead-CompleteBuilderCheckbox"
                />
              </th>
              <th id="th12" data-testid="Assembly-TableHead-Documents">
                Документы
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th12')"
                  @change="thToggleShow('th12')"
                  data-testid="Assembly-TableHead-DocumentsCheckbox"
                />
              </th>
              <th id="th13" data-testid="Assembly-TableHead-TimeForBuilder">
                Время на сборку, ч
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th13')"
                  @change="thToggleShow('th13')"
                  data-testid="Assembly-TableHead-TimeForBuilderCheckbox"
                />
              </th>
              <th id="th14" data-testid="Assembly-TableHead-Description">
                Примечание
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th14')"
                  @change="thToggleShow('th14')"
                  data-testid="Assembly-TableHead-DescriptionCheckbox"
                />
              </th>
            </tr>
            <tr id="search_th" data-testid="AssemblyTableHead-SearchRow">
              <th colspan="5" data-testid="Assembly-TableHead-SearchTh">
                <Search
                  :placeholder="'Поиск по артиклу и наименованию'"
                  @unmount="keySearch"
                  data-testid="Assembly-TableHead-Search"
                />
              </th>
              <th
                colspan="13"
                data-testid="Assembly-TableHead-EmptyColspan"
              ></th>
            </tr>
          </thead>
          <tbody data-testid="Assembly-Table-Body">
            <tr
              v-for="(assemble, inx) of state.getAssembles"
              :key="assemble"
              @click="
                e =>
                  setObject(assemble, (e.target as HTMLElement).parentElement)
              "
              @dblclick="openIzd(assemble)"
              class="td-row"
              :data-testid="`Assembly-TableBody-Tr${assemble.id}`"
            >
              <td
                class="center"
                id="th1"
                data-testid="Assembly-TableBody-Index"
              >
                {{ inx + 1 }}
              </td>
              <td
                class="center"
                id="th2"
                data-testid="Assembly-TableBody-AvaTable"
              >
                <AvaTable
                  :document-path="assemble?.cbed?.ava_path"
                  data-testid="Assembly-TableBodyTrTd2AvaTable"
                />
              </td>
              <td
                class="center"
                id="th3"
                data-testid="Assembly-TableBody-TdType"
              >
                <strong data-testid="Assembly-TableBody-TypeStrong">{{
                  assemble.type_izd == IzdType.product ? 'Изд.' : 'СБ'
                }}</strong>
              </td>
              <td
                npo-copy
                npo-copy-content
                id="th4"
                data-testid="Assembly-TableBody-TdDesignation"
              >
                <span data-testid="Assembly-TableBody-Designation">{{
                  assemble?.cbed?.designation || 'Нет Обозначения'
                }}</span>
              </td>
              <td
                npo-copy
                npo-copy-content
                id="th5"
                data-testid="Assembly-TableBody-TdName"
              >
                <span data-testid="Assembly-TableBody-Name">{{
                  assemble?.cbed?.name || 'Нет наименования'
                }}</span>
                <AlertTriangle
                  v-if="assemble?.cbed?.attention"
                  :text="assemble?.cbed?.description"
                />
                <DiscontinuedIcon v-if="assemble?.cbed?.discontinued" />
              </td>
              <td
                class="center tooltip"
                id="th6"
                data-testid="Assembly-TableBody-TdKolvo"
              >
                {{ assemble.cbed.production_ordered }}
              </td>
              <td
                id="th16"
                class="center"
                data-testid="Assembly-TableBody-TdUrgencyDate"
              >
                <span data-testid="Assembly-TableBodyTrTd16Span">{{
                  returnUrgencyDate(assemble)
                }}</span>
              </td>
              <td
                class="center"
                id="th7"
                data-testid="Assembly-TableBody-TdFirstDate"
              >
                <span data-testid="Assembly-TableBodyTrTd7Span">{{
                  returnFirstDate(assemble)
                }}</span>
              </td>
              <td
                class="center"
                id="th8"
                data-testid="Assembly-TableBody-TdDateModal"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="
                    returnShipmentsDateModal(assemble?.cbed, assemble.type_izd)
                  "
                  class="link_img"
                  atl="Показать"
                  data-testid="Assembly-TableBodyTrTd8Image"
                />
              </td>
              <td
                class="center"
                id="th9"
                data-testid="Assembly-TableBody-TdOperation"
              >
                <p data-testid="Assembly-TableBodyTrTd9Paragraph">
                  {{ showOperationLength(assemble) }}
                </p>
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPath(assemble)"
                  class="link_img"
                  atl="Показать"
                  data-testid="Assembly-TableBodyTrTd9Image"
                />
              </td>
              <td
                id="th10"
                v-if="assemble.precentCreated >= 100"
                :class="'success_operation tooltip center'"
                data-testid="Assembly-TableBody-PrecentCreatedTd"
              >
                <span data-testid="Assembly-TableBody-PrecentCreated"
                  >{{ assemble.precentCreated }}%</span
                >
              </td>
              <td
                v-else
                id="th13"
                :class="'work_operation tooltip center'"
                data-testid="Assembly-TableBody-PrecentCreatedTdAnother"
              >
                <span>{{ assemble.precentCreated }}%</span>
              </td>
              <!-- Готовность -->
              <td class="center" id="th11">
                {{ assemble?.collected > 0 ? 'Да' : 'Нет' }} <br />
                <span style="font-size: 12px; font-weight: normal"
                  >{{ assemble.collected }} |
                  {{ transmittedMinusAccepted(assemble) }}</span
                >
              </td>
              <!-- Готовность к сборке -->
              <td
                class="center"
                id="th12"
                data-testid="Assembly-TableBody-PrecentCreatedTdAnother"
              >
                <img
                  src="@/assets/img/link.jpg"
                  v-if="assemble.cbed"
                  @click="openDocuments(assemble.cbed.id, assemble.type_izd)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <td
                class="hover center"
                id="th13"
                data-testid="Assembly-TableBody-TimeComplite"
              >
                {{ assemble?.timeComplite || 0 }}
              </td>
              <!-- Время на изготовление -->
              <td
                class="center"
                id="th14"
                data-testid="Assembly-TableBody-Description"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDescription(assemble.description)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="btn-control" data-testid="Assembly-ButtonControl">
      <div
        v-if="state.hasAcess"
        data-testid="Assembly-ButtonControl-WithAccess"
      >
        <button
          class="btn-small btn-del"
          v-if="!state.isArchive"
          @click="removeObject"
          data-testid="Assembly-ButtonControl-MoveToArchive"
        >
          Переместить в архив
        </button>

        <button
          class="btn-small btn-add"
          v-if="state.isArchive"
          @click="combackArchive"
          data-testid="Assembly-ButtonControl-MoveFromArchive"
        >
          Вернуть из Архива
        </button>
        <button
          class="btn-small btn-del"
          v-if="state.isArchive"
          @click="removeObject"
          data-testid="Assembly-ButtonControl-RemoveImportant"
        >
          Удалить безвозвратно
        </button>
      </div>
      <button
        class="btn-small"
        @click="exportToExcel"
        data-testid="Assembly-Button-ExportToExcel"
      >
        Экспорт в EXCEL
      </button>
      <button
        class="btn-small"
        v-if="!state.starting_print"
        @click="state.starting_print = true"
        data-testid="Assembly-Button-PrintColumns"
      >
        Выбрать столбцы для печати
      </button>
      <button
        class="btn-small"
        v-else
        @click="printPage"
        data-testid="Assembly-Button-Print"
      >
        Печать
      </button>
    </div>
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
      :key="state.key_operation_m"
      v-if="state.key_operation_m"
      :is_type="'ass'"
      :data-testid="`Assembly-Modal-WorkingsOperations${state.key_operation_m}`"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :data-testid="`Assembly-Modal-ShipmentsToIzed${state.idForSchipment}`"
    />

    <ModalCbed
      :id="state.open_cbed"
      v-if="state.open_cbed"
      @unmount="state.open_cbed = null"
      :data-testid="`Assembly-Modal-Cbed${state.open_cbed}`"
    />
    <ModalProduct
      :id="state.parametrs_product"
      @unmount="state.parametrs_product = null"
      v-if="state.parametrs_product"
      :data-testid="`Assembly-Modal-Product${state.parametrs_product}`"
    />
    <ModalUsersList
      v-if="state.showModalUserList"
      @close="state.showModalUserList = false"
      :open-modal="state.showModalUserList"
      :get-one="true"
      :users-list="[state.responsibleUserId]"
      @unmount="unmountUser"
      :data-testid="`Assembly-Modal-UsersList${state.keyModalUser}`"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import * as XLSX from 'xlsx';
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  AssembleIzdEnum,
  dateToFormat,
  moreMinusNum,
  SortReadinesEnum,
  statusWorkings
} from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed';
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch
} from 'vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import { usePrintTable } from '@/extensions/use-print-table';
import ModalWorkingsOperations from '@/components/Sclad/ModalWorkingsOperations';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import { useAssembleStore } from '@/stores/assemble';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import ModalUsersList from '@/components/Users/ModalListUser';
import { AssemblyTypeIzdEnum } from '@/components/Sclad/interfaces/interfaces';
import { IzdType } from '@sep-erp-server/zod-shared';
import {
  compareShipmentWorkingDate,
  EntityTypes,
  eSelectSpan
} from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import AvaTable from '@/UI/AvaTable';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const productStore = useProductStore();
const cbedStore = useCbedStore();

const authStore = useAuthStore();
const assembleStore = useAssembleStore();

const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
  'th8',
  'th9',
  'th12',
  'th14'
]);

const state = reactive({
  description: '',
  itemFiles: [],
  showModalFiles: false,
  showDescriptionModal: false,

  isShowAsembleOperationModal: false,
  key_operation_m: 0,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,

  assemble_props: null,
  showModalUserList: false,

  loader: false,

  statusWorkings: statusWorkings,

  span: null,
  selectAssembly: null,

  open_cbed: null,
  cbedModalKey: null,

  parametrs_product: null,
  productModalKey: null,

  currentPage: 0,
  isScrolling: false,
  isArchive: false,
  cbedIds: [],
  productIds: [],
  selectShipmentId: null,
  searchString: '',

  sort_type: AssembleIzdEnum.all,
  sortTypeValue: AssembleIzdEnum.all,
  sort_readiness: 'any',
  sortReadinessValue: SortReadinesEnum.any,
  starting_print: false,
  keyModalUser: 0,
  responsibleUserId: null,

  getAssembles: computed(() => assembleStore.getAssembles),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('assembly', 'changeEverything')
  ),
  isShowShipments: false
});
const shipmentListRef = ref(null);

watch(
  () => state.sort_type,
  async (newVal, oldVal) => {
    if (newVal !== oldVal) {
      state.loader = true;
      assembleStore.clearAssemble();
      clearPaginationData();
      state.sortTypeValue = newVal;
      await updateData();
      state.loader = false;
    }
  }
);

watch(
  () => state.sort_readiness,
  async (newVal: SortReadinesEnum, oldVal) => {
    if (newVal !== oldVal) {
      state.loader = true;
      clearPaginationData();
      assembleStore.clearAssemble();
      state.sortReadinessValue = newVal;
      await updateData();
      state.loader = false;
    }
  }
);

const unmountUser = async (user: any): Promise<void> => {
  if (!user?.id) return;
  state.loader = true;
  assembleStore.clearAssemble();
  clearPaginationData();
  state.responsibleUserId = user.id;
  await updateData();
  state.keyModalUser = null;
  state.loader = false;
};

const unmountCloseModal = (): void => {
  state.isShowAsembleOperationModal = false;
};

const selectUser = () => {
  state.keyModalUser = random(1, 999);
  state.showModalUserList = true;
};

const unmountOperationPath = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const combackArchive = async () => {
  if (!state.selectAssembly)
    return showMessage('', 'Выберите объект для изменения', 'w');
  const res = await assembleStore.fetchCombackAssemble(state.selectAssembly.id);
  if (res) return showMessage('', 'Сборка возвращена из архива', 's');
  else return showMessage('', 'Сборку не удалось вернуть из архива', 's');
};

const keySearch = async str => {
  state.loader = true;
  state.responsibleUserId = null;
  assembleStore.clearAssemble();
  if (state.cbedIds.length || state.productIds.length) {
    shipmentListRef.value?.clearFilter();
  }

  state.cbedIds = [];
  state.productIds = [];
  state.selectShipmentId = null;
  clearPaginationData();
  state.searchString = str || '';
  await updateData();
  state.loader = false;
};

const showOperationLength = entity => {
  return entity?.tech_process?.operations?.length || 0;
};

const setObject = (entity, e) => {
  state.span = eSelectSpan(state.span, e);
  state.selectAssembly = entity;
};

const removeObject = async () => {
  if (!state.selectAssembly)
    return showMessage('', 'Выберите объект для удаления', 'w');
  await assembleStore.fetchAssemblyDelete(state.selectAssembly.id);

  return showMessage('', 'Статус Сборки изменен', 's');
};

const printPage = () => {
  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Сборка',
    ignoreElements: [...hide_ths_print.value, 'checbox_th', 'search_th'],
    font_size: '10pt'
  });

  state.starting_print = false;
};

const openIzd = ass => {
  const id = ass.cbed.id;
  if (!id) return false;
  if (ass.type_izd === AssemblyTypeIzdEnum.cbed) {
    state.open_cbed = id;
    state.cbedModalKey = random(1, 999);
  } else {
    state.parametrs_product = id;
    state.productModalKey = random(1, 999);
  }
};

const openDescription = (description: string): void => {
  state.description = description;
  state.showDescriptionModal = true;
};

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

const openOperationPath = assemble => {
  if (!assemble?.tech_process?.operations)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.assemble_props = assemble;
  state.isShowAsembleOperationModal = true;
};

const openOperation = () => {
  state.key_operation_m = random(1, 999);
};

const returnFirstDate = ass => {
  return compareShipmentWorkingDate(ass);
};

const returnShipmentsDateModal = (izd, type) => {
  state.typeForShipment =
    type === AssembleIzdEnum.cbed ? EntityTypes.cbed : EntityTypes.product;
  state.idForSchipment = izd.id;
  state.shipmentKey = random(1, 999);
};

const exportToExcel = async () => {
  let dt: any = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  const tablebody = document.getElementById('tablebody');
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
};

const transmittedMinusAccepted = ({ submitted, kolvo_create }) => {
  return moreMinusNum(submitted - kolvo_create);
};

const returnUrgencyDate = (assembly): string =>
  dateToFormat(assembly?.shipment?.date_by_urgency);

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

const updateData = async () => {
  state.loader = true;
  await assembleStore.fetchAssemblePagination({
    page: state.currentPage,
    isBan: state.isArchive,
    productIds: state.productIds,
    cbedIds: state.cbedIds,
    shipmentId: state.selectShipmentId,
    searchString: state.searchString,
    type_izd: state.sortTypeValue,
    parentData: null,
    sortReadines: state.sortReadinessValue,
    responsibleUserId: state.responsibleUserId
  });
  state.loader = false;
};

const clearPaginationData = () => {
  state.currentPage = 0;
  state.isArchive = false;
  state.searchString = '';
};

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

const paginationFetch = async () => {
  if (state.getAssembles.length) {
    state.loader = true;
    state.currentPage += 1;
    await updateData();
    state.loader = false;
  }
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAssemblesCount,
    itemsLength: state.getAssembles.length,
    state: state,
    scrollElement: '.scroll-table'
  });
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllAssemble();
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
.table_block {
  gap: 5px;
}
.table_block > div:first-child {
  margin-top: 10px;
}
#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}

.table-scroll {
  max-height: 800px;
}
.block {
  padding: 5px;
}

.block .btn {
  margin: 0px;
}

td {
  width: 100px;
  word-break: break-all;
}

.panel2 {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-control {
  margin-top: 10px;
}

.table-scroll {
  max-height: 800px;
  overflow-y: auto;
}

.scroll-table {
  user-select: none;
  width: 100%;
  height: 67vh !important;
  overflow-y: scroll;
}
</style>
