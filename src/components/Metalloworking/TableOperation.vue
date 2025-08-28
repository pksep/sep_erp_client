<template>
  <YTable class="table-operation-new" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRow class="table-operation-new__head-row">
        <YTableTh
          class="table-operation-new__th table-operation-new__th_checkbox"
          style="display: none"
        >
          <div class="table-operation-new__wrapper">
            <YCheckbox
              v-model="state.isTotalSelect"
              class="table-operation-new__checkbox"
              size="small"
              :disabled="isDisabledTotalCheckbox"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_popover"
        />

        <YTableTh
          class="table-operation-new__th table-operation-new__th_number"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('number')
          }"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_create-mark"
        >
          Создать отметку
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_image"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('image')
          }"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_designation"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('designation')
          }"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_name"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('name')
          }"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_count"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('count')
          }"
        >
          Кол-во, шт
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_date-urgency"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('dateUrgency')
          }"
        >
          Дата по срочности
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_date-shipment"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('dateShipment')
          }"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_patametrs"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('parametrs')
          }"
        >
          Параметры заготовки
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_workpiece"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('workpiece')
          }"
        >
          Заготовка
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_operations"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('operations')
          }"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_prev-operation"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('prevOperation')
          }"
        >
          Предыдущая операция
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_status"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('status')
          }"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_complited"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('complited')
          }"
        >
          Сделано, шт
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_remaining"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('remaining')
          }"
        >
          Осталось, шт
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_standart-time"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('standartTime')
          }"
        >
          Норма времени <br />
          ч/мин
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_date-exexcution"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('dataExecution')
          }"
        >
          Дата исполнения
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_executer"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('executer')
          }"
        >
          Исполнитель
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_worked"
          :class="{
            'table-operation-new__th_selected': selectedColumns.has('worked')
          }"
        >
          Отработано <br />
          ч/мин
        </YTableTh>

        <YTableTh
          class="table-operation-new__th table-operation-new__th_next-operation"
          :class="{
            'table-operation-new__th_selected':
              selectedColumns.has('nextOperation')
          }"
        >
          Следущая операция
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="table-operation-new__search"
        placeholder="Поиск по обозначению, наименованию и заготовке"
        show-history
        @enter="unmounSerach"
        @choosed="unmounSerach"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in state.items"
        :key="item.id"
        class="table-operation-new__row"
        @click="handleSelect(item, !item.isSelected)"
      >
        <!-- Checkbox -->
        <YTableTd class="table-operation-new__td" style="display: none">
          <div class="table-operation-new__wrapper">
            <YCheckbox
              v-model="item.isSelected"
              class="table-operation-new__checkbox"
              size="small"
              @change="value => handleSelect(item, value)"
              @click.stop
            />
          </div>
        </YTableTd>

        <!-- Выбор действий -->
        <YTableTd
          class="table-operation-new__td"
          @click.stop="togglePopover(idx, $event)"
        >
          <div class="table-operation-new__wrapper">
            <YPopover
              class="table-operation-new__popover"
              tooltip="Примечание и др."
              :is-show="statePopover.popoverOpen[idx]"
              :options="item.popover"
              @close="closePopover(idx)"
              @click.stop="togglePopover(idx, $event)"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd class="table-operation-new__td center">
          {{ idx + 1 }}
        </YTableTd>

        <!-- Создать отметку -->
        <YTableTd
          class="table-operation-new__td"
          @click.stop="handleClickCreateMark(item)"
        >
          <div class="table-operation-new__wrapper">
            <YButton class="table-operation-new__button" type="ghost">
              <YIcon
                class="table-operation-new__icon"
                name="open-document"
                width="16"
                height="16"
              />
            </YButton>
          </div>
        </YTableTd>

        <!-- Изображение -->
        <YTableTd class="table-operation-new__td">
          <div class="table-operation-new__wrapper">
            <img
              v-if="item.image"
              :src="PATH_TO_FILE_CDN + item.image"
              :alt="item.name"
              class="table-operation-new__image"
            />

            <img
              v-else
              src="@/assets/img/not_fount_img.jpg"
              :alt="item.name"
              class="table-operation-new__image"
            />
          </div>
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd class="table-operation-new__td">
          {{ item.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="table-operation-new__td link"
          @click.stop="handleClickName(item.detalId)"
        >
          <div class="table-operation-new__name-wrapper">
            <div class="table-operation-new__name">
              {{ item.name }}
            </div>

            <div class="table-operation-new__icons">
              <DiscontinuedIcon v-if="item.discontinued" />
              <AlertTriangle v-if="item.attention" :text="item.descriptions" />
            </div>
          </div>
        </YTableTd>

        <!-- Кол-во, шт -->
        <YTableTd class="table-operation-new__td center">
          {{ item.count }}
        </YTableTd>

        <!-- Дата по срочности -->
        <YTableTd class="table-operation-new__td">
          {{ item.dateUrgency }}
        </YTableTd>

        <!-- Дата плановой отгрузки -->
        <YTableTd class="table-operation-new__td">
          {{ item.dateShipment }}
        </YTableTd>

        <!-- Параметры заготовки -->
        <YTableTd
          class="table-operation-new__td table-operation-new__td_parametrs"
        >
          <TableZag :characteristics="item.parametrs" />
        </YTableTd>

        <!-- Заготовка -->
        <YTableTd class="table-operation-new__td">
          {{ item.workpiece }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd
          class="table-operation-new__td center link"
          @click.stop="handleClickOperation(item.id)"
        >
          {{ item.operations }}
        </YTableTd>

        <!-- Предыдущая операция -->
        <YTableTd
          v-if="item.prevOperation"
          class="table-operation-new__td table-operation-new__td-operation table-operation-new__td_prev-operation"
          :class="{
            'table-operation-new__td-operation_in-work':
              item?.prevOperation?.complited,
            'table-operation-new__td-operation_complited':
              item?.prevOperation?.complited >= item.prevOperation.total
          }"
          @click.stop="handleClickNewOperation(item.prevOperation)"
        >
          <div class="table-operation-new__operation">
            <div class="table-operation-new__label link">
              {{ item.prevOperation.name }}
            </div>

            <div class="table-operation-new__operation-count">
              {{ item.prevOperation.complited }} /
              {{ item.prevOperation.total }}
            </div>
          </div>
        </YTableTd>

        <YTableTd
          v-else
          class="table-operation-new__td table-operation-new__td-operation table-operation-new__td_prev-operation"
        >
          Нет
        </YTableTd>
        <!-- Статус -->
        <YTableTd class="table-operation-new__td">
          <YBadges
            class="table-operation-new__budges"
            disabled
            :text="item.status"
            :type="item.statusBadgesType"
          />
        </YTableTd>

        <!-- Сделано, шт -->
        <YTableTd class="table-operation-new__td center">
          {{ item.complited }}
        </YTableTd>

        <!-- Осталось, шт -->
        <YTableTd class="table-operation-new__td center">
          {{ item.remaining }}
        </YTableTd>

        <!-- Норма времени -->
        <YTableTd class="table-operation-new__td center">
          {{ item.standartTime }}
        </YTableTd>

        <!-- Дата исполнения -->
        <YTableTd class="table-operation-new__td">
          {{ item.dataExecution }}
        </YTableTd>

        <!-- Исполнитель -->
        <YTableTd class="table-operation-new__td center">
          {{ item.executer }}
        </YTableTd>

        <!-- Отработано, н.ч. -->
        <YTableTd class="table-operation-new__td center">
          {{ item.worked }}
        </YTableTd>

        <!-- Следущая операция -->
        <YTableTd
          v-if="item.nextOperation"
          class="table-operation-new__td table-operation-new__td-operation table-operation-new__td_next-operation"
          :class="{
            'table-operation-new__td-operation_in-work':
              item?.nextOperation?.complited,
            'table-operation-new__td-operation_complited':
              item?.nextOperation?.complited >= item.nextOperation.total
          }"
          @click.stop="handleClickNewOperation(item.nextOperation)"
        >
          <div class="table-operation-new__operation">
            <div class="table-operation-new__label link">
              {{ item.nextOperation.name }}
            </div>

            <div class="table-operation-new__operation-count">
              {{ item.nextOperation.complited }} /
              {{ item.nextOperation.total }}
            </div>
          </div>
        </YTableTd>

        <YTableTd
          v-else
          class="table-operation-new__td table-operation-new__td-operation table-operation-new__td_next-operation"
        >
          Нет
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalDetal
          v-if="state.isShowDetalModal"
          :id="state.selectedDetalId"
          @unmount="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          v-if="state.isShowOperationPathModal"
          :metaloworkingId="state.selectedMetalloworkingId"
          :key="state.keyModal"
          @unmount="unmountCloseModal"
        />

        <ModalAttachFileComponent
          :open="state.isShowDocumentModal"
          v-model="state.selectedDocuments"
          @close="unmountCloseModal"
        />

        <ModalDescription
          :open="state.isShowDescription"
          :parametrs="state.selectedDescription"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          v-if="state.isShowOrderModal"
          :key="state.keyModal"
          :id="state.selectedShipmentId"
          :type="EntityTypes.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :open="state.isShowBelongingModal"
          :id="state.selectedDetalId"
          :type="IzdType.detal"
          :acess="hasAcess"
          @unmount-close="unmountCloseModal"
        />

        <ModalMark
          v-if="state.isShowMarkModal"
          :id="state.selectedMetalloworkingId"
          :operation-id="state.selecteOperationId"
          :t-operation-id="state.selecteTypeOperationId"
          :key="state.keyModal"
          :type-izd="ProductionOperationType.metalworking"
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
  IMetalloworkingTableOperationItemExtenasion,
  IMetalloworkingTableOperationItemWithAction,
  IMetalloworkinTableOperationEmit,
  IMetalloworkinTableOperationProps,
  IShortOperationItem
} from '@/components/Metalloworking/interfaces/interfaces';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import { useAuthStore } from '@/stores/auth';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import {
  EntityTypes,
  IzdType,
  ModelDocuments,
  openInNewTab,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import { useRouter } from 'vue-router';

defineOptions({
  name: 'TableOperationNew'
});

const authStore = useAuthStore();
const router = useRouter();
const { closePopover, state: statePopover, togglePopover } = usePopover();

const props = withDefaults(defineProps<IMetalloworkinTableOperationProps>(), {
  selectedColumns: () => new Set()
});
const emit = defineEmits<IMetalloworkinTableOperationEmit>();

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
);

const isDisabledTotalCheckbox = computed(() => state.items.length === 0);

const hasAcess = computed(() =>
  authStore.hasRoleAccess('metalloworking', 'changeEverything')
);

const state = reactive<{
  isShowDetalModal: boolean;
  isShowOperationPathModal: boolean;
  isShowDocumentModal: boolean;
  isShowBelongingModal: boolean;
  isShowOrderModal: boolean;
  isShowDescription: boolean;
  isShowMarkModal: boolean;
  isTotalSelect: boolean;
  items: IMetalloworkingTableOperationItemWithAction[];
  keyModal: number;
  selectedDetalId: number | null;
  selectedMetalloworkingId: number | null;
  selectedDescription: string;
  selectedDocuments: ModelDocuments[];
  selectedShipmentId: number | null;
  selecteOperationId: number | null;
  selecteTypeOperationId: number | null;
}>({
  isShowDetalModal: false,
  isShowOperationPathModal: false,
  isShowDocumentModal: false,
  isShowBelongingModal: false,
  isShowOrderModal: false,
  isShowDescription: false,
  isShowMarkModal: false,
  isTotalSelect: false,
  items: [],
  keyModal: 0,
  selectedDetalId: null,
  selectedShipmentId: null,
  selectedDocuments: [],
  selectedMetalloworkingId: null,
  selectedDescription: '',
  selecteOperationId: null,
  selecteTypeOperationId: null
});

const unmountSelect = (): void => emit('unmount-select', selectedIds.value);

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

const unmounSerach = (value: string): void => emit('unmount-search', value);

const unmountCloseModal = (): void => {
  state.isShowDetalModal = false;
  state.isShowOperationPathModal = false;
  state.isShowDocumentModal = false;
  state.isShowBelongingModal = false;
  state.isShowOrderModal = false;
  state.isShowDescription = false;
  state.isShowMarkModal = false;
  state.selectedDetalId = null;
  state.selectedMetalloworkingId = null;
  state.selectedShipmentId = null;
  state.selectedDocuments = [];
  state.selectedDescription = '';
  state.selecteOperationId = null;
  state.selecteTypeOperationId = null;
  state.keyModal = 0;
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

const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.items.forEach(item => {
    item.isSelected = isSelected;
  });

  unmountSelect();
};

const handleSelect = (
  item: IMetalloworkingTableOperationItemWithAction,
  isSelected: boolean
): void => {
  item.isSelected = isSelected;

  checkAndSetTotalCheckbox();

  unmountSelect();
};

const handleClickName = (detalId: number): void => {
  state.selectedDetalId = detalId;
  state.isShowDetalModal = true;
};

const handleClickOperation = (metalloworkingId: number): void => {
  state.selectedMetalloworkingId = metalloworkingId;
  state.isShowOperationPathModal = true;
  state.keyModal++;
};

/**
 * Обрабатывает клик на предыдущию и следующую операцию
 */
const handleClickNewOperation = (operation: IShortOperationItem): void => {
  const route = router.resolve({
    name: 'operation-metall',
    params: {
      operationId: operation.tOperationId,
      operationName: operation.name
    }
  });
  openInNewTab(route.fullPath);
};

const handleClickCreateMark = (
  item: IMetalloworkingTableOperationItemWithAction
): void => {
  state.selectedMetalloworkingId = item.id;
  state.selecteOperationId = item.currentId;
  state.selecteTypeOperationId = item.currentTypeId;
  state.keyModal++;
  state.isShowMarkModal = true;
};

const checkAndSetTotalCheckbox = (): void => {
  let isSelected = state.items.length === 0 ? false : true;

  if (isSelected) isSelected = state.items.every(item => item.isSelected);

  state.isTotalSelect = isSelected;
};

const getItemWithAction = (
  item: IMetalloworkingTableOperationItemExtenasion
): IMetalloworkingTableOperationItemWithAction => {
  return {
    ...item,
    isSelected: false,
    popover: [
      {
        value: 'Заказ',
        function: () => {
          state.selectedShipmentId = item.detalId;
          state.isShowOrderModal = true;
          state.keyModal++;
        }
      },

      {
        value: 'Принадлженость',
        function: () => {
          state.selectedDetalId = item.detalId;
          state.isShowBelongingModal = true;
        }
      },

      {
        value: 'Документы',
        function: () => {
          state.selectedDocuments = item.documents;
          state.isShowDocumentModal = true;
        }
      },

      {
        value: 'Примечание',
        function: () => {
          state.selectedDescription = item.descriptions;
          state.isShowDescription = true;
        }
      }
    ]
  };
};

const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.items = props.items.map(item => getItemWithAction(item));

  state.items.forEach(item => {
    item.isSelected = oldSelectedIds.includes(item.id);
  });

  checkAndSetTotalCheckbox();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.table-operation-new {
  color: var(--black3);
}

th.table-operation-new__th {
  --th-horizontal-padding: 3px;
  line-height: 120%;
  height: 80px;
}
.table-operation-new__th_checkbox {
  width: 50px;
}

.table-operation-new__th_popover {
  width: 28px;
}

.table-operation-new__th_number {
  width: 68px;
}

.table-operation-new__th_create-mark {
  width: 80px;
}

.table-operation-new__th_image,
.table-operation-new__th_designation {
  width: 140px;
}

.table-operation-new__th_name {
  width: 300px;
}

.table-operation-new__th_count,
.table-operation-new__th_date-urgency,
.table-operation-new__th_date-shipment,
.table-operation-new__th_complited,
.table-operation-new__th_remaining,
.table-operation-new__th_standart-time {
  width: 100px;
}

.table-operation-new__th_patametrs {
  width: 270px;
}

.table-operation-new__th_workpiece,
.table-operation-new__th_executer,
.table-operation-new__th_next-operation {
  width: 150px;
}

.table-operation-new__th_operations {
  width: 90px;
}

.table-operation-new__th_prev-operation {
  width: 115px;
}

.table-operation-new__th_status {
  width: 110px;
}

.table-operation-new__th_date-exexcution,
.table-operation-new__th_worked {
  width: 110px;
}

.table-operation-new__wrapper {
  display: flex;
  justify-content: center;
}

.table-operation-new__search {
  max-width: 580px;
}

.table-operation-new__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-operation-new__td_next-operation,
.table-operation-new__td_prev-operation {
  text-align: center;
}

.table-operation-new__td-operation {
  background-color: var(--orange11);
}

.table-operation-new__td-operation_in-work {
  background-color: var(--blue10);
}

.table-operation-new__td-operation_complited {
  background-color: var(--green1);
}

.table-operation-new__td_prev-operation {
}

.table-operation-new__td_next-operation {
}

.table-operation-new__td_parametrs {
  --td-vertical-padding: 8px;
}

.table-operation-new__row .table-operation-new__td:nth-child(2) {
  border-left: 0.5px solid transparent;
}

.table-operation-new__image {
  width: 85px;
  height: 76px;
}

.table-operation-new__operation {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.table-operation-new__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.table-operation-new__icons {
  display: flex;
}

th.table-operation-new__th_selected {
  background-color: var(--blue21);
}

button.table-operation-new__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;

  background-color: var(--blue15);
}

.table-operation-new__icon {
  color: var(--blue1);
}
</style>
