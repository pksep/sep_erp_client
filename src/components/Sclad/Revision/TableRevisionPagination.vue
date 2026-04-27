<template>
  <div
    class="revision__table"
    :data-testid="`${props.dataTestid}-Table-Wrapper`"
  >
    <h4 :data-testid="`${props.dataTestid}-Table-Title`">
      {{ $tt('revision.table.quantity') }}: {{ props.totalCount }}
    </h4>
    <YTable
      class="revision__table-pagination"
      :column-count="countColumn"
      :data-testid="`${props.dataTestid}-Table`"
      @unmount-scroll="callPagination"
    >
      <template #colspan>
        <col
          v-if="
            state.revisionTableItems.header[0].include.includes(
              props.typeObject
            ) || state.revisionTableItems.header[0].include.length === 0
          "
          style="width: 130px"
        />
        <col
          v-if="
            state.revisionTableItems.header[1].include.includes(
              props.typeObject
            ) || state.revisionTableItems.header[1].include.length === 0
          "
          style="width: 115px"
        />
        <col />
        <col style="width: 80px" />
        <col style="width: 115px" />
      </template>

      <template #head>
        <YTableRow data-testid="TableRevisionPagination-TableRow-Columns">
          <template
            v-for="(item, i) in state.revisionTableItems.header"
            :key="item.label"
          >
            <YTableTh
              v-if="
                item.include.includes(props.typeObject) ||
                item.include.length === 0
              "
              :class="`${transformToClasses(item.label, ['revision', 'table'])}`"
              :colspan="state.revisionTableItems.header.length - i <= 1 ? 2 : 1"
              :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
              :data-tour-id="getRevisionTableHeaderTourId(item.label)"
              :rowspan="state.revisionTableItems.header.length - i >= 2 ? 2 : 1"
            >
              {{ $tt(item.label) }}
            </YTableTh>
          </template>
        </YTableRow>

        <YTableRow data-testid="TableRevisionPagination-TableRow-Header">
          <YTableTh
            class="revision__table-pagination-current blue"
            data-testid="TableRevisionPagination-TableHead-current"
            data-tour-id="TableRevisionPagination-Thead-Current"
            scope="col"
          >
            {{ $tt('revision.table.current') }}
          </YTableTh>
          <YTableTh
            class="revision__table-pagination-actual blue"
            data-testid="TableRevisionPagination-TableHead-actual"
            data-tour-id="TableRevisionPagination-Thead-Actual"
            scope="col"
          >
            {{ $tt('revision.table.actual') }}
          </YTableTh>
        </YTableRow>
      </template>

      <template #search>
        <YSearch
          v-model="state.searchString"
          data-testid="TableRevisionPagination-SearchInput"
          data-tour-id="TableRevisionPagination-Search"
          show-history
          :placeholder="props.searchStringPlaceholder"
          @enter="keySearch"
        />
      </template>

      <template #body>
        <template v-if="state.loader">
          <YTableRow v-for="l in 25" :key="l" class="revision__row">
            <YTableTd v-for="i in countColumn" :key="i" class="revision__td">
              <YSkeleton class="revision__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            v-for="item in state.items"
            :key="item.id"
            class="td-row"
            :data-testid="`TableRevisionPagination-TableRow-Item${item.id}`"
            :type="state.activeElements.has(item.id) && 'selected'"
            @click="clickItem(item)"
            @dblclick="setObjectDblClick(item)"
          >
            <YTableTd
              v-if="
                state.revisionTableItems.header[0].include.includes(
                  props.typeObject
                ) || state.revisionTableItems.header[0].include.length === 0
              "
              data-testid="TableRevisionPagination-TableData-FactoryNumber"
            >
              {{ item.articl || item.designation }}
            </YTableTd>

            <YTableTd
              v-if="
                state.revisionTableItems.header[1].include.includes(
                  props.typeObject
                ) || state.revisionTableItems.header[1].include.length === 0
              "
              data-testid="TableRevisionPagination-TableData-Designation"
            >
              {{ item?.designation }}
            </YTableTd>

            <YTableTd
              v-if="
                state.revisionTableItems.header[2].include.includes(
                  props.typeObject
                ) || state.revisionTableItems.header[2].include.length === 0
              "
              class="table__revision-table-td__name"
              data-testid="TableRevisionPagination-TableData-Name"
            >
              {{ item.name }}
              <AlertTriangle v-if="item?.attention" :text="item?.description" />
              <DiscontinuedIcon v-if="item.discontinued" />
            </YTableTd>

            <YTableTd
              class="center"
              data-testid="TableRevisionPagination-TableData-Current"
            >
              {{ item.quantity }}
            </YTableTd>

            <YTableTd
              class="center"
              data-testid="TableRevisionPagination-TableData-Actual"
            >
              <YInputNumber
                class="table-input"
                size="small"
                is-integer
                :min="0"
                :model-value="item.modalQuantity"
                @click.stop="clickInput(item)"
                @focused.stop="clickItem(item)"
                @keyup.enter.stop.prevent="
                  updateQuantity(item, item.modalQuantity)
                "
                @update:model-value="value => setValue(item, value)"
              />
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow v-if="state.isPaginating" class="revision__row">
          <YTableTd v-for="i in countColumn" :key="i" class="revision__td">
            <YSkeleton class="revision__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <ModalConfirm
      :is-reset-focus="false"
      :open="state.openDialog"
      @unmount-close="closeConfirmModal"
      @unmount-confirm="unmountPrompt"
      @unmount-end-animation="clearConfirmFlag"
    >
      <template #title>
        {{ $tt('revision.dialog.title') }}
      </template>

      <template #default>
        {{ $tt('revision.dialog.subtitle') }} {{ state.tempQuantity }}?
      </template>
    </ModalConfirm>
  </div>
</template>
<script setup lang="ts">
import {
  reactive,
  onMounted,
  computed,
  watch,
  defineAsyncComponent
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useScladStore } from '@/stores/sclad';
import { handleScroll } from '@/utils/pagination';
import { useMaterialStore } from '@/stores/material';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useDetalStore } from '@/stores/detal';
import { useRoute } from 'vue-router';
import { showMessage, toPascalCase } from '@/utils';
import { $tt, transformToClasses } from '@/utils/translate';
import { revisionTableItems } from './revision-items';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { RevisionEntityTypes, GetRemainsDtoZodType } from '@pksep/zod-shared';
import type {
  ITableRevisionPaginationProps,
  IRevisionEmits
} from '@/components/Sclad/Revision/interfaces/interfaces';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { useInstrumentStore } from '@/stores/instrument';
import { useEquipmentStore } from '@/stores/equipment';
import { useInventaryStore } from '@/stores/inventary';

const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

const route = useRoute();

const getRevisionTableHeaderTourId = (label: string) => {
  switch (label) {
    case 'revision.table.factoryNumber':
      return 'TableRevisionPagination-Thead-RevisionTableFactoryNumber';
    case 'revision.table.designation':
      return 'TableRevisionPagination-Thead-RevisionTableDesignation';
    case 'revision.table.name':
      return 'TableRevisionPagination-Thead-RevisionTableName';
    default:
      return `TableRevisionPagination-Thead-${toPascalCase(label)}`;
  }
};

const detalStore = useDetalStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();
const instrumentStore = useInstrumentStore();
const equipmentStore = useEquipmentStore();
const inventaryStore = useInventaryStore();
const authStore = useAuthStore();
const scladStore = useScladStore();
const props = withDefaults(defineProps<ITableRevisionPaginationProps>(), {
  totalCount: 0,
  items: () => [],
  isTypeChanged: true
});
const emit = defineEmits<IRevisionEmits>();

const state = reactive({
  isScrolling: false,
  openDialog: false,
  isConfirmingQuantity: false,
  activeElements: new Set(),
  updateQuantity: 0,
  tempQuantity: 0,
  selected: null,
  page: 0,
  loader: false,
  items: [],
  isPaginating: false,
  revisionTableItems,
  searchString: '',
  userId: computed(() => authStore.getAuth?.id),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'revision', true)
  )
});

const countColumn = computed(() =>
  state.revisionTableItems.header[0].include.includes(props.typeObject)
    ? 5
    : state.revisionTableItems.header[1].include.includes(props.typeObject)
      ? 4
      : 3
);

const setItems = (): void => {
  state.items = props.items.map(item => ({
    ...item,
    modalQuantity: +item.quantity || 0
  }));
};

const setValue = (
  item: {
    modalQuantity: number;
  },
  value: string
): void => {
  item.modalQuantity = Number(value);
};

const clickInput = (item): void => {
  if (state.activeElements.has(item.id)) return;
  clickItem(item);
};

const clearPaginationData = (): void => {
  state.page = 0;
  state.searchString = '';
  scladStore.clearRemains();
  state.items = [];
  emit('unmount-clear-data');
};

const selectItem = (data: number): void => {
  if (state.activeElements.has(data)) {
    state.activeElements.delete(data);
  } else {
    state.activeElements.clear();
    state.activeElements.add(data);
  }
};

const clickItem = (data): void | false => {
  if (!data.id) return false;
  state.selected = data;
  selectItem(data.id);
  emit('unmount-click', data);
};

const setObjectDblClick = (item): void | false => {
  if (!item.id) return false;
  state.selected = item;
  selectItem(item.id);
  emit('unmount-dbl-click', item);
};

const keySearch = async (str: string): Promise<void> => {
  clearPaginationData();
  if (str !== '') {
    state.searchString = str.trim();
  }
  state.loader = true;
  await updateData();
};

/**
 * Открывает диалог подтверждения изменения остатка.
 * @param entity выбранная складская позиция
 * @param input новое значение остатка из числового поля
 */
const updateQuantity = (entity: any, input: number): void => {
  // Не открываем диалог повторно, если он уже открыт или идет подтверждение.
  if (state.openDialog || state.isConfirmingQuantity) return;

  // Сохраняем введенное значение в локальную переменную для валидации.
  let newCount = input;
  state.tempQuantity = newCount;
  // Запоминаем количество, которое уйдет в payload подтверждения.
  state.updateQuantity = Number(newCount);

  if (isNaN(newCount)) {
    // Сбрасываем некорректное значение перед показом ошибки.
    newCount = 0;
    return showMessage('', 'Неверно переданы параметры', 'e');
  }

  if (newCount < entity?.in_kit) {
    // Не разрешаем установить остаток меньше уже собранного количества.
    return showMessage(
      '',
      'Остаток на складе не может быть меньше кол-ва в наборах',
      'e'
    );
  }

  if (entity.quantity === newCount) {
    return showMessage('', 'Новое остаток не отличается от текущего', 'e');
  }

  // Открываем подтверждение только после успешной валидации.
  state.openDialog = true;
  // Запоминаем выбранную позицию для формирования payload при подтверждении.
  state.selected = entity;
};

/**
 * Подтверждает изменение остатка и отправляет событие родительскому компоненту.
 */
const unmountPrompt = (): void | false => {
  // Без типа сущности невозможно сформировать корректный payload.
  if (!props.typeObject) return false;

  // Блокируем повторное открытие диалога тем же нажатием Enter после закрытия.
  state.isConfirmingQuantity = true;

  // Формируем параметры обновления остатка для родительского компонента.
  const data = {
    quantity: state.updateQuantity,
    entityId: state.selected.id,
    entityType: props.typeObject,
    userId: state.userId
  };
  // Оптимистично показываем новое количество в строке таблицы.
  state.selected.updateQuantity = data.quantity;
  // Передаем payload наверх, где выполняется API-запрос и закрытие диалога.
  emit('unmount', data);
};

const updateData = async (entityId: number = null): Promise<void> => {
  try {
    const paginationData: GetRemainsDtoZodType = {
      page: state.page,
      searchString: state.searchString,
      entityType: props.typeObject,
      entityId: null
    };

    if (entityId) paginationData.entityId = entityId;

    const result = await scladStore.fetchRemainsPagination(paginationData);

    if (props.typeObject === RevisionEntityTypes.detal) {
      detalStore.addDetalPagination(result);
    } else if (props.typeObject === RevisionEntityTypes.product) {
      productStore.addProductsPagination(result);
    } else if (props.typeObject === RevisionEntityTypes.cbed) {
      cbedStore.addAllCbedPagination(result as any);
    } else if (props.typeObject === RevisionEntityTypes.material) {
      materialStore.pushAllMaterialsPagination(result);
    } else if (props.typeObject === RevisionEntityTypes.instrument) {
      instrumentStore.pushAllInstrumentPagination(result);
    } else if (props.typeObject === RevisionEntityTypes.equipment) {
      equipmentStore.pushAllEquipmentPagination(result);
    } else if (props.typeObject === RevisionEntityTypes.inventary) {
      inventaryStore.pushAllInventaryPagination(result);
    }
  } finally {
    state.loader = false;
  }
};

const paginationFetch = async (): Promise<void> => {
  try {
    state.page += 1;
    state.isPaginating = true;
    await updateData();
  } catch {
    state.page--;
  } finally {
    state.isPaginating = false;
  }
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: props.totalCount,
    itemsLength: props.items.length,
    state: state,
    scrollElement: '.revision__table-pagination'
  });
};

watch(
  () => props.items,
  () => {
    setItems();
  },
  {
    deep: true,
    immediate: true
  }
);

watch(
  () => props.typeObject,
  async () => {
    clearPaginationData();
    state.loader = true;
    await updateData();
  }
);

onMounted(async () => {
  let entityId = null;
  emit('unmount-clear-data');
  if (
    route.params.entityId !== 'null' &&
    route.params.entityType === props.typeObject &&
    !props.isTypeChanged
  )
    entityId = Number(route.params.entityId);

  state.loader = true;
  await updateData(entityId);
});

const clearConfirmFlag = (): void => {
  state.isConfirmingQuantity = false;
};

/**
 * Закрывает модальное окно подверждения изменения
 */
const closeConfirmModal = (): void => {
  // Закрываем диалог подтверждения.
  state.openDialog = false;
};

defineExpose({
  state,
  closeConfirmModal
});
</script>

<style scoped>
.revision__table {
  display: grid;
  justify-items: center;
  align-content: start;
  background-color: var(--white);
  padding: 12px;
  gap: 10px;

  & h4 {
    color: var(--primary-color);
    margin: 0;
  }
}

.revision__table-pagination {
  height: calc(100vh - 312px);
  --th-vertical-padding: 6.5px;
  --th-horizontal-padding: 8px;

  & th {
    line-height: initial;
  }

  & td {
    --td-vertical-padding: 4.5px;
    word-wrap: break-word;
    font-size: 14px;
  }
}

th.blue {
  color: var(--primary-color);
  --th-vertical-padding: 16px;
}

.table-input {
  --white: var(--primary-hover-light-color);
  width: 100%;

  & :deep(.input-yui-kit__input) {
    padding: 5px 8px !important;
  }
}

.revision__table-pagination:has(.scroll-wrapper__track_vertical) {
  margin-right: -9px;
  margin-left: 0;
}

.table__revision-table-td__name {
  overflow: hidden;
  overflow-wrap: break-word;
}

.revision__table-pagination-current {
  border-left: 0.5px solid var(--border-color) !important;
}

.revision__skeleton {
  min-height: 1lh;
}

.revision__td:last-child .revision__skeleton {
  min-height: 30px;
}
</style>
