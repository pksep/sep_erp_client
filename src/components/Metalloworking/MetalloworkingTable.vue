<template>
  <YTable
    class="metalloworking-table"
    :data-testid="`${props.dataTestid}`"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="metalloworking-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_checkbox"
          data-tour-id="MetalloworkingTable-HeadRow-TotalCheckbox"
          :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox`"
        >
          <div
            class="metalloworking-table__wrapper"
            :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              class="metalloworking-table__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper-Checkbox`"
              :disabled="isDisabledTotalCheckbox"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_popover"
          data-tour-id="MetalloworkingTable-HeadRow-Popover"
          :data-testid="`${props.dataTestid}-HeadRow-Popover`"
        />

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.number)"
          class="metalloworking-table__th metalloworking-table__th_number"
          data-tour-id="MetalloworkingTable-HeadRow-Number"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.number
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.image)"
          class="metalloworking-table__th metalloworking-table__th_image"
          data-tour-id="MetalloworkingTable-HeadRow-Image"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.image
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Image`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.designation)"
          class="metalloworking-table__th metalloworking-table__th_designation"
          data-tour-id="MetalloworkingTable-HeadRow-Designation"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.designation
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.name)"
          class="metalloworking-table__th metalloworking-table__th_name"
          data-tour-id="MetalloworkingTable-HeadRow-Name"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.name
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
          class="metalloworking-table__th metalloworking-table__th_calculate-needs-time"
          data-tour-id="MetalloworkingTable-HeadRow-calculateNeedsTime"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.calculateNeedsTime
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-calculateNeedsTime`"
        >
          Требуемое время готовности
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
          class="metalloworking-table__th metalloworking-table__th_calculated-create-time"
          data-tour-id="MetalloworkingTable-HeadRow-calculatedCreateTime"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.calculatedCreateTime
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-calculatedCreateTime`"
        >
          Расчётная дата изготовления
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
          class="metalloworking-table__th metalloworking-table__th_ordered-by-production"
          data-tour-id="MetalloworkingTable-HeadRow-OrderedByProduction"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.orderedByProduction
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-OrderedByProduction`"
        >
          Заказано по ПЗ
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
          class="metalloworking-table__th metalloworking-table__th_orderd"
          data-tour-id="MetalloworkingTable-HeadRow-Ordered"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.ordered
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Ordered`"
        >
          Заказано на производстве
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.dateShipment)"
          class="metalloworking-table__th metalloworking-table__th_data-shipment"
          data-tour-id="MetalloworkingTable-HeadRow-DateShipment"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.dateShipment
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-DateShipment`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.workpieceParameters)"
          class="metalloworking-table__th metalloworking-table__th_workpieces"
          data-tour-id="MetalloworkingTable-HeadRow-Workpieces"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.workpieceParameters
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Workpieces`"
        >
          Параметры заготовки
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.material)"
          class="metalloworking-table__th metalloworking-table__th_material"
          data-tour-id="MetalloworkingTable-HeadRow-Material"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.material
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Material`"
        >
          Материал
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
          class="metalloworking-table__th metalloworking-table__th_operation"
          data-tour-id="MetalloworkingTable-HeadRow-Operation"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.operationsLength
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Operation`"
        >
          Операции
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.readyInProcent)"
          class="metalloworking-table__th metalloworking-table__th_readness"
          data-tour-id="MetalloworkingTable-HeadRow-Readiness"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.readyInProcent
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Readness`"
        >
          Готовность в %
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
          class="metalloworking-table__th metalloworking-table__th_time"
          data-tour-id="MetalloworkingTable-HeadRow-Time"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.timeToProduction
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Time`"
        >
          Время на изготовление, ч/мин
        </YTableTh>

        <YTableTh
          v-if="visibleColumns.includes(tablesEnumConfig.waste)"
          class="metalloworking-table__th metalloworking-table__th_waste"
          data-tour-id="MetalloworkingTable-HeadRow-Waste"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.has(
              tablesEnumConfig.waste
            )
          }"
          :data-testid="`${props.dataTestid}-HeadRow-Waste`"
        >
          Отходы (стружка), кг
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="metalloworking-table__search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="item.id"
        class="metalloworking-table__row"
        :data-testid="`${props.dataTestid}-Row${idx}`"
        @click="handleSelect(item, !item.isSelected)"
      >
        <!-- checkbox -->
        <YTableTd
          class="metalloworking-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-Checkbox`"
        >
          <div
            class="metalloworking-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-Checkbox-Wrapper`"
          >
            <YCheckbox
              v-model="item.isSelected"
              class="metalloworking-table__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-Row${idx}-Checkbox-Wrapper-Checkbox`"
              @change="value => handleSelect(item, value)"
              @click.stop
            />
          </div>
        </YTableTd>

        <!-- Заказы, операции и др. -->
        <YTableTd
          class="metalloworking-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-Popover`"
          @click.stop="togglePopover(item.id, $event)"
        >
          <div
            class="metalloworking-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-Popover-Wrapper`"
          >
            <YPopover
              class="metalloworking-table__popover"
              tooltip="Заказы и др."
              :data-testid="`${props.dataTestid}-Row${idx}-Popover-Wrapper-Popover`"
              :is-show="statePopovers.popoverOpen[item.id]"
              :options="item.popovers"
              @click.stop="togglePopover(item.id, $event)"
              @close="closePopover(item.id)"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.number)"
          class="metalloworking-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-Number`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- Изображения -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.image)"
          class="metalloworking-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-Image`"
        >
          <TableImage
            class="metalloworking-table__image"
            :ava-alt="item.name"
            :ava-path="item.image"
            :data-testid="`${props.dataTestid}-Row${idx}-Image-Image`"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.designation)"
          class="metalloworking-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-Designation`"
        >
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.name)"
          class="metalloworking-table__td link"
          :data-testid="`${props.dataTestid}-Row${idx}-Name`"
          @click.stop="handleClickName(item.entityId)"
        >
          <TableNameCell
            :attention="item.attention"
            :description="item.description"
            :discontinued="item.discontinued"
          >
            {{ item.name }}
          </TableNameCell>
        </YTableTd>

        <!-- Требуемое время готовности -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.calculatedCreateTime)"
          class="metalloworking-table__td center"
          :class="{
            link: item.calculatedCreateTime
          }"
          :data-testid="`${props.dataTestid}-Row${idx}-Image`"
          @click.stop="handleClickOnRequiredTime(item)"
        >
          {{
            item.calculatedCreateTime
              ? getLocalDateAndTime(item.calculatedCreateTime, true)
              : '-'
          }}
        </YTableTd>

        <!-- Расчётная дата изготовления -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.calculateNeedsTime)"
          class="metalloworking-table__td center"
          :class="[
            getAlertDateClass(
              item.calculateNeedsTime,
              item.calculatedCreateTime
            ),
            {
              color_red: getAlertIsNotExistMainTime(item?.operationsArr)
            }
          ]"
          :data-testid="`${props.dataTestid}-Row${idx}-Image`"
        >
          {{
            item.calculateNeedsTime
              ? getLocalDateAndTime(item.calculateNeedsTime, true)
              : '-'
          }}

          <TableIsNotExistTimeIcon
            v-if="getAlertIsNotExistMainTime(item?.operationsArr)"
            class="metalloworking-table__icon metalloworking-table__icon_not-exist"
          />
        </YTableTd>

        <!-- Заказано по ПЗ -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.orderedByProduction)"
          class="metalloworking-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-OrderedByProduction`"
        >
          {{ item.orderedByProduction }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.ordered)"
          class="metalloworking-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-Ordered`"
        >
          {{ item.ordered }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.dateShipment)"
          class="metalloworking-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-DateShipment`"
        >
          {{ item.dateShipment }}
        </YTableTd>

        <!-- Параметры заготовки -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.workpieceParameters)"
          class="metalloworking-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-WorkpieceParameters`"
        >
          <TableZag :characteristics="item.workpieceParameters" />
        </YTableTd>

        <!-- Материал -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.material)"
          class="metalloworking-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-Material`"
        >
          {{ item.material }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.operationsLength)"
          class="metalloworking-table__td center link"
          :data-testid="`${props.dataTestid}-Row${idx}-Operation`"
          @click.stop="handleClickOperation(item)"
        >
          {{ item.operations }}
        </YTableTd>

        <!-- Готовность в % -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.readyInProcent)"
          class="metalloworking-table__td"
          :data-testid="`${props.dataTestid}-Row${idx}-Readiness`"
        >
          <div
            class="metalloworking-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${idx}-Readiness-Wrapper`"
          >
            <div
              class="metalloworking-table__progress-wrapper"
              :data-testid="`${props.dataTestid}-Row${idx}-Readiness-Wrapper-Progress`"
            >
              <YCircularProgress
                class="metalloworking-table__progress"
                :data-testid="`${props.dataTestid}-Row${idx}-Readiness-Wrapper-Progress-Progress`"
                :percent="item.readness"
              />

              {{ item.readness }}%
            </div>
          </div>
        </YTableTd>

        <!-- Время на изготовление, ч -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.timeToProduction)"
          class="metalloworking-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-TimeToProduction`"
        >
          {{ item.timeToProduction }}
        </YTableTd>

        <!-- Отходы (стружка), кг -->
        <YTableTd
          v-if="visibleColumns.includes(tablesEnumConfig.waste)"
          class="metalloworking-table__td center"
          :data-testid="`${props.dataTestid}-Row${idx}-Waste`"
        >
          {{ item.waste }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalShipmentsToIzed
          :id="state.selectedDetalId"
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalShipmentsToIzed${state?.selectedDetalId}`"
          :open="state.isShowOrders"
          :type="EntityTypes.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedDetalId"
          :open="state.isShowDetal"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalOperationPathMetaloworking${state?.selectedMetalloworkingId}`"
          :metaloworkingId="state.selectedMetalloworkingId"
          :open="state.isShowOperations"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedDetalId"
          :acess="hasAcess"
          :open="state.isShowBelongin"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDescription
          :data-testid="`${props.dataTestid}-ModalDescription`"
          :open="state.isShowDescription"
          :parametrs="state.selectDescription"
          @unmount-close="unmountCloseModal"
        />

        <ModalAttachFileComponent
          v-model="state.selectedDocuments"
          :data-testid="`${props.dataTestid}-ModalAttachFileComponent`"
          :open="state.isShowDocument"
          @close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectNeedShipmentDetalId"
          :open="!!state.selectNeedShipmentDetalId"
          :type="IzdType.detal"
          @unmount-close="state.selectNeedShipmentDetalId = null"
        />

        <ModalProductionTaskByParents
          :id="state.selectedDetalId"
          :open="state.isShowProductionTaskByParentsModal"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOneProductionTaskNew
          :id="state.selectProductionTaskId"
          :open="state.isShowProductionTaskModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipments
          :id-shipments="state.selectShipmentId"
          :open="state.isShowShipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalWorkersForIzd
          :izd="state.workersForIzd"
          :open="state.isShowWorkersForIzd"
          :type="state.workersForIzd?.type"
          @unmount-close="unmountCloseModal"
        />

        <Loader v-if="state.loader" />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import useProductionTask from '@/api/production-task';
import {
  IMetalloworkingExtensionTableItem,
  IMetalloworkingTableEmit,
  IMetalloworkingTableItemWithActions,
  IMetalloworkingTableProps
} from '@/components/Metalloworking/interfaces/interfaces';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import usePopover from '@/extensions/popover/use-popover';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import useTablesStore from '@/stores/tables';
import Loader from '@/UI/Loader.vue';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import { isClientError } from '@pksep/reqi';
import {
  IzdType,
  ModelDocuments,
  ModuleInclude,
  EntityTypes,
  ActionEntityTypes,
  tablesEnumConfig,
  metalloworkingTableConfig
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  reactive,
  watch
} from 'vue';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);

const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNeedShipmentsToSclad.vue')
);
const ModalProductionTaskByParents = defineAsyncComponent(
  () =>
    import(
      '@/UI/modals/ModalProductionTaskByParents/ModalProductionTaskByParents.vue'
    )
);
const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);
const ModalAttachFileComponent = defineAsyncComponent(
  () => import('@/components/FileBase/ModalAttachFileComponent.vue')
);
const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue')
);

defineOptions({
  name: 'MetalloworkingTable'
});

const detalStore = useDetalStore();

const tablesStore = useTablesStore();
const { configTables } = storeToRefs(tablesStore);

const props = withDefaults(defineProps<IMetalloworkingTableProps>(), {
  selectedColumns: () => new Set(),
  dataTestid: 'MetalloworkingTable'
});

const emit = defineEmits<IMetalloworkingTableEmit>();

const authStore = useAuthStore();
const { closePopover, togglePopover, state: statePopovers } = usePopover();
const { fetchGetRelativeDateForEntity } = useProductionTask();

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
);

const visibleColumns = computed<tablesEnumConfig[]>(
  () =>
    configTables.value?.metalworking
      ?.filter(item => item.isShow)
      ?.map(item => item.columnName) || metalloworkingTableConfig
);

const isDisabledTotalCheckbox = computed(() => state.items.length === 0);

const hasAcess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'stockOrderMetalworking',
    true
  )
);

const state = reactive<{
  items: IMetalloworkingTableItemWithActions[];
  isTotalSelect: boolean;
  isShowOrders: boolean;
  isShowDetal: boolean;
  isShowOperations: boolean;
  isShowDescription: boolean;
  isShowBelongin: boolean;
  isShowDocument: boolean;
  isShowProductionTaskByParentsModal: boolean;
  isShowProductionTaskModal: boolean;
  isShowShipmentModal: boolean;
  isShowWorkersForIzd: boolean;
  selectedDetalId: number | null;
  selectDescription: string;
  selectProductionTaskId: number | null;
  selectShipmentId: number | null;
  selectedDetal: {
    id: number;
    name: string;
    designation?: string;
  } | null;
  selectedMetalloworkingId: number | null;
  selectedDocuments: ModelDocuments[];
  selectNeedShipmentDetalId: number | null;
  loader: boolean;
  workersForIzd: {
    id: number;
    name: string;
    designation: string;
    type: IzdType;
  };
}>({
  items: [],
  isTotalSelect: false,
  isShowOrders: false,
  isShowDescription: false,
  isShowDetal: false,
  isShowBelongin: false,
  isShowOperations: false,
  isShowDocument: false,
  isShowProductionTaskByParentsModal: false,
  isShowProductionTaskModal: false,
  isShowShipmentModal: false,
  isShowWorkersForIzd: false,
  selectedDetalId: null,
  selectedDetal: null,
  selectProductionTaskId: null,
  selectShipmentId: null,
  selectDescription: '',
  selectedMetalloworkingId: null,
  selectedDocuments: [],
  selectNeedShipmentDetalId: null,
  loader: false,
  workersForIzd: null
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', String(value));
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

const unmountCloseModal = (): void => {
  state.isShowOrders = false;
  state.isShowDetal = false;
  state.isShowOperations = false;
  state.isShowDescription = false;
  state.isShowBelongin = false;
  state.isShowDocument = false;
  state.isShowProductionTaskByParentsModal = false;
  state.isShowProductionTaskModal = false;
  state.isShowShipmentModal = false;
  state.isShowWorkersForIzd = false;
  state.workersForIzd = null;
  state.selectShipmentId = null;
  state.selectedDetalId = null;
  state.selectProductionTaskId = null;
  state.selectNeedShipmentDetalId = null;
  state.selectedDetal = null;
  state.selectDescription = '';
  state.selectedMetalloworkingId = null;
  state.selectedDocuments = [];
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    deep: true
  }
);

const handleClickName = (detalId: number): void => {
  state.selectedDetalId = detalId;
  state.isShowDetal = true;
};

const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.items = state.items.map(item => ({ ...item, isSelected }));
  emit('unmount-select', selectedIds.value);
};

/**
 * Обрабатывает событие выбора элемента
 * @param item
 * @param isSeleced
 */
const handleSelect = (
  item: IMetalloworkingTableItemWithActions,
  isSeleced: boolean
): void => {
  item.isSelected = isSeleced;

  checkAndSetTotalSelect();

  emit('unmount-select', selectedIds.value);
};

const handleClickOperation = (
  item: IMetalloworkingTableItemWithActions
): void => {
  if (item.operations === 0)
    return showMessage('', 'Нет технологических операций', 'w');
  state.selectedMetalloworkingId = item.id;
  state.isShowOperations = true;
};

const handleClickOnRequiredTime = async (
  item: IMetalloworkingTableItemWithActions
): Promise<void> => {
  if (!item.calculatedCreateTime) return;
  try {
    state.loader = true;
    const response = await fetchGetRelativeDateForEntity(
      item.entityId,
      IzdType.detal
    );

    switch (response.relativeType) {
      case ActionEntityTypes.production_task:
        state.selectProductionTaskId = response.relativeId;
        state.isShowProductionTaskModal = true;
        break;

      case ActionEntityTypes.cbed:
      case ActionEntityTypes.product:
      case ActionEntityTypes.detal:
        state.selectedDetalId = item.entityId;
        state.isShowProductionTaskByParentsModal = true;
        break;

      case ActionEntityTypes.shipment:
        state.selectShipmentId = response.relativeId;
        state.isShowShipmentModal = true;
        break;

      case ActionEntityTypes.stock_order:
        state.workersForIzd = {
          id: item.entityId,
          type: IzdType.detal,
          name: item.name,
          designation: item.designation
        };

        state.isShowWorkersForIzd = true;

        break;

      default:
        break;
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.loader = false;
  }
};

const checkAndSetTotalSelect = (): void => {
  let isSelect = state.items.length === 0 ? false : true;

  if (isSelect) isSelect = state.items.every(item => item.isSelected);

  state.isTotalSelect = isSelect;
};

const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.items = getItemsWithActions(props.items);

  if (oldSelectedIds.length) {
    state.items = state.items.map(item => ({
      ...item,
      isSelected: oldSelectedIds.includes(item.id)
    }));
  }

  checkAndSetTotalSelect();
};

/**
 * Вовзращает массив с дополнительными полями для взаимодействия в таблице
 * @param items
 */
const getItemsWithActions = (
  items: IMetalloworkingExtensionTableItem[]
): IMetalloworkingTableItemWithActions[] =>
  items.map(item => {
    return {
      ...item,
      isSelected: false,
      popovers: [
        {
          value: 'Заказы',
          function: () => {
            state.selectedDetalId = item.entityId;
            state.isShowOrders = true;
          }
        },

        {
          value: 'Документы',
          function: async () => {
            try {
              const detal = await detalStore.getOneDetal({
                id: item.entityId,
                modelsInclude: [ModuleInclude.document]
              });

              state.selectedDocuments = detal.documents;
              state.isShowDocument = true;
            } catch (error) {
              console.error(error);
            }
          }
        },

        {
          value: 'Примечание',
          function: () => {
            state.selectDescription = item.description;
            state.isShowDescription = true;
          }
        },

        {
          value: 'Принадлежность',
          function: () => (state.selectNeedShipmentDetalId = item.entityId)
        }
      ]
    };
  });

onMounted(() => {
  init();
});
</script>

<style scoped>
.metalloworking-table {
  width: 100%;
}
th.metalloworking-table__th {
  --th-horizontal-padding: 3px;
  height: 66px;
  line-height: 100%;
}
.metalloworking-table__th_checkbox {
  width: 50px;
}

.metalloworking-table__th_popover {
  width: 28px;
}

.metalloworking-table__th_number {
  width: 45px;
}

.metalloworking-table__th_image,
.metalloworking-table__th_designation {
  width: 140px;
}

.metalloworking-table__th_name {
  width: 205px;
}

.metalloworking-table__th_ordered-by-production,
.metalloworking-table__th_data-urgency,
.metalloworking-table__th_data-shipment,
.metalloworking-table__th_operation,
.metalloworking-table__th_calculate-needs-time {
  width: 100px;
}

.metalloworking-table__th_workpieces {
  width: 220px;
}

.metalloworking-table__th_material,
.metalloworking-table__th_waste,
.metalloworking-table__th_calculated-create-time,
.metalloworking-table__th_orderd {
  width: 120px;
}

th.metalloworking-table__th_time {
  --th-horizontal-padding: 20px;
  width: 130px;
}

.metalloworking-table__th_readness {
  width: 125px;
}

th.metalloworking-table__th_selected {
  background-color: var(--background-primary-color);
}

.metalloworking-table__wrapper {
  display: flex;
  justify-content: center;
}

.metalloworking-table .metalloworking-table__tooltip {
  width: initial;
}

.metalloworking-table__search {
  max-width: 580px;
}

.metalloworking-table__row:nth-child(2n) {
  background-color: var(--background-light-color);
}

.metalloworking-table__td {
  position: relative;
  --td-vertical-padding: 4px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.metalloworking-table__image {
  --width: 85px;
  --height: 76px;
  border-radius: 5px;
}

.metalloworking-table__progress-wrapper {
  width: calc(16px + 4.5ch);
  display: flex;
  justify-content: flex-start;
}

.metalloworking-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.metalloworking-table__icons {
  display: flex;
}

.metalloworking-table__icon_not-exist {
  color: var(--text-color);
  position: absolute;
  right: 8px;
  bottom: 8px;
}
</style>
