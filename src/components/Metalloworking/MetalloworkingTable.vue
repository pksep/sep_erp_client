<template>
  <YTable class="metalloworking-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRow class="metalloworking-table__head-row">
        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_checkbox"
        >
          <div class="metalloworking-table__wrapper">
            <YCheckbox
              v-model="state.isTotalSelect"
              class="metalloworking-table__checkbox"
              size="small"
              :disabled="isDisabledTotalCheckbox"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_popover"
        />

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_number"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('number')
          }"
        >
          №
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_image"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('image')
          }"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_designation"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('designation')
          }"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_name"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('name')
          }"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_ordered-by-production"
          :class="{
            'metalloworking-table__th_selected': props.selectedColumns.includes(
              'orderedByProduction'
            )
          }"
        >
          Заказано по ПЗ
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_orderd"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('ordered')
          }"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_data-urgency"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('dateByUrgency')
          }"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_data-shipment"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('dateShipment')
          }"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_workpieces"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('readness')
          }"
        >
          Параметры заготовки
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_material"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('readness')
          }"
        >
          Материал
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_readness"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('readness')
          }"
        >
          Готовность в %
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_time"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('readness')
          }"
        >
          Время на изготовление, ч
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_waste"
          :class="{
            'metalloworking-table__th_selected':
              props.selectedColumns.includes('readness')
          }"
        >
          Отходы (стружка), кг
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="metalloworking-table__search"
        show-history
        placeholder="Поиск по обозначению и наименованию"
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="item.id"
        class="metalloworking-table__row"
        @click="handleSelect(item, !item.isSelected)"
      >
        <!-- checkbox -->
        <YTableTd class="metalloworking-table__td">
          <div class="metalloworking-table__wrapper">
            <YCheckbox
              class="metalloworking-table__checkbox"
              size="small"
              v-model="item.isSelected"
              @change="value => handleSelect(item, value)"
              @click.stop
            />
          </div>
        </YTableTd>

        <!-- Заказы, операции и др. -->
        <YTableTd
          class="metalloworking-table__td"
          @click.stop="togglePopover(item.id, $event)"
        >
          <div class="metalloworking-table__wrapper">
            <YPopover
              class="metalloworking-table__popover"
              tooltip="Заказы, операции и др."
              :is-show="statePopovers.popoverOpen[item.id]"
              :options="item.popovers"
              @close="closePopover(item.id)"
              @click.stop
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd class="metalloworking-table__td center">
          {{ idx + 1 }}
        </YTableTd>

        <!-- Изображения -->
        <YTableTd class="metalloworking-table__td center">
          <img
            v-if="item.image"
            class="metalloworking-table__image"
            :src="PATH_TO_FILE_CDN + item.image"
            :alt="item.name"
          />

          <img
            v-else
            class="metalloworking-table__image"
            src="/src/assets/img/not_fount_img.jpg"
            :alt="item.name"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd class="metalloworking-table__td">
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="metalloworking-table__td link"
          @click.stop="handleClickName(item.entityId)"
        >
          {{ item.name }}
        </YTableTd>

        <!-- Заказано по ПЗ -->
        <YTableTd class="metalloworking-table__td center">
          {{ item.orderedByProduction }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd class="metalloworking-table__td center">
          {{ item.ordered }}
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd class="metalloworking-table__td">
          {{ item.dateByUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="metalloworking-table__td">
          {{ item.dateShipment }}
        </YTableTd>

        <!-- Параметры заготовки -->
        <YTableTd class="metalloworking-table__td center">
          <TableZag :characteristics="item.workpieceParameters" />
        </YTableTd>

        <!-- Материал -->
        <YTableTd class="metalloworking-table__td center">
          {{ item.material }}
        </YTableTd>

        <!-- Готовность в % -->
        <YTableTd class="metalloworking-table__td">
          <div class="metalloworking-table__wrapper">
            <div class="metalloworking-table__progress-wrapper">
              <YCircularProgress
                class="metalloworking-table__progress"
                :percent="item.readness"
              />

              {{ item.readness }}%
            </div>
          </div>
        </YTableTd>

        <!-- Время на изготовление, ч -->
        <YTableTd class="metalloworking-table__td center">
          {{ item.timeToProduction }}
        </YTableTd>

        <!-- Отходы (стружка), кг -->
        <YTableTd class="metalloworking-table__td center">
          {{ item.waste }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalShipmentsToIzed
          v-if="state.isShowOrders"
          :id="state.selectedDetalId"
          :type="PositionItemType.detal"
          :acess="hasAcess"
          :data-testid="`MetalloworkingSclad-PrintControls-ModalShipmentsToIzed${state?.selectedDetalId}`"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedDetalId"
          :open="state.isShowDetal"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          v-if="state.isShowOperations"
          :metaloworkingId="state.selectedMetalloworkingId"
          :acess="hasAcess"
          :data-testid="`MetalloworkingSclad-PrintControls-ModalOperationPathMetaloworking${state?.selectedMetalloworkingId}`"
          @unmount="unmountCloseModal"
        />

        <ModalWorkersForIzd
          :open="state.isShowEdit"
          :type="IzdType.detal"
          :izd="state.selectedDetal"
          :access="hasAcess"
          :data-testid="`MetalloworkingSclad-PrintControls-ModalWorkersForIzd${state?.selectedDetal?.id}`"
          @unmount-close="unmountCloseModal"
          @unmount-update="unmountUpdate"
        />

        <ModalNeedShipmentsToSclad
          :open="state.isShowBelongin"
          :acess="hasAcess"
          :type="IzdType.detal"
          :id="state.selectedDetalId"
          @unmount-close="unmountCloseModal"
        />

        <ModalAttachFileComponent
          v-if="state.isShowDocument"
          v-model="state.selectedDocuments"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import {
  IMetalloworkingExtensionTableItem,
  IMetalloworkingTableEmit,
  IMetalloworkingTableItemWithActions,
  IMetalloworkingTableProps
} from '@/components/Metalloworking/interfaces/interfaces';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalWorkersForIzd from '@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue';
import usePopover from '@/extensions/popover/use-popover';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import {
  IzdType,
  ModelDocuments,
  ModuleInclude,
  PositionItemType
} from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'MetalloworkingTable'
});

const detalStore = useDetalStore();

const props = withDefaults(defineProps<IMetalloworkingTableProps>(), {
  selectedColumns: () => []
});

const emit = defineEmits<IMetalloworkingTableEmit>();

const authStore = useAuthStore();
const { closePopover, togglePopover, state: statePopovers } = usePopover();

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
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
  isShowEdit: boolean;
  isShowBelongin: boolean;
  isShowDocument: boolean;
  selectedDetalId: number | null;
  selectedDetal: {
    id: number;
    name: string;
    designation?: string;
  } | null;
  selectedMetalloworkingId: number | null;
  selectedDocuments: ModelDocuments[];
}>({
  items: [],
  isTotalSelect: false,
  isShowOrders: false,
  isShowEdit: false,
  isShowDetal: false,
  isShowBelongin: false,
  isShowOperations: false,
  isShowDocument: false,
  selectedDetalId: null,
  selectedDetal: null,
  selectedMetalloworkingId: null,
  selectedDocuments: []
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

const unmountCloseModal = (): void => {
  state.isShowOrders = false;
  state.isShowDetal = false;
  state.isShowOperations = false;
  state.isShowEdit = false;
  state.isShowBelongin = false;
  state.isShowDocument = false;
  state.selectedDetalId = null;
  state.selectedDetal = null;
  state.selectedMetalloworkingId = null;
  state.selectedDocuments = [];
};

const unmountUpdate = (detalId: number): void =>
  emit('unmount-update', detalId);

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
          value: 'Операции',
          function: () => {
            state.selectedMetalloworkingId = item.id;
            state.isShowOperations = true;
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
          value: 'Редактирование',
          function: () => {
            state.selectedDetal = {
              id: item.entityId,
              name: item.name,
              designation: item.designation
            };

            state.selectedMetalloworkingId = item.id;

            state.isShowEdit = true;
          }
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
  hyphens: auto;
}
.metalloworking-table__th_checkbox {
  width: 50px;
}

.metalloworking-table__th_popover {
  width: 28px;
}

.metalloworking-table__th_number {
  width: 68px;
}

.metalloworking-table__th_image,
.metalloworking-table__th_designation {
  width: 140px;
}

.metalloworking-table__th_name {
  width: 406px;
}

.metalloworking-table__th_ordered-by-production,
.metalloworking-table__th_orderd,
.metalloworking-table__th_data-urgency,
.metalloworking-table__th_data-shipment {
  width: 100px;
}

.metalloworking-table__th_workpieces {
  width: 220px;
}

.metalloworking-table__th_material,
.metalloworking-table__th_waste {
  width: 120px;
}

.metalloworking-table__th_time {
  width: 130px;
}

.metalloworking-table__th_readness {
  width: 125px;
}

th.metalloworking-table__th_selected {
  background-color: var(--blue21);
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
  background-color: var(--blue15);
}

.metalloworking-table__td {
  --td-vertical-padding: 4px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.metalloworking-table__image {
  width: 85px;
  height: 76px;
  border-radius: 5px;
}

.metalloworking-table__progress-wrapper {
  width: calc(16px + 4.5ch);
  display: flex;
  justify-content: flex-start;
}

.metalloworking-table__popover {
}
</style>
