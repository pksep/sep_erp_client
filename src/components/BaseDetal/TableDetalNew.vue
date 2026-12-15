<template>
  <div
    v-permission-disabled="{
      resource: 'catalog.detals',
      action: 'view',
      reason:
        'Таблица деталей недоступна: у текущей роли нет разрешения на просмотр деталей'
    }"
  >
    <BasePaginationTable
      ref="basePaginationTable"
      data-tour-id="BaseDetal-Table"
      title="Деталь (Тип Д)"
      type="detal"
      :is-error-fetch="state.isErrorFetch || pageWindow.state.isErrorFetch"
      :is-parent-filter-active="props.isParentFilterActive"
      :is-show-responsible-filter="false"
      :light="props.light"
      :list-detal="props.listDetal"
      :refetch-data="props.refetchData"
      :search-string="props.searchString"
      :total-items-count="canView ? pageWindow.state.totalCount : 0"
      :window-pagination="windowPagination"
      :with-operations-items-count="
        canView ? state.withOperationsDetalCount.length : 0
      "
      @unmount-pagination="unmountPagination"
    >
      <template v-slot:header>
        <YTableTh
          class="table-detal__designation"
          data-testid="TableDetal-TableHead-Designation"
          data-tour-id="BaseProducts-TableDetal-Th-Designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-detal__name"
          data-testid="TableDetal-TableHead-Name"
          data-tour-id="BaseProducts-TableDetal-Th-Name"
        >
          Наименование
        </YTableTh>
      </template>

      <template v-slot:table-body>
        <template v-if="state.loader">
          <YTableRow
            v-for="row in SKELETON_ROWS_COUNT"
            :key="row"
            class="table-yui-kit__tr"
            :data-testid="`TableDetal-TableBody-SkeletonRow${row}`"
          >
            <YTableTd
              v-for="column in TABLE_DETAL_COLUMNS_COUNT"
              :key="column"
              class="table-yui-kit__td"
              :data-testid="`TableDetal-TableBody-SkeletonRow${row}-Cell${column}`"
            >
              <YSkeleton class="table-detal__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            v-for="detal in state.allDetal"
            :key="detal.id"
            :class="[activateElement(detal.id)]"
            :data-table-page-row="detal.id"
            :data-testid="`TableDetal-TableBody-TableRow${detal.id}`"
            @click="umountSetElements(detal)"
            @dblclick="unmountDbClick(detal)"
          >
            <YTableTd
              class="table-yui-kit__td"
              width="36%"
              :data-testid="`TableDetal-TableBody-Designation${detal.id}`"
            >
              {{ detal.designation }}
            </YTableTd>

            <YTableTd
              class="table-yui-kit__td"
              width="66%"
              :data-testid="`TableDetal-TableBody-Name${detal.id}`"
            >
              <TableNameCell
                :attention="detal?.attention"
                :description="detal?.description"
                :discontinued="detal.discontinued"
                :is-link="false"
              >
                {{ detal.name }}
              </TableNameCell>
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow
          v-if="pageWindow.state.loadingDirection === 'down'"
          class="table-yui-kit__tr"
          data-testid="TableDetal-TableBody-PaginationSkeletonRow"
        >
          <YTableTd
            v-for="column in TABLE_DETAL_COLUMNS_COUNT"
            :key="column"
            class="table-yui-kit__td"
            :data-testid="`TableDetal-TableBody-PaginationSkeletonCell${column}`"
          >
            <YSkeleton class="table-detal__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>
    </BasePaginationTable>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, watch, ref } from 'vue';
import { isClientError } from '@pksep/reqi';
import { useDetalStore } from '@/stores/detal';
import { useActiveElements } from '@/extensions/use-active-elements';
import BasePaginationTable from '@/UI/BasePaginationTable.vue';

import type { ITableDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import type { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';
import type { ModelDetal } from '@pksep/zod-shared';
import type { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';
import { showMessage } from '@/utils';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import useDetalApi from '@/api/detal';
import { useTablePageWindow } from '@/extensions/use-table-page-window';

const detalStore = useDetalStore();
const { fetchAllDetalPagination } = useDetalApi();
const pageWindow = useTablePageWindow({
  pageSize: 40,
  maxPages: 3,
  rowKey: (row: ModelDetal): number => row.id,
  fetchPage: (
    page,
    filters: Omit<Parameters<typeof fetchAllDetalPagination>[0], 'page'>
  ) => fetchAllDetalPagination({ ...filters, page })
});
const permissionsStore = usePermissionsStore();

// Закрытая таблица остаётся видимой, но не раскрывает данные и не вызывает API.
const canView = computed(() => permissionsStore.can('catalog.detals', 'view'));

const props = withDefaults(defineProps<ITableDetalProps>(), {
  light: false,
  refetchData: true
});

const emits = defineEmits<IBasePaginationTableNewEmits<ModelDetal>>();

const SKELETON_ROWS_COUNT = 25;
const TABLE_DETAL_COLUMNS_COUNT = 2;

const state = reactive({
  loader: false,
  isErrorFetch: false,
  withOperationsDetalCount: [],
  allDetal: computed(() =>
    canView.value
      ? pageWindow.state.items.filter(item =>
          props.idsToIgnore !== undefined
            ? !props.idsToIgnore.includes(item.id)
            : item
        )
      : []
  ),
  unmountPaginationData: null
});

const { entity, activateElement } = useActiveElements(props);

const basePaginationTable = ref(null);
const currentFetchId = ref(0);

watch(
  () => props.filterParams,
  async () => {
    // Запрещённый просмотр не инициирует повторную загрузку по фильтру.
    if (!canView.value) return;

    // Показываем полный скелетон, так как смена фильтра перезапрашивает таблицу с первой страницы.
    state.loader = true;

    // Скрываем предыдущую ошибку перед загрузкой данных с новыми фильтрами.
    state.isErrorFetch = false;

    try {
      // Сбрасываем параметры общего пагинатора перед запросом с новыми фильтрами.
      basePaginationTable.value.clearFilters();

      // Возвращаем запрос к первой странице после смены фильтров.
      if (state.unmountPaginationData) state.unmountPaginationData.page = 0;

      // Загружаем новые данные таблицы с очисткой старых строк.
      await updateDataFetch();
    } catch (error) {
      // Показываем ошибку, сохраняя ранее загруженные детали.
      setFetchError(error);
    } finally {
      // Скрываем полный скелетон после завершения запроса.
      state.loader = false;
    }
  },
  { deep: true }
);

/**
 * Устанавливает ошибку загрузки, кроме штатной отмены запроса.
 * @param error Ошибка запроса данных деталей.
 */
const setFetchError = (error: unknown): void => {
  // Отмененный запрос не должен переводить таблицу в состояние ошибки.
  if (isAbortError(error)) return;

  // Показываем встроенный блок ошибки с возможностью повторной загрузки.
  state.isErrorFetch = true;
};

/**
 * Загружает страницу деталей по текущим параметрам пагинатора.
 * @param data Параметры страницы, поиска и связанных фильтров.
 */
const unmountPagination = async (data: IUnmountPagination): Promise<void> => {
  // События внутреннего пагинатора не должны обходить ограничение просмотра.
  if (!canView.value) return;

  state.unmountPaginationData = data;
  state.isErrorFetch = false;
  state.loader = true;
  emits('unmount-search', data.searchString);

  try {
    await updateDataFetch();
  } catch (error) {
    setFetchError(error);
  } finally {
    state.loader = false;
  }
};

const umountSetElements = (detal: ModelDetal): void => {
  entity.id = detal.id;
  emits('unmount-set', detal);
};

const unmountDbClick = (detal: ModelDetal): void => {
  emits('unmount-dbl-set', detal);
};

const filterNoOperationDetalByParent = (items: any[]): any[] => {
  if (!props.isParentFilterActive) return items;

  const selectedIds = new Set((props.listDetal || []).map(detal => detal.id));

  if (!selectedIds.size) return [];

  return items.filter(item => {
    const id = typeof item === 'number' ? item : item?.id;

    return selectedIds.has(id);
  });
};

/**
 * Загружает актуальную страницу деталей и независимо обновляет счётчик без операций.
 */
const updateDataFetch = async (): Promise<void> => {
  // Централизованно блокируем все повторные запросы закрытой таблицы.
  if (!canView.value) return;

  const fetchId = currentFetchId.value + 1;
  currentFetchId.value = fetchId;

  if (!props.refetchData) {
    pageWindow.clear();
    return;
  }

  if (props.isParentFilterActive && !props.listDetal?.length) {
    state.withOperationsDetalCount = [];
    pageWindow.clear();
    return;
  }

  const parametrs = {
    ...state.unmountPaginationData,
    listDetal: JSON.stringify(props.listDetal || []),
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn,
    isDiscontinued: props.filterParams?.isDiscontinued,
    enableIsDiscontinuedView: props.enableDiscontinuedView
  };

  // Вспомогательный счётчик не должен задерживать основной поиск.
  void detalStore
    .fetchAllDetalOperation(parametrs)
    .then(withOperationsDetalCount => {
      // Применяем счётчик только для последнего набора параметров.
      if (fetchId !== currentFetchId.value) return;

      state.withOperationsDetalCount = filterNoOperationDetalByParent(
        withOperationsDetalCount
      );
    })
    .catch((error: unknown) => {
      // Ошибка устаревшего счётчика не относится к текущему поиску.
      if (fetchId !== currentFetchId.value || isAbortError(error)) return;

      if (isClientError(error)) {
        console.error('Ошибка при получении данных на клиенте', error);
        showMessage('', 'Ошибка при получении данных на клиенте', 'e');
      }
    });

  await pageWindow.reload(parametrs);
};

/** Использует двустороннюю прокрутку только пока у пользователя есть право просмотра. */
const windowPagination = {
  handleScroll: async (event: Event): Promise<void> => {
    if (canView.value) await pageWindow.handleScroll(event);
  },
  retry: async (): Promise<void> => {
    if (!canView.value) return;

    if (pageWindow.state.isErrorFetch) {
      await pageWindow.retry();
    } else if (state.unmountPaginationData) {
      await unmountPagination(state.unmountPaginationData);
    }
  }
};

onMounted(async () => {
  // Начальная загрузка выполняется только при наличии права просмотра деталей.
  if (!canView.value) return;

  try {
    await detalStore.fetchAllDetalOperation({
      ...state.unmountPaginationData,
      isSortedByAttention: props.filterParams?.isSortedByAttention,
      isSortedByDate: props.filterParams?.isSortedByDate,
      isSortedByOwn: props.filterParams?.isSortedByOwn,
      isDiscontinued: props.filterParams?.isDiscontinued,
      idsToIgnore: props.idsToIgnore || [],
      enableIsDiscontinuedView: props.enableDiscontinuedView
    });
  } catch (error) {
    if (isClientError(error)) {
      console.error('Ошибка при получении данных на клиенте', error);
      showMessage('', 'Ошибка при получении данных на клиенте', 'e');
    }
    // Ошибка фоновой загрузки счетчика также отображается в таблице.
    setFetchError(error);
  }
});
</script>

<style scoped>
.table-detal__designation {
  width: 140px;
  height: 66px;
}
.table-detal__name {
  width: 320px;
}

.table-detal__skeleton {
  min-height: 1lh;
}
</style>
