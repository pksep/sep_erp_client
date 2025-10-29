<template>
  <YTable
    data-testid="CommonTable-Table"
    ref="rootElement"
    @unmount-scroll="callPagination"
  >
    <template #colspan>
      <col v-if="props.changePrioryIdx" style="width: 50px" />
      <col style="width: 50px" />
      <col style="width: 28px" />
      <col style="width: 32px" />
      <col style="width: 140px" />
      <col
        v-if="props.typeWorking === StockOrderType.ass"
        style="width: 55px"
      />
      <col style="width: 140px" />
      <col style="width: 200px" />
      <col style="width: 110px" />
      <col style="width: 100px" />
      <col style="width: 100px" />
      <col style="width: 100px" />
      <col style="width: 128px" />
      <col style="width: 144px" />
      <col style="width: 100px" />
      <col style="width: 125px" />
      <col style="width: 100px" />
      <col style="width: 120px" />
      <col style="width: 100px" />
      <col style="width: 120px" />
    </template>
    <template #head>
      <YHeadTableRow data-testid="CommonTable-Header-Columns">
        <YTableTh
          v-if="props.changePrioryIdx"
          data-testid="CommonTable-Header-Drag"
        />
        <YTableTh
          style="cursor: pointer"
          data-testid="CommonTable-Header-Delete"
        >
          <div
            class="center_block checkbox_parent"
            data-testid="CommonTable-Row-Select-Container"
            @click.stop
          >
            <YCheckbox
              v-if="!props.deletePosition"
              :model-value="isCheckedAll()"
              @update:model-value="selectAllItem"
              data-testid="CommonTable-Row-Select-Checkbox"
              size="small"
            />
            <div v-else>
              <ResetButton @click="deleteAllItem" />
            </div>
          </div>
        </YTableTh>
        <YTableTh data-testid="CommonTable-Header-Popover" />
        <YTableTh data-testid="CommonTable-Header-Number">№</YTableTh>
        <YTableTh data-testid="CommonTable-Header-Image">Изображение</YTableTh>
        <YTableTh
          v-if="props.typeWorking === StockOrderType.ass"
          data-testid="CommonTable-Header-Product"
        >
          Тип
        </YTableTh>
        <YTableTh data-testid="CommonTable-Header-Article"
          >Обозначение</YTableTh
        >
        <YTableTh data-testid="CommonTable-Header-Name">Наименование</YTableTh>
        <YTableTh data-testid="CommonTable-Header-OrderNumber">
          № Заказа покупателя
        </YTableTh>
        <YTableTh data-testid="CommonTable-Header-UrgencyDate">
          Дата по срочности
        </YTableTh>
        <YTableTh data-testid="CommonTable-Header-PlannedShipmentDate">
          Дата плановой отгрузки
        </YTableTh>
        <YTableTh data-testid="CommonTable-Header-Ordered">Заказано</YTableTh>
        <YTableTh data-testid="CommonTable-Header-PlannedByPZ">
          Запланировано по ПЗ
        </YTableTh>
        <YTableTh data-testid="CommonTable-Header-AvailableForPZ">
          Доступно к планированию по ПЗ
        </YTableTh>
        <YTableTh data-testid="CommonTable-Header-Operations"
          >Операции</YTableTh
        >
        <YTableTh data-testid="CommonTable-Header-Readiness"
          >Готовность в %</YTableTh
        >
        <YTableTh data-testid="CommonTable-Header-Deficit">Дефицит</YTableTh>
        <YTableTh data-testid="CommonTable-Header-ProductionTime">
          Время изготовления <br />
          1 шт ч/мин
        </YTableTh>
        <YTableTh
          style="padding-inline: 20px"
          data-testid="CommonTable-Header-MyQuantity"
          >СВОЕ кол-во</YTableTh
        >
        <YTableTh data-testid="CommonTable-Header-MyProductionTime">
          Время изготовления СВОЕ ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>
    <template #search v-if="!props.deletePosition">
      <YSearch
        placeholder="Поиск по обозначению и наименованию"
        style="width: 580px"
        show-history
        data-testid="CommonTable-Thead-SearchInput"
        @enter="handleSearch"
      />
    </template>
    <template #body>
      <Draggable
        :disabled="!props.changePrioryIdx"
        :list="state.items"
        group="operations"
        item-key="id"
        tag="tbody"
        handle=".drag-handle"
        class="table-yui-kit__body"
        style="display: contents"
        :move="dragleavePriory"
      >
        <template #item="{ element: item, index: inx }">
          <YTableRow
            class="td-row"
            :data-testid="`CommonTable-Row${item.id}`"
            @click="!props.deletePosition && toggleEntity(inx)"
          >
            <template v-if="!props.deletePosition || item.isSelected">
              <YTableTd
                v-if="props.changePrioryIdx"
                class="drag-handle"
                data-testid="CommonTable-Row-Select"
              >
                <div class="center_block" style="height: 100%">
                  <YIcon name="move" color="var(--grey4)" />
                </div>
              </YTableTd>
              <YTableTd class="center" data-testid="CommonTable-Row-Select">
                <div
                  class="center_block checkbox_parent"
                  data-testid="CommonTable-Row-Select-Container"
                  @click.stop
                >
                  <YTooltip
                    v-if="!props.deletePosition"
                    hint="Вы не можете ставить значение меньше единицы"
                    position="top-left"
                    :is-can-show="!item.myQuantity"
                  >
                    <YCheckbox
                      :model-value="item.isSelected"
                      :disabled="!item.myQuantity || !item.maxAvailable"
                      @update:model-value="toggleEntity(inx)"
                      data-testid="CommonTable-Row-Select-Checkbox"
                      size="small"
                    />
                  </YTooltip>
                  <YIcon
                    v-else
                    @click="toggleEntity(inx)"
                    name="delete-small"
                    style="color: red"
                    width="20px"
                    height="20px"
                  />
                </div>
              </YTableTd>
              <YTableTd
                data-testid="CommonTable-Row-Popover"
                @click.stop="togglePopover(item.id, $event)"
              >
                <div class="center_block">
                  <YPopover
                    tooltip="Заказы и др."
                    :is-show="statePopovers.popoverOpen[item.id]"
                    :options="getItemPopovers(item)"
                    data-testid="CommonTable-Row-Popover-Popover"
                    @close="closePopover(item.id)"
                    @click.stop="togglePopover(item.id, $event)"
                  />
                </div>
              </YTableTd>
              <YTableTd
                class="center"
                style="padding: 0"
                data-testid="CommonTable-Row-Number"
              >
                {{ inx + 1 }}
              </YTableTd>
              <YTableTd class="center" data-testid="CommonTable-Row-Image">
                <AvaTable :document-path="item?.entity?.ava_path" />
              </YTableTd>
              <!-- Изображение -->
              <YTableTd
                class="center"
                v-if="props.typeWorking === StockOrderType.ass"
                data-testid="CommonTable-Row-Path"
              >
                <div class="center_block">
                  <YBadges
                    type="contrast-blue"
                    disabled
                    :text="item.typeIzd == IzdType.product ? 'ИЗД' : 'СБ'"
                  />
                </div>
              </YTableTd>
              <!-- Изделие/Сборка -->
              <YTableTd
                @dblclick="openInformationModal(item)"
                data-testid="CommonTable-Row-Article"
              >
                {{
                  item.type_izd === IzdType.product
                    ? item.entity?.articl
                    : item.entity?.designation
                }}
              </YTableTd>
              <!-- Артикул/Обозначение -->
              <YTableTd
                class="link"
                @click="openInformationModal(item)"
                data-testid="CommonTable-Row-Name"
              >
                {{ item.entity?.name
                }}<AlertTriangle
                  v-if="item.entity?.attention"
                  :text="item.entity?.description"
                />
                <DiscontinuedIcon v-if="item.entity?.discontinued" />
              </YTableTd>
              <!-- Наименование -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-UrgencyDate"
              >
                {{ item?.shipment?.number_order || '-' }}
              </YTableTd>
              <!--Заказы-->
              <YTableTd class="center">
                {{ dateToFormat(item?.shipment?.date_by_urgency) }}
              </YTableTd>
              <!-- Дата по срочности -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-PlannedShipmentDate"
              >
                {{
                  item?.shipment
                    ? dateToFormat(item?.shipment.date_shipments)
                    : '-'
                }}
              </YTableTd>
              <!-- Дата плановой отгрузки -->

              <YTableTd class="center" data-testid="CommonTable-Row-Ordered">
                {{ moreMinNull(item.kolvo_shipments - item.kolvo_create) }}
              </YTableTd>
              <!-- Заказано -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-PlannedByPZ"
              >
                <span>{{ item.countByProductionTask }}</span>
              </YTableTd>
              <!-- Запланировано по ПЗ -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-AvailableForPZ"
              >
                {{ item.maxAvailable || 0 }}
              </YTableTd>
              <!-- Доступно к планированию по ПЗ -->
              <YTableTd
                class="center link"
                data-testid="CommonTable-Row-Operations"
                @click="openOperationPath(item)"
              >
                {{ showOperationLength(item.entity) }}
              </YTableTd>
              <!-- Операции -->
              <YTableTd class="center" data-testid="CommonTable-Row-Readiness">
                <div
                  class="center_block"
                  style="gap: 10px"
                  data-testid="CommonTable-Row-Readiness-CircleProgress-Wrapper"
                >
                  <YCircularProgress
                    :percent="item.precentCreated || 0"
                    data-testid="CommonTable-Row-Readiness-CircleProgress"
                  />
                  {{ item.precentCreated || 0 }}%
                </div>
              </YTableTd>
              <!-- Готовность в % -->
              <YTableTd class="center" data-testid="CommonTable-Row-Deficit">
                {{ item.entity?.deficit }}
              </YTableTd>
              <!-- Дефицит-->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-ProductionTime"
              >
                {{ getTimeMinutes(item.operationExecutionTime) }}
              </YTableTd>
              <!-- Время изготовления 1шт -->
              <YTableTd
                class="center"
                contenteditable="true"
                data-testid="CommonTable-Row-MyQuantity"
              >
                <YInputNumber
                  style="width: 52px"
                  v-model="item.myQuantity"
                  size="small"
                  class="minor"
                  :min="item.maxAvailable ? 1 : 0"
                  :max="item.maxAvailable"
                  is-integer
                />
              </YTableTd>
              <!-- Свое кол-во -->
              <YTableTd
                class="center"
                data-testid="CommonTable-Row-MyProductionTime"
              >
                {{
                  getTimeMinutes(item.operationExecutionTime * item.myQuantity)
                }}
              </YTableTd>
              <!-- Время изготовления СВОЕГО КОЛ-ВО -->
            </template>
          </YTableRow>
        </template>
      </Draggable>
    </template>
  </YTable>
  <ModalOperationPathMetaloworking
    :metaloworking-id="state.metalloworkingId"
    :open="state.isShowMetalloworkinOperationModal"
    :data-testid="`CommonTable-ModalOperationPathMetaloworking${state.metalloworkingId}`"
    @unmount-close="unmountCloseModal"
  />
  <ModalOperationPath
    :open="state.isShowAssembleOpearationModal"
    :assemble-id="state.assemblyId"
    :data-testid="`CommonTable-ModalOperationPath${state.assemblyId}`"
    @unmount-close="unmountCloseModal"
  />

  <ModalCbed
    :id="state.selectEntityId"
    :open="state.isShowCbedModal"
    :data-testid="`CommonTable-ModalCbed${state.selectEntityId}`"
    @unmount="unmountCloseModal"
  />
  <ModalProduct
    :id="state.selectEntityId"
    :open="state.isShowProductModal"
    :data-testid="`CommonTable-ModalProduct${state.selectEntityId}`"
    @unmount="unmountCloseModal"
  />
  <ModalDetal
    :id="state.selectEntityId"
    :key="state.randomKeyDetalModal"
    v-if="state.randomKeyDetalModal"
    :data-testid="`CommonTable-ModalDetal${state.selectEntityId}`"
  />
  <ModalShipmentsToIzed
    :open="state.isShowOrders"
    :id="state.selectEntityId"
    :type="state.typeForShipment"
    :data-testid="`CommonTable-ModalShipmentsToIzed${state.selectEntityId}`"
    @unmount-close="unmountCloseModal"
  />
  <ModalDescription
    :parametrs="state.selectDescription"
    :open="state.isShowDescription"
    :data-testid="`CommonTable-ModalDescription${state.selectEntityId}`"
    @unmount-close="unmountCloseModal"
  />
  <ModalAttachFileComponent
    :open="state.isShowDocument"
    v-model="state.selectedDocuments"
    :data-testid="`CommonTable-ModalAttachFileComponent${state.selectEntityId}`"
    @close="unmountCloseModal"
  />
</template>

<script setup lang="ts">
import { v4 as uuidv4 } from 'uuid';
import { computed, reactive, ref, watch } from 'vue';
import { showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { useUsersStore } from '@/stores/users';
import { ICommonTableProps } from './interfaces/common-table';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import {
  dateToFormat,
  EntityTypes,
  IzdType,
  ModuleInclude,
  moreMinusNum,
  movingPositionsInArray,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import AvaTable from '@/UI/AvaTable';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import usePopover from '@/extensions/popover/use-popover';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import Draggable from 'vuedraggable';
import ResetButton from '@/UI/ResetButton.vue';
import { getTimeMinutes } from '@/utils/date/default-date';

const usersStore = useUsersStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const { closePopover, togglePopover, state: statePopovers } = usePopover();

const props = defineProps<ICommonTableProps>();

const emits = defineEmits(['unmount-change-position', 'scroll', 'search']);

const state = reactive({
  items: computed(() => props.items),
  metalloworkingId: null,
  isShowMetalloworkinOperationModal: false,
  assemblyId: null,
  isShowAssembleOpearationModal: null,

  selectEntityId: null,
  randomKeyDetalModal: null,
  isShowCbedModal: false,
  isShowProductModal: false,

  screenY: 0,

  typeForShipment: null,
  isShowOrders: false,
  selectedDocuments: [],
  isShowDocument: false,
  selectDescription: '',
  isShowDescription: false,
  watchUsersPosition: computed(() =>
    usersStore.getUsers.map(user => {
      return {
        ...user,
        positions: []
      };
    })
  ),
  entiesToStartProduction: 0
});

const rootElement = ref(null);

watch(
  () => state.items,
  (newVal, oldVal) => {
    if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
      state.entiesToStartProduction = state.items.reduce((quantity, item) => {
        return item.myQuantity >= 1 && item.maxAvailable
          ? quantity + 1
          : quantity;
      }, 0);
    }
  }
);

const isCheckedAll = () => {
  return state.items.every(
    item => item.isSelected || item.myQuantity < 1 || !item.maxAvailable
  );
};

const unmountCloseModal = (): void => {
  state.isShowAssembleOpearationModal = false;
  state.isShowOrders = false;
  state.isShowDescription = false;
  state.isShowDocument = false;
  state.isShowMetalloworkinOperationModal = false;
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.metalloworkingId = null;
};

const showOperationLength = (entity): void =>
  entity?.techProcesses?.operations?.length || 0;

const openOperationPath = (item): void => {
  if (!item.entity?.techProcesses.operations)
    return showMessage('', 'Нет Технологического процесса!', 'w');

  if (item.detal_id) {
    state.metalloworkingId = item.id;
    state.isShowMetalloworkinOperationModal = true;
  } else {
    state.assemblyId = item.id;
    state.isShowAssembleOpearationModal = uuidv4();
  }
};

const toggleEntity = (index: number): void => {
  if (state.items[index].myQuantity < 1 || !state.items[index].maxAvailable)
    return;

  state.items[index].isSelected = !state.items[index].isSelected;

  emitSelectPosition();
};

const selectAllItem = (): void => {
  const newVal = !isCheckedAll();

  if (state.entiesToStartProduction >= 100 && newVal)
    return showMessage(
      '',
      'Позиций слишком много, нельзя выбрать более 100 позиций сразу',
      'w'
    );

  for (const item of state.items) {
    if (item.myQuantity >= 1 && item.maxAvailable) {
      item.isSelected = newVal;
    }
  }

  emitSelectPosition();
};

const deleteAllItem = (): void => {
  for (const item of state.items) {
    if (item.myQuantity >= 1) {
      item.isSelected = false;
    }
  }

  emitSelectPosition();
};

const emitSelectPosition = (): void => {
  emits('unmount-change-position', state.items);
};

const openInformationModal = (item): void => {
  const { entity } = item;
  if (!entity) return showMessage('', 'Произошла ошибка при открытии', 'w');

  state.selectEntityId = entity.id;

  if (item?.type_izd) {
    if (item.type_izd === IzdType.cbed) state.isShowCbedModal = true;
    if (item.type_izd === IzdType.product) state.isShowProductModal = true;
    return;
  }

  state.randomKeyDetalModal = uuidv4();
};

const dragleavePriory = (event, inx: number): void => {
  const movingData = {
    items: state.items,
    inx,
    positionTo: event.positionTo
  };
  if (state.screenY && event.screenY) {
    if (state.screenY > event.screenY) {
      movingData.positionTo = 'top';
      state.items = movingPositionsInArray(movingData);
    }
    if (state.screenY < event.screenY) {
      movingData.positionTo = 'bottom';
      state.items = movingPositionsInArray(movingData);
    }
  }

  state.screenY = 0;
};

const moreMinNull = (num: number): number => moreMinusNum(num);

const getItemPopovers = (item: any) => {
  return [
    {
      value: 'Заказы',
      function: () => {
        state.selectEntityId = item.entity.id;
        state.typeForShipment = item.typeIzd;
        state.isShowOrders = true;
      }
    },
    {
      value: 'Документы',
      function: async () => {
        try {
          if (item.typeIzd === EntityTypes.detal) {
            const { documents } = await detalStore.getOneDetal({
              id: item.entity.id,
              modelsInclude: [ModuleInclude.document]
            });
            state.selectedDocuments = documents;
          } else if (item.typeIzd === EntityTypes.cbed) {
            const { documents } = await cbedStore.fetchIncludesCbed({
              id: item.entity.id,
              includes: ['documents']
            });
            state.selectedDocuments = documents;
          } else if (item.typeIzd === EntityTypes.product) {
            const { documents } = await productStore.fetchIncludesProduct({
              id: item.entity.id,
              includes: ['documents']
            });
            state.selectedDocuments = documents;
          }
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
    }
  ];
};

const callPagination = event => {
  emits('scroll', event);
};

const handleSearch = (q: string): void => {
  emits('search', q);
};
</script>

<style scoped>
:deep(.table__search-th) {
  height: 50px !important;
}
</style>
