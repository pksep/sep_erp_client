<template>
  <YTable @unmount-scroll="callPagination" :data-testid="props.dataTestid">
    <template #head>
      <YHeadTableRow :data-testid="`${props.dataTestid}-TableRow`">
        <YTableTh
          :data-testid="`${props.dataTestid}-TableHeader-Checkbox`"
          class="table-operation__th-checkbox"
        >
          <YCheckbox
            size="small"
            :data-testid="`${props.dataTestid}-TableHeader-CheckboxSelectAll`"
          />
          <!--
          @change="checkAll"
          :modelValue="
            state.checkDeficits.size === state.allCbed.length &&
            state.checkDeficits.size !== 0
          "
          -->
        </YTableTh>
        <template v-for="item of operationTable.header" :key="item.label">
          <YTableTh
            :class="`table-operation__th-${item.label}`"
            :data-testid="`${props.dataTestid}-TableHeader-${toPascalCase(item.label)}`"
          >
            <template v-if="item.label === null"></template>
            <template v-else>
              {{ $tt(`tableOperation.${item.label}`) }}
            </template>
          </YTableTh>
        </template>
      </YHeadTableRow>
      <YHeadTableRow :data-testid="`${props.dataTestid}-TableRow2`">
        <template v-for="item of operationTable.subHeader" :key="item.label">
          <YTableTh
            :data-testid="`${props.dataTestid}-TableHeader2-${toPascalCase(item.label)}`"
          >
            <template v-if="item.label === null"></template>
            <YTooltip
              v-else-if="item.tooltip?.label"
              :position="item.tooltip?.position"
              :hint="$tt(`tableOperation.${item.tooltip.label}`)"
              :data-testid="`${props.dataTestid}-TableHeader2-${toPascalCase(item.label)}Tooltip`"
            >
              {{ $tt(`tableOperation.${item.label}`) }}
            </YTooltip>
            <template v-else>
              {{ $tt(`tableOperation.${item.label}`) }}
            </template>
          </YTableTh>
        </template>
      </YHeadTableRow>
    </template>
    <template #search> </template>
    <template #body> </template>
  </YTable>

  <!--
            <th id="th2" data-testid="TableOperation-Header-Image">
              Изображение
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th2')"
                @change="thToggleShow('th2')"
                data-testid="TableOperation-Header-Image-Checkbox"
              />
            </th>
            <th id="th3" data-testid="TableOperation-Header-Article">
              Артикул
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th3')"
                @change="thToggleShow('th3')"
                data-testid="TableOperation-Header-Article-Checkbox"
              />
            </th>
            <th id="th4" data-testid="TableOperation-Header-Name">
              Наименование
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th4')"
                @change="thToggleShow('th4')"
                data-testid="TableOperation-Header-NameCheckbox"
              />
            </th>
            <th
              id="th5"
              class="tooltip"
              data-testid="TableOperation-Header-Quantity"
            >
              Кол-во, шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th5')"
                @change="thToggleShow('th5')"
                data-testid="TableOperation-Header-QuantityCheckbox"
              />
              <p
                class="tooltiptext"
                data-testid="TableOperation-Header-QuantityTooltip"
              >
                Нужно собрать | Собрано | Осталось | Передано | Осталось
              </p>
            </th>
            <th id="th21" data-testid="TableOperation-Header-UrgencyDate">
              Дата по срочности
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th21')"
                @change="thToggleShow('th21')"
                data-testid="TableOperation-Header-UrgencyDate-Checkbox"
              />
            </th>
            <th id="th6" data-testid="TableOperation-Header-PlanDate">
              Дата план. отгрузки
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th6')"
                @change="thToggleShow('th6')"
                data-testid="TableOperation-Header-PlanDate-Checkbox"
              />
            </th>
            <th id="th7" data-testid="TableOperation-Header-Order">
              Заказ
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th7')"
                @change="thToggleShow('th7')"
                data-testid="TableOperation-Header-Order-Checkbox"
              />
            </th>
            <th id="th8" data-testid="TableOperation-Header-Operations">
              Операции
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th8')"
                @change="thToggleShow('th8')"
                data-testid="TableOperation-Header-Operations-Checkbox"
              />
            </th>
            <th id="th9" data-testid="TableOperation-Header-Status">
              Статус
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th9')"
                @change="thToggleShow('th9')"
                data-testid="TableOperation-Header-Status-Checkbox"
              />
            </th>
            <th id="th10" data-testid="TableOperation-Header-Done">
              Сделано, шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th10')"
                @change="thToggleShow('th10')"
                data-testid="TableOperation-Header-Done-Checkbox"
              />
            </th>
            <th id="th11" data-testid="TableOperation-Header-Left">
              Осталось, шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th11')"
                @change="thToggleShow('th11')"
                data-testid="TableOperation-Header-Left-Checkbox"
              />
            </th>

            <th
              id="th12"
              class="th_showZagParam"
              v-if="!state.showNormTime"
              @click="changeShowNormTyime"
              data-testid="TableOperation-Header-NormTime-Show"
            >
              <p class="showZagParam tooltip">
                <span
                  class="tooltiptext"
                  data-testid="TableOperation-Header-NormTime-Show-Tooltip"
                >
                  Показать Норма времени
                </span>
              </p>

              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th12')"
                @change="thToggleShow('th12')"
                data-testid="TableOperation-Header-NormTime-Show-Checkbox"
              />
            </th>

            <th
              id="th13"
              v-if="state.showNormTime"
              @click="changeShowNormTyime"
              data-testid="TableOperation-Header-NormTime-Preparation"
            >
              Норма времени (подготовительное), шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th13')"
                @change="thToggleShow('th13')"
                data-testid="TableOperation-Header-NormTime-Preparation-Checkbox"
              />
            </th>
            <th
              id="th14"
              v-if="state.showNormTime"
              @click="changeShowNormTyime"
              data-testid="TableOperation-Header-NormTime-Assistance"
            >
              Норма времени (вспомогательное), шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th14')"
                @change="thToggleShow('th14')"
                data-testid="TableOperation-Header-NormTime-Assistance-Checkbox"
              />
            </th>
            <th
              id="th15"
              v-if="state.showNormTime"
              @click="changeShowNormTyime"
              data-testid="TableOperation-Header-NormTime-Main"
            >
              Норма времени (основное), шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th15')"
                @change="thToggleShow('th15')"
                data-testid="TableOperation-Header-NormTime-Main-Checkbox"
              />
            </th>
            <th id="th16" data-testid="TableOperation-Header-ExecutionDate">
              Дата исполнения
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th16')"
                @change="thToggleShow('th16')"
                data-testid="TableOperation-Header-ExecutionDate-Checkbox"
              />
            </th>
            <th id="th17" data-testid="TableOperation-Header-DoneCount">
              Кол-во сделано
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th17')"
                @change="thToggleShow('th17')"
                data-testid="TableOperation-Header-DoneCount-Checkbox"
              />
            </th>
            <th id="th18" data-testid="TableOperation-Header-Executor">
              Исполнитель
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th18')"
                @change="thToggleShow('th18')"
                data-testid="TableOperation-Header-Executor-Checkbox"
              />
            </th>
            <th id="th19" data-testid="TableOperation-Header-Note">
              Примечание
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th19')"
                @change="thToggleShow('th19')"
                data-testid="TableOperation-Header-Note-Checkbox"
              />
            </th>
            <th id="th20" data-testid="TableOperation-Header-Mark">
              Отметка
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th20')"
                @change="thToggleShow('th20')"
                data-testid="TableOperation-Header-Mark-Checkbox"
              />
            </th>
          </tr>
          <tr id="search_th" data-testid="TableOperation-SearchRow">
            <th colspan="7" data-testid="TableOperation-Thead-Search">
              <Search
                :placeholder="'Поиск по артиклу и наименованию'"
                @unmount="keySearch"
                data-testid="TableOperation-SearchInput"
              />
            </th>
            <th colspan="20" data-testid="TableOperation-Th-Empty"></th>
          </tr>
        </tbody>
        <tbody
          v-for="(ass, inx) of state.getAssembles"
          :key="ass"
          data-testid="TableOperation-Tbody-Assembly"
        >
          <tr
            :class="
              ass.entity?.ban || ass?.ban === true ? 'delete_operation' : ''
            "
            data-testid="TableOperation-Tr-ObjectAss"
            @click="setObject(ass)"
          >
            <td
              :rowspan="tdRowspan(ass)"
              id="th1"
              class="center"
              data-testid="TableOperation-ObjectAssembly-Index"
            >
              {{ inx + 1 }}
            </td>
            <td
              :rowspan="tdRowspan(ass)"
              id="th2"
              class="center"
              data-testid="TableOperation-ObjectAssembly-Images"
            >
              <img
                v-if="ass?.entity?.ava_path"
                width="100"
                height="100"
                :src="state.pathCDN + ass?.entity?.ava_path"
                alt=""
              />
              <img
                v-else
                width="100"
                height="100"
                src="@/assets/img/not_fount_img.jpg"
                alt=""
              />
            </td>
            <td
              :rowspan="tdRowspan(ass)"
              id="th3"
              class="center"
              data-testid="TableOperation-ObjectAssembly-Designation"
            >
              {{ ass.entity?.designation }}
            </td>
            <td
              id="th4"
              class="td-row"
              npo-copy
              :rowspan="tdRowspan(ass)"
              @click="openObject(ass.entity, ass.type_izd)"
              data-testid="TableOperation-ObjectAssembly-Name"
            >
              {{ ass.entity?.name }}
              <AlertTriangle
                v-if="ass.entity?.attention"
                :text="ass.entity?.description"
              />
              <DiscontinuedIcon v-if="ass.entity?.discontinued" />
            </td>
            <td
              :rowspan="tdRowspan(ass)"
              id="th5"
              class="center"
              data-testid="TableOperation-ObjectAssembly-KolvoCreate"
            >
              {{ ass?.entity?.production_ordered }}
            </td>
            <!-- Кол-во, шт -->
  <!--
            <td
              :rowspan="tdRowspan(ass)"
              id="th6"
              class="center"
              data-testid="TableOperation-ObjectAssembly-DateByUrgency"
            >
              {{ returnDateByUrgency(ass) }}
            </td>
            <td
              :rowspan="tdRowspan(ass)"
              id="th6"
              class="center"
              data-testid="TableOperation-ObjectAssembly-Shipments"
            >
              {{ returnDateShipments(ass) }}
            </td>
            <!-- Дата план. отгрузки -->
  <!--
            <td
              :rowspan="tdRowspan(ass)"
              id="th7"
              class="center"
              data-testid="TableOperation-ObjectAssembly-PlanShipment"
            >
              <img
                src="@/assets/img/link.jpg"
                v-if="ass.entity"
                @click="returnShipmentsDateModal(ass)"
                class="link_img"
                atl="Показать"
              />
            </td>

            <!-- Заказ -->
  <!--
            <td
              :rowspan="tdRowspan(ass)"
              id="th8"
              class="center"
              data-testid="TableOperation-ObjectAssembly-Order"
            >
              <p data-testid="TableOperation-OperationLength-Images">
                {{ showOperationLength(ass) }}
              </p>
              <img
                src="@/assets/img/link.jpg"
                @click="openOperationPath(ass)"
                class="link_img"
                alt="Показать"
                data-testid="TableOperation-OperationLength-LinkImage"
              />
            </td>
            <!-- Операции -->
  <!--
            <td
              :rowspan="tdRowspan(ass)"
              id="th9"
              v-if="
                ass.kolvo_shipments -
                  ass.kolvo_create -
                  ass.current.createCount <=
                0
              "
              class="success_operation center"
              data-testid="TableOperation-OperationStatus-SuccessOperation"
            >
              {{ returnStatus(ass) }}
            </td>
            <td
              :rowspan="tdRowspan(ass)"
              id="th9"
              v-else-if="ass.current.createCount > 0"
              class="process_operation center"
              data-testid="TableOperation-OperationStatus-ProcessOperation"
            >
              {{ returnStatus(ass) }}
            </td>
            <td
              :rowspan="tdRowspan(ass)"
              id="th9"
              v-else
              class="work_operation center"
              data-testid="TableOperation-OperationStatus-WorkOperation"
            >
              {{ returnStatus(ass) }}
            </td>
            <!-- Статус -->
  <!--
            <td
              :rowspan="tdRowspan(ass)"
              id="th10"
              class="center"
              data-testid="TableOperation-OperationStatus-CurrentCreateCount"
            >
              {{ ass.current.createCount }}
            </td>
            -->
  <!-- Сделано шт. -->
  <!--
            <td
              :rowspan="tdRowspan(ass)"
              id="th11"
              class="center"
              data-testid="TableOperation-OperationStatus-DoneCount"
            >
              {{ leftToDoByMarks(ass.current, ass) }}
            </td>
            -->
  <!-- Осталось шт. -->
  <!--
            <td
              :rowspan="tdRowspan(ass)"
              id="th12"
              v-if="!state.showNormTime"
              data-testid="TableOperation-OperationStatus-RemainTimeHidden"
            ></td>
            <td
              :rowspan="tdRowspan(ass)"
              id="th13"
              class="center"
              v-if="state.showNormTime"
              data-testid="TableOperation-OperationStatus-PreTime"
            >
              {{ ass.current?.preTime || 0 }}
            </td>
            <td
              :rowspan="tdRowspan(ass)"
              id="th14"
              class="center"
              v-if="state.showNormTime"
              data-testid="TableOperation-OperationStatus-HelperTime"
            >
              {{ ass.current?.helperTime || 0 }}
            </td>
            <td
              :rowspan="tdRowspan(ass)"
              id="th15"
              class="center"
              v-if="state.showNormTime"
              data-testid="TableOperation-OperationStatus-MainTime"
            >
              {{ ass.current?.mainTime || 0 }}
            </td>
            <td
              v-if="!ass?.current?.marks?.length"
              :colspan="5"
              id="th16"
              class="center hover"
              @click="addMark(ass)"
              data-testid="TableOperation-OperationStatus-AddMark"
            >
              <unicon name="pen" fill="black" width="20" />
            </td>
          </tr>
          <tr
            v-for="mark of ass?.current?.marks"
            :key="mark.id"
            :class="{ delete_operation: mark.brak }"
          >
            <td
              class="center"
              id="th17"
              data-testid="TableOperation-MarkExecutionDate-DateBuild"
            >
              {{ dateToFormat(mark.date_build) }}
            </td>
            -->
  <!-- Дата исполнения -->
  <!--
            <td
              class="center"
              id="th18"
              data-testid="TableOperation-MarkExecutionDate-Kol"
            >
              {{ mark.kol }}
            </td>
            -->
  <!-- Дата исполнения -->
  <!--
            <td
              class="center"
              id="th19"
              data-testid="TableOperation-MarkExecutionDate-UserName"
            >
              {{ getUserById(mark.user_id) }}
            </td>
            -->
  <!-- Дата исполнения -->
  <!--
            <td
              class="center"
              id="th20"
              data-testid="TableOperation-MarkExecutionDate-LinkImage"
            >
              <img
                src="@/assets/img/link.jpg"
                @click="openDescription(ass.description)"
                class="link_img"
                alt="Показать"
              />
            </td>
            -->
  <!-- Дата исполнения -->
  <!--
            <td
              id="th16"
              class="center hover"
              @click="updateMark(ass, mark)"
              data-testid="TableOperation-MarkExecutionDate-UpdateMark"
            >
              <unicon name="pen" fill="black" width="20" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    -->

  <Teleport to="body">
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      @unmount="state.itemFiles = []"
      :data-testid="`TableOperation-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalDescription
      :open="state.showDescription"
      @unmount-close="state.showDescription = false"
      :parametrs="state.description"
      :data-testid="`TableOperation-ModalDescription-${state.description}`"
    />

    <ModalMark
      v-if="state.selectMarkId"
      :key="state.markUpdateKey"
      :update="true"
      :max-by-complect="state.maxByComplect"
      :mark-id="state.selectMarkId"
      @unmount="unmountMarksUpdate"
      :data-testid="`TableOperation-ModalMark-Update${state.selectMarkId}`"
    />

    <ModalMark
      v-if="state.assembleId"
      :operation-id="state.operationId"
      :key="state.markKey"
      :t-operation-id="state.assembleTOId"
      :id="state.assembleId"
      :max-by-complect="state.maxByComplect"
      :type-izd="ProductionOperationType.assembly"
      @unmount="unmountMarks"
      :data-testid="`TableOperation-ModalMark-Create${state.assembleId}`"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :data-testid="`TableOperation-ModalShipmentsToIzed${state.idForSchipment}`"
    />
    <ModalProduct
      :id="state.parametrsObj"
      v-if="state.showProduct"
      @unmount="state.showProduct = false"
      :data-testid="`TableOperation-ModalProduct${state.parametrsObj}`"
    />
    <ModalCbed
      :id="state.parametrsObj"
      @unmount="state.showCbed = false"
      v-if="state.showCbed"
      :data-testid="`TableOperation-ModalCbed${state.parametrsObj}`"
    />
    <ModalOperationPath
      :open="state.isShowAssembleOperation"
      :assemble-id="state.assembleProps?.id"
      :data-testid="`TableOperation-ModalOperationPath${state.assembleProps?.id}`"
      @unmount-save="unmount_operation_path"
      @unmount-close="unmountCloseModal"
    />

    <Loader v-if="state.loader" data-testid="TableOperation-Loader" />
  </Teleport>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalMark from '@/components/Sclad/ModalMark';
import { handleScroll } from '@/utils/pagination';
import {
  dateToFormat,
  EntityTypes,
  ModelMarks,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { showMessage, toPascalCase } from '@/utils/';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import { usePrintTable } from '@/extensions/use-print-table';
import { onBeforeMount, reactive, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAssembleStore } from '@/stores/assemble';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { useOperationTable } from './extenstions/use-operation-table';
import { ITableOperationProps } from '@/components/Assembly/interfaces/interfaces';

import {
  AssembleStatus,
  moreMinusNum,
  compareShipmentWorkingDate,
  leftToDoByMarks
} from '@sep-erp-server/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const usersStore = useUsersStore();
const router = useRouter();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();

const { operationTable } = useOperationTable();

const emit = defineEmits(['unmount_clear_filters']);
const props = withDefaults(defineProps<ITableOperationProps>(), {
  parentData: () => ({
    parentType: null,
    isAssembly: false,
    parentId: null
  }),
  dataTestid: 'TableOperation-BodyContainer',
  selectStatusOperation: () => AssembleStatus.all
});

const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
  'th8',
  'th9',
  'th12',
  'th14'
]);

const state = reactive({
  selectMarkId: null,
  markUpdateKey: null,
  loader: true,
  maxByComplect: null,
  operationId: null,
  assembleId: null,
  assembleTOId: null,
  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),
  description: '',
  showProduct: false,
  showCbed: false,
  showDescription: false,

  markKey: random(1, 999),
  shipmentKey: null,

  showNormTime: false,

  idForSchipment: null,
  typeForShipment: null,
  selectStatusOperationFromProps: AssembleStatus.all,
  isScrolling: false,
  currentPage: 0,
  parentDataFromProps: {
    parentType: null,
    parentId: null
  },
  cbedIds: [],
  shipmentId: null,
  productIds: [],
  searchString: '',

  assemblyWorkings: [],
  assemblySet: null,

  modalCbedKey: null,
  modalProductKey: null,
  parametrsObj: null,

  assembleProps: null,
  isShowAssembleOperation: false,

  css: {
    tbody_header: 'fixed_table_85'
  },
  getAssembles: computed(() => assembleStore.getAssembles),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseBuyer', 'changeEverything')
  ),
  pathCDN: computed(() => PATH_TO_FILE_CDN)
});

watch(
  () => props.parentData,
  async newVal => {
    state.loader = true;
    state.cbedIds = [];
    state.shipmentId = null;
    state.productIds = [];
    assembleStore.clearAssemble();
    clearPaginationData();
    state.parentDataFromProps = newVal;
    await initialAssembleTypeOperation();
    state.loader = false;
  }
);

watch(
  () => props.selectStatusOperation,
  async newVal => {
    assembleStore.clearAssemble();
    state.selectStatusOperationFromProps = newVal;
    state.currentPage = 0;
    state.searchString = '';
    await initialAssembleTypeOperation();
  }
);

const tdRowspan = (ass): number =>
  ass?.current?.marks?.length ? ass?.current?.marks?.length + 2 : 1;

const unmount_operation_path = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const unmountMarksUpdate = (res): void => {
  if (res?.id) {
    assembleStore.updateOneAssembleMark(res);
  }
};

const unmountCloseModal = (): void => {
  state.isShowAssembleOperation = false;
};

const unmountMarks = (res): void | boolean => {
  if (res === 'closed') return false;
  if (res) {
    assembleStore.addMarksForAssembly(res);
  }
};

const setObject = ass => {
  state.assemblySet = ass;
};

const keySearch = async str => {
  state.loader = true;
  emit('unmount_clear_filters');
  assembleStore.clearAssemble();
  clearPaginationData();
  state.searchString = str;
  await initialAssembleTypeOperation();
  state.loader = false;
};

const changeShowNormTyime = () => {
  if (!props.starting_print) state.showNormTime = !state.showNormTime;
};

const returnDateShipments = ass => {
  return compareShipmentWorkingDate(ass);
};

const returnDateByUrgency = (assemble): string =>
  dateToFormat(assemble?.shipment?.date_by_urgency);

const openObject = (cbed, type) => {
  if (!cbed || !cbed.id) return showMessage('', 'Нет детали!', 'w');

  state.parametrsObj = cbed.id;
  if (type === 'cbed') {
    state.showCbed = true;
  } else {
    state.showProduct = true;
  }
};

const openDescription = (description: string) => {
  state.showDescription = true;
  state.description = description;
};

const returnStatus = ass => {
  const countShipments = ass.kolvo_shipments - ass.kolvo_create;
  const countCreate = ass.current.createCount;

  if (countShipments - countCreate <= 0) return 'Готово';
  else if (countCreate) return 'Выполняется';
  else return 'В работе';
};

const returnShipmentsDateModal = ass => {
  if (!ass?.entity?.id) return showMessage('', 'Ошибка', 'e');

  state.shipmentKey = random(1, 999);

  state.typeForShipment =
    ass.type_izd === 'cbed' ? EntityTypes.cbed : EntityTypes.product;
  state.idForSchipment = ass.entity.id;
};

const addMark = (ass): void => {
  if (props.isAssembly && ass.current.idx === 1)
    return showMessage(
      '',
      'Вы не можете обновить вручную данную операцию',
      'w'
    );

  const createdCount = ass.current.marks.reduce((prev, current) => {
    prev += moreMinusNum(current.kol - current.quantity_shipped);
  }, 0);

  if (createdCount >= ass.maxCreateByComplect)
    return showMessage('', 'Вы не можете добавить отметки о выполнении', 'w');

  state.operationId = ass.current.id;
  state.maxByComplect = ass.maxCreateByComplect;
  state.assembleId = ass.id;
  state.markKey = random(1, 999);
};

const updateMark = (ass, mark: ModelMarks): void => {
  if (props.isAssembly && ass.current.idx === 1)
    return showMessage(
      '',
      'Вы не можете обновить вручную данную операцию',
      'w'
    );

  state.operationId = ass.current.id;
  state.maxByComplect = ass.maxCreateByComplect;
  state.selectMarkId = mark.id;
  state.markUpdateKey = random(1, 999);
};

const showOperationLength = entity => {
  return entity?.tech_process?.operations?.length || 0;
};

const openOperationPath = assemble => {
  if (!assemble?.tech_process?.operations)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.assembleProps = assemble;
  state.isShowAssembleOperation = true;
};

const getUserById = user_Id => {
  for (const user of state.getUsers) {
    if (user.id == user_Id) return user.login;
  }
  return '-';
};

const clearAllAssembly = async (data?: {
  cbedIds?: number[];
  productIds?: number[];
  shipmentId?: number;
}) => {
  assembleStore.clearAssemble();
  state.loader = true;
  state.parentDataFromProps = {
    parentType: null,
    parentId: null
  };
  state.shipmentId = data?.shipmentId ? data.shipmentId : null;
  state.productIds = data?.productIds?.length ? data.productIds : [];
  state.cbedIds = data?.cbedIds?.length ? data.cbedIds : [];
  clearPaginationData();
  await initialAssembleTypeOperation();
  state.loader = false;
};

const changeNormTime = parametr => {
  state.showNormTime = parametr;
};

const changeCss = parametr => {
  state.css.tbody_header = parametr;
};

const initialAssembleTypeOperation = async () => {
  state.loader = true;
  await assembleStore.fetchAllAssembleTypeOperationPagination({
    page: state.currentPage,
    parentData: state.parentDataFromProps,
    cbedIds: state.cbedIds,
    shipmentId: state.shipmentId,
    productIds: state.productIds,
    searchString: state.searchString,
    operationId: Number(props.type_operation_id),
    status: state.selectStatusOperationFromProps
  });

  state.loader = false;
};

const clearPaginationData = () => {
  state.selectStatusOperationFromProps = AssembleStatus.all;
  state.currentPage = 0;
  state.searchString = '';
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await initialAssembleTypeOperation();
  state.loader = false;
};

const hideThisTh = () => [...hide_ths_print.value];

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

onBeforeMount(async () => {
  if (!props.type_operation_id) return router.back();
  state.loader = true;
  clearPaginationData();
  await usersStore.getAllUsers({
    light: true,
    checkedCache: false,
    includeRole: false
  });
  await initialAssembleTypeOperation();
  state.loader = false;
});

defineExpose({
  clearAllAssembly,
  changeNormTime,
  changeCss,
  hideThisTh
});
</script>

<style scoped>
.scroll-table {
  user-select: none;
  width: 100%;
  height: 67vh !important;
  overflow-y: scroll;
}
th {
  word-break: break-all;
}

.params_td {
  padding: 0px;
}

.header_block > p {
  margin: 5px;
}

.header_block label {
  margin: 0px;
  cursor: pointer;
  user-select: none;
}

.last_column {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}

.last_column > span:last-child {
  font-size: 12px;
  margin-top: 5px;
}

.last_column > span:first-child {
  font-size: 14px;
  font-weight: bold;
}

.p_select_header {
  display: flex;
  width: 400px;
  align-items: center;
}

.p_select_header > select {
  width: 100px;
}

.shipments_block {
  width: min-content;
  margin-right: 21px;
}

.body_container {
  display: flex;
}

.select-responsible {
  width: 200px;
}
.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
