<template>
  <YTable class="production-task-position-table">
    <template #head>
      <YHeadTableRow class="production-task-position-table__head-row">
        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_draggable"
        />

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_popover"
        />

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_image"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_number-order"
        >
          № заказа покупателя
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_data-urgency"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_date-shipment"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_ordered"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_planned-by-production-task"
        >
          Запланировано по ПЗ
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_access-count"
        >
          Доступ к планированию по ПЗ
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_operations"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_readness"
        >
          Готовность в %
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_deficit"
        >
          Дефицит
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_time-to-production"
        >
          Время изготовления 1 шт ч/мин
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_my-quantity"
        >
          СВОЕ <br />
          кол-во
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_time-to-production"
        >
          Время изготовления СВОЕго ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="item.id"
        class="production-task-position-table__row"
      >
        <!-- Перетаскивание -->
        <YTableTd class="production-task-position-table__td">
          <div class="production-task-position-table__wrapper"></div>
        </YTableTd>

        <!-- popover -->
        <YTableTd
          class="production-task-position-table__td"
          @click.stop="togglePopover(item.id, $event)"
        >
          <div class="production-task-position-table__wrapper">
            <YPopover
              class="production-task-position-table__popover"
              tooltip="Заказы и др."
              :is-show="statePopover.popoverOpen[item.id]"
              :options="item.popover"
              @close="closePopover(item.id)"
              @click.stop="togglePopover(item.id, $event)"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd class="production-task-position-table__td center">
          {{ idx }}
        </YTableTd>

        <!-- Изображение -->
        <YTableTd class="production-task-position-table__td">
          <div class="production-task-position-table__wrapper">
            <TableImage
              class="production-task-position-table__image"
              :ava-path="item.image"
              :ava-alt="item.name"
            />
          </div>
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd class="production-task-position-table__td">
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="production-task-position-table__td link"
          @click="handleClickName(item)"
        >
          <div class="production-task-position-table__name-wrapper">
            <div class="production-task-position-table__name">
              {{ item.name }}
            </div>

            <div class="production-task-position-table__state" @click.stop>
              <AlertTriangle v-if="item.attention" :text="item.description" />

              <DiscontinuedIcon v-if="item.discontinued" />
            </div>
          </div>
        </YTableTd>

        <!-- № заказа покупателя -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.numberOrder }}
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.dateShipment }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.ordered }}
        </YTableTd>

        <!-- Запланировано по ПЗ -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.planedByProductionTask }}
        </YTableTd>

        <!-- Доступ к планированию по ПЗ -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.accessPlaned }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd
          class="production-task-position-table__td center link"
          @click="handleOpenOperation(item)"
        >
          {{ item.operations }}
        </YTableTd>

        <!-- Готовность в % -->
        <YTableTd class="production-task-position-table__td">
          <div class="production-task-position-table__wrapper">
            <div class="production-task-position-table__progress-wrapper">
              <YCircularProgress
                :percent="item.readness"
                class="production-task-position-table__progress"
              />

              <div class="production-task-position-table__progress-value">
                {{ item.readness }} %
              </div>
            </div>
          </div>
        </YTableTd>

        <!-- Дефицит -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.deficit }}
        </YTableTd>

        <!-- Время изготовления 1 шт ч/мин -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.timeToProduction }}
        </YTableTd>

        <!-- СВОЕ кол-во -->
        <YTableTd class="production-task-position-table__td">
          <div class="production-task-position-table__wrapper">
            <YInputNumber
              v-model="item.myQuantity"
              class="production-task-position-table__input minor"
              size="small"
              is-integer
            />
          </div>
        </YTableTd>

        <!-- Время изготовления СВОЕго ч/мин -->
        <YTableTd class="production-task-position-table__td center">
          {{ item.timeToProductionMyQuantity }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalDetal
          :open="state.isShowDetalModal"
          :id="state.selectedEntityId"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          :open="state.isShowProductModal"
          :id="state.selectedEntityId"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          :open="state.isShowCbedModal"
          :id="state.selectedEntityId"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          v-if="state.isShowMetalloworkinOperationModal"
          :metaloworking-id="state.selectedId"
          :key="state.keyModal"
        />

        <ModalOperationPath
          :open="state.isShowAssembleOperationModal"
          :assemble-id="state.selectedId"
          @unmount="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import {
  IProductionTaskPosition,
  IProductionTaskPositionTableEmit,
  IProductionTaskPositionTableProps,
  IProductionTaskPositionWithAction
} from '@/components/Production/interface';
import usePopover from '@/extensions/popover/use-popover';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import TableImage from '@/UI/TableImage.vue';
import { StockOrderType, WorkingItemType } from '@sep-erp-server/zod-shared';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'ProductionTaskPositionTable'
});
const { closePopover, state: statePopover, togglePopover } = usePopover();

const props = defineProps<IProductionTaskPositionTableProps>();
const emit = defineEmits<IProductionTaskPositionTableEmit>();

const state = reactive<{
  items: IProductionTaskPositionWithAction[];
  isShowDetalModal: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowAssembleOperationModal: boolean;
  isShowMetalloworkinOperationModal: boolean;
  selectedEntityId: number | null;
  selectedId: number | null;
  keyModal: number;
}>({
  items: [],
  isShowDetalModal: false,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowAssembleOperationModal: false,
  isShowMetalloworkinOperationModal: false,
  selectedEntityId: null,
  selectedId: null,
  keyModal: 0
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowMetalloworkinOperationModal = false;
  state.selectedEntityId = null;
  state.selectedId = null;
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

const handleOpenOperation = (item: IProductionTaskPositionWithAction): void => {
  state.selectedId = item.id;

  if (item.stockOrderType === StockOrderType.ass) {
    state.isShowAssembleOperationModal = true;
  }

  if (item.stockOrderType === StockOrderType.metall) {
    state.isShowMetalloworkinOperationModal = true;
    state.keyModal++;
  }
};

const handleClickName = (item: IProductionTaskPositionWithAction): void => {
  state.selectedEntityId = item.entityId;
  switch (item.entityType) {
    case WorkingItemType.detal:
      state.isShowDetalModal = true;
      break;
    case WorkingItemType.cbed:
      state.isShowCbedModal = true;
      break;
    case WorkingItemType.product:
      state.isShowProductModal = true;
      break;
  }
};

const init = (): void => {
  state.items = props.items.map(getItemWithAction);
};

const getItemWithAction = (
  item: IProductionTaskPosition
): IProductionTaskPositionWithAction => {
  return {
    ...item,
    popover: [
      {
        value: 'Заказы',
        function: () => {
          emit('unmount-delete', item.id);
        }
      }
    ]
  };
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.production-task-position-table {
  color: var(--black3);
}
.production-task-position-table__head-row {
}

th.production-task-position-table__th {
  line-height: 120%;
  height: 66px;
}
.production-task-position-table__th_draggable {
  width: 50px;
}

.production-task-position-table__th_popover {
  width: 28px;
}

.production-task-position-table__th_number {
  width: 70px;
}

.production-task-position-table__th_image,
.production-task-position-table__th_designation,
.production-task-position-table__th_access-count {
  width: 140px;
}

.production-task-position-table__th_name {
  width: 230px;
}

.production-task-position-table__th_number-order {
  width: 110px;
}

.production-task-position-table__th_data-urgency,
.production-task-position-table__th_date-shipment,
.production-task-position-table__th_ordered,
.production-task-position-table__th_operations,
.production-task-position-table__th_deficit,
.production-task-position-table__th_my-quantity {
  width: 100px;
}

.production-task-position-table__th_planned-by-production-task {
  width: 130px;
}

.production-task-position-table__th_readness,
.production-task-position-table__th_time-to-production {
  width: 120px;
}

.production-task-position-table__row {
}

.production-task-position-table__td {
}

.production-task-position-table__wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}

.production-task-position-table__progress-wrapper {
  display: flex;
  justify-content: space-between;

  width: 7.5ch;
}

.production-task-position-table__progress-value {
}

.production-task-position-table__popover {
}

.production-task-position-table__image {
  --width: 85px;
  --height: 76px;
}

.production-task-position-table__input {
  width: 100%;
}

.production-task-position-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.production-task-position-table__name {
}

.production-task-position-table__state {
  display: flex;
}

.center {
}
.link {
}
</style>
