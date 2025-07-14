<template>
  <YTable class="table-complect" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRow class="table-complect__head-row">
        <YTableTh
          class="table-complect__th table-complect__th_popover"
          rowspan="2"
        />

        <YTableTh
          class="table-complect__th table-complect__th_number"
          rowspan="2"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_image"
          rowspan="2"
        >
          Изображениу
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_designation"
          rowspan="2"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_name"
          rowspan="2"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_ordered"
          rowspan="2"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_date-urgency"
          rowspan="2"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_date-shipment"
          rowspan="2"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_operation"
          rowspan="2"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_status"
          rowspan="2"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_deficit"
          rowspan="2"
        >
          Дефициты
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_readness"
          rowspan="2"
        >
          <YTooltip
            class="table-complect__tooltip"
            hint="Уровень готовности к комплектации"
            position="top-left"
            >Уровень готовности к...</YTooltip
          >
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_complited"
          rowspan="2"
        >
          Сдеално, шт
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_remaining"
          rowspan="2"
        >
          Осталось, шт
        </YTableTh>

        <YTableTh
          class="table-complect__th table-complect__th_popover"
          rowspan="2"
        />

        <YTableTh
          class="table-complect__th table-complect__th_kits"
          colspan="3"
        >
          Наборы
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow class="table-complect__head-row">
        <YTableTh class="table-complect__th table-complect__th_date-complite">
          Дата исполнения
        </YTableTh>

        <YTableTh class="table-complect__th table-complect__th_coun-complite">
          Кол-во, собрано
        </YTableTh>

        <YTableTh class="table-complect__th table-complect__th_executor">
          Исполнитель
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow class="table-complect__head-row">
        <YTableTh
          colspan="18"
          class="table-complect__th table-complect__th_search"
        >
          <YSearch
            class="table-complect__search"
            show-history
            placeholder="Поиск по обозначению и наименованию"
            @choosed="unmountSearch"
            @enter="unmountSearch"
          />
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="(item, idx) in state.items" :key="item.id">
        <YTableRow class="table-complect__row table-complect__row_cbed">
          <!-- Заказы, операции и др. -->
          <YTableTd
            class="table-complect__td"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
            @click.stop="toggleShipmentPopover(item.id)"
          >
            <div class="table-complect__wrapper">
              <YPopover
                class="table-complect__popover"
                :is-show="stateShipmentPopover.popoverOpen[item.id]"
                :options="item.shipmentPopover"
                @close="closeShipmentPopover"
                @click.stop="toggleShipmentPopover(item.id)"
              />
            </div>
          </YTableTd>

          <!-- № -->
          <YTableTd
            class="table-complect__td center"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Изображение -->
          <YTableTd
            class="table-complect__td"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            <div class="table-complect__wrapper">
              <img
                v-if="item.image"
                :src="PATH_TO_FILE_CDN + item.image"
                :alt="item.name"
                class="table-complect__image"
              />
              <img
                v-else
                src="@/assets/img/not_fount_img.jpg"
                :alt="item.name"
                class="table-complect__image"
              />
            </div>
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="table-complect__td"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="table-complect__td link"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
            @click.stop="handleClickName(item.entityId)"
          >
            {{ item.name }}
          </YTableTd>

          <!-- Заказано -->
          <YTableTd
            class="table-complect__td center"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.ordred }}
          </YTableTd>

          <!-- Дата по срочности -->
          <YTableTd
            class="table-complect__td center"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.dateUrgency }}
          </YTableTd>

          <!-- Дата плановой отгрузки -->
          <YTableTd
            class="table-complect__td center"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.dataShipment }}
          </YTableTd>

          <!-- Операции -->
          <YTableTd
            class="table-complect__td center"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.operations }}
          </YTableTd>

          <!-- Статус -->
          <YTableTd
            class="table-complect__td center"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            <div class="table-complect__wrapper">
              <div class="table-complect__percent-wrapper">
                <YCircularProgress
                  class="table-complect__progress"
                  :percent="item.status"
                />

                {{ item.status }}%
              </div>
            </div>
          </YTableTd>

          <!-- Дефициты -->
          <YTableTd
            class="table-complect__td center"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.deficits }}
          </YTableTd>

          <!-- Уровень готовности к комплектации -->
          <YTableTd
            class="table-complect__td center"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            <div class="table-complect__wrapper">
              <div class="table-complect__percent-wrapper">
                <YCircularProgress
                  class="table-complect__progress"
                  :percent="item.readness"
                />

                {{ item.readness }}%
              </div>
            </div>
          </YTableTd>

          <!-- Сделано, шт -->
          <YTableTd
            class="table-complect__td center"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.complited }}
          </YTableTd>

          <!-- Осталось, шт -->
          <YTableTd
            class="table-complect__td center"
            :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
          >
            {{ item.complited }}
          </YTableTd>
        </YTableRow>

        <!-- Наборы -->
        <template v-if="item.kits.length">
          <YTableRow
            v-for="(kit, idx) in item.kits"
            :key="idx"
            class="table-complect__row table-complect__row_kit"
            :class="{
              'table-complect__row_danger': !kit.isActualSpecification
            }"
          >
            <!-- Примечание и др. -->
            <YTableTd
              class="table-complect__td center"
              :rowspan="item.kits?.length ? item?.kits?.length + 1 : 2"
              @click.stop="toggleKitPopover(item.id)"
            >
              <div class="table-complect__wrapper">
                <YPopover
                  class="table-complect__popover"
                  :is-show="stateKitPopover.popoverOpen[item.id]"
                  :options="kit.kitPopover"
                  @close="closeKitPopover"
                  @click.stop="toggleKitPopover(item.id)"
                />
              </div>
            </YTableTd>

            <!-- Дата исполнения -->
            <YTableTd class="table-complect__td center">
              {{ kit.dataExecute }}
            </YTableTd>

            <!-- Кол-во, собрано -->
            <YTableTd class="table-complect__td center">
              {{ kit.count }}
            </YTableTd>

            <!-- Исполнитель -->
            <YTableTd class="table-complect__td">
              {{ kit.executer }}
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow class="table-complect__row table-complect__row_kit">
            <YTableTd class="table-complect__td center" colspan="4">
              Нет собранных наборов
            </YTableTd>
          </YTableRow>
        </template>
      </template>

      <Teleport to="body">
        <ModalCbed
          v-if="state.isShowCbed"
          :id="state.selectedId"
          :key="state.keyModal"
          :data-testid="`TableComplect-TableComplect-ModalCbed${state.keyModal}`"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          v-if="state.isShowProduct"
          :id="state.selectedId"
          :key="state.keyModal"
          :data-testid="`TableComplect-TableComplect-ModalProduct${state.keyModal}`"
          @unmount="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          v-if="state.isShowOrders"
          :key="state.keyModal"
          :id="state.selectedId"
          :type="PositionItemType[props.type]"
        />

        <ModalDescription
          :open="state.isShowDescription"
          :parametrs="state.selectedDescription"
          @unmount-close="unmountCloseModal"
        />

        <ModalHistoryAction
          :open="state.isShowHistory"
          :entity-id="state.selectedId"
          :type="ActionEntityTypes.assembly_kit"
          :name="[]"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :open="state.isShowOperation"
          :assembleId="state?.selectedId"
          @unmount-close="unmountCloseModal"
        />

        <ModalDeficitForObject
          v-if="state.isShowDeficit"
          :assemblyIdProps="state.selectedId"
          :key="state.keyModal"
          :prev-izd="[]"
          @unmount="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import {
  ITableComplectEmit,
  ITableComplectItem,
  ITableComplectItemWithAction,
  ITableComplectKitWithAction,
  ITableComplectNewProps
} from '@/components/Sclad/Complect/interfaces/interfaces';
import ModalDeficitForObject from '@/components/Sclad/Complect/ModalDeficitForObject.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import ModalDescription from '@/UI/ModalDescription.vue';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import {
  ActionEntityTypes,
  IzdType,
  PositionItemType
} from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'TableComplectNew'
});

const {
  closePopover: closeShipmentPopover,
  state: stateShipmentPopover,
  togglePopover: toggleShipmentPopover
} = usePopover();

const {
  closePopover: closeKitPopover,
  state: stateKitPopover,
  togglePopover: toggleKitPopover
} = usePopover();

const props = defineProps<ITableComplectNewProps>();
const emit = defineEmits<ITableComplectEmit>();

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelecte).map(item => item.id)
);

const state = reactive<{
  isShowCbed: boolean;
  isShowProduct: boolean;
  isShowOrders: boolean;
  isShowDescription: boolean;
  isShowHistory: boolean;
  isShowOperation: boolean;
  isShowDeficit: boolean;
  items: ITableComplectItemWithAction[];
  selectedId: number | null;
  selectedDescription: string;
  keyModal: number;
}>({
  isShowCbed: false,
  isShowProduct: false,
  isShowOrders: false,
  isShowDescription: false,
  isShowHistory: false,
  isShowOperation: false,
  isShowDeficit: false,
  selectedDescription: '',
  items: [],
  selectedId: null,
  keyModal: 0
});

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);
const unmountSearch = (value: string): void => emit('unmount-search', value);

const unmountCloseModal = (): void => {
  state.isShowOperation = false;
  state.isShowCbed = false;
  state.isShowProduct = false;
  state.isShowOrders = false;
  state.isShowDescription = false;
  state.isShowHistory = false;
  state.isShowDeficit = false;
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

const handleClickName = (id: number): void => {
  state.selectedId = id;
  state.keyModal++;
  switch (props.type) {
    case IzdType.cbed:
      state.isShowCbed = true;
      break;

    case IzdType.product:
      state.isShowProduct = true;
      break;
  }
};

const getItemsWithAction = (
  item: ITableComplectItem
): ITableComplectItemWithAction => {
  const kits = item.kits;
  let kitWithAction: ITableComplectKitWithAction[] = [];
  if (kits)
    kitWithAction = kits.map(kit => ({
      ...kit,
      kitPopover: [
        {
          value: 'Примечание',
          function: () => {
            state.selectedDescription = kit.description || '';
            state.isShowDescription = true;
          }
        },

        {
          value: 'История изменения',
          function: () => {
            state.selectedId = kit.id;
            state.isShowHistory = true;
          }
        }
      ]
    }));

  return {
    ...item,
    isSelecte: false,
    shipmentPopover: [
      {
        value: 'Заказы',
        function: () => {
          state.keyModal++;
          state.isShowOrders = true;
          state.selectedId = item.entityId;
        }
      },

      {
        value: 'Операции',
        function: () => {
          state.isShowOperation = true;
          state.selectedId = item.id;
        }
      },

      {
        value: 'Дефициты',
        function: () => {
          state.isShowDeficit = true;
          state.selectedId = item.id;
        }
      }
    ],
    kits: kitWithAction
  };
};

const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.items = props.items.map(item => getItemsWithAction(item));

  state.items.forEach(item => {
    item.isSelecte = oldSelectedIds.includes(item.id);
  });
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.table-complect {
  min-height: 210px;
}
.table-complect__head-row {
}

.table-complect__head-row:nth-child(2) > *:first-child {
  border-left: 0.5px solid var(--border-grey);
}

.table-complect__head-row:nth-child(2) > * {
  height: 50px;
}

th.table-complect__th {
  line-height: 120%;
  --th-vertical-padding: 7px;
  --th-horizontal-padding: 5px;
}
.table-complect__th_checkbox {
  width: 50px;
}

.table-complect__th_popover {
  width: 28px;
}

.table-complect__th_number {
  width: 68px;
}

.table-complect__th_image,
.table-complect__th_designation {
  width: 140px;
}

.table-complect__th_name {
  width: 356px;
}

.table-complect__th_ordered,
.table-complect__th_date-urgency,
.table-complect__th_date-shipment {
  width: 100px;
}

.table-complect__th_operation {
  width: 95px;
}

.table-complect__th_status,
.table-complect__th_deficit,
.table-complect__th_complited,
.table-complect__th_remaining {
  width: 88px;
}

.table-complect__th_readness {
  width: 125px;
}

.table-complect .table-complect__th_search {
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 5px;

  background-color: var(--white);
}

.table-complect__th_date-complite {
  width: 100px;
}

.table-complect__th_coun-complite {
  width: 90px;
}

.table-complect__th_executor {
  width: 150px;
}

.table-complect__th_kits {
  width: 340px;
}

.table-complect__wrapper {
  display: flex;
  justify-content: center;
}

.table-complect__checkbox {
}

.table-complect .table-complect__tooltip {
  width: initial;
}

.table-complect__search {
  max-width: 580px;
}

.table-complect__row {
}

.table-complect__row_cbed {
}

.table-complect__row_kit:nth-child(2) > * {
  border-top: none;
}

.table-complect__row_kit > *:first-child {
  border-left: 0.5px solid var(--border-grey);
}

.table-complect__td {
}

.table-complect__popover {
}

.table-complect__percent-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 6.5ch;
  gap: 5px;
}

.table-complect__progress {
}

.table-complect__image {
  width: 85px;
  height: 76px;
  border-radius: 5px;
}

.table-complect__row_danger > td {
  background-color: var(--red3);
}
</style>
