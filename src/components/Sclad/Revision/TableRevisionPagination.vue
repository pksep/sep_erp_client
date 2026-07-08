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
      @unmount-scroll="unmountScroll"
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
        <template v-if="props.isLoading">
          <YTableRow v-for="l in 25" :key="l" class="revision__row">
            <YTableTd v-for="i in countColumn" :key="i" class="revision__td">
              <YSkeleton class="revision__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            v-for="item in items"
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
              <div class="revision__name">
                <span>{{ item.name }}</span>
                <AlertTriangle
                  v-if="item?.attention"
                  :text="item?.description"
                />
                <DiscontinuedIcon v-if="item.discontinued" />
              </div>
              <div
                v-if="getMaterialAliasesSnapshot(item).length"
                class="revision__aliases"
              >
                <span
                  v-for="materialAlias in getMaterialAliasesSnapshot(item)"
                  :key="materialAlias.alias"
                  class="revision__alias-badge"
                >
                  {{ materialAlias.alias }}
                </span>
              </div>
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
                @dblclick.stop
                @focused.stop="clickItem(item)"
                @keyup.enter.stop.prevent="
                  updateQuantity(item, item.modalQuantity)
                "
                @update:model-value="value => setValue(item, value)"
              />
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow v-if="props.isPaginating" class="revision__row">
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
import { reactive, onMounted, computed, defineAsyncComponent } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { showMessage, toPascalCase } from '@/utils';
import { $tt, transformToClasses } from '@/utils/translate';
import { revisionTableItems } from './revision-items';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { RevisionEntityTypes } from '@pksep/zod-shared';
import type {
  IMaterialAliasSnapshotItem,
  ITableRevisionPaginationProps,
  IRevisionEmits
} from '@/components/Sclad/Revision/interfaces/interfaces';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import useFilters from '@/extensions/filters/use-filter';

const { setQueries } = useFilters();

const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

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

const authStore = useAuthStore();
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
  items: [],
  revisionTableItems,
  searchString: props.initialSearchString || '',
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

const unmountScroll = (e: Event): void => {
  emit('unmount-scroll', e);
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

const getMaterialAliasesSnapshot = (
  item: ITableRevisionPaginationProps['items'][number]
): IMaterialAliasSnapshotItem[] => {
  if (props.typeObject !== RevisionEntityTypes.material) return [];
  if (!Array.isArray(item.aliases_snapshot)) return [];

  const normalizedSearch = state.searchString.trim().toLowerCase();
  if (!normalizedSearch) return [];

  const materialName = item.name.trim().toLowerCase();

  return item.aliases_snapshot.filter(
    materialAlias =>
      typeof materialAlias?.alias === 'string' &&
      materialAlias.alias.trim() !== '' &&
      materialAlias.alias.trim().toLowerCase() !== materialName &&
      materialAlias.alias.toLowerCase().includes(normalizedSearch)
  );
};

const clearPaginationData = (): void => {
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
  state.searchString = str.trim();
  setQueries({
    [props.queryKey || 'q']: state.searchString || undefined
  });
  if (str !== '') {
    state.searchString = str.trim();
  }

  emit('unmount-search', state.searchString);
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

onMounted(async () => {
  emit('unmount-clear-data');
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

.revision__name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.revision__aliases {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 6px;
}

.revision__alias-badge {
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  background: #f0e2ff;
  color: #8b3dff;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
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
