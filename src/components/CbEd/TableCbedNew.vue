<template>
  <div
    v-permission-disabled="{
      resource: 'catalog.cbeds',
      action: 'view',
      reason:
        'Таблица сборочных единиц недоступна: у текущей роли нет разрешения на просмотр СБ'
    }"
  >
    <BasePaginationTable
      ref="basePaginationTable"
      data-tour-id="BaseCbed-Table"
      title="Сборочная единица (Тип СБ)"
      type="cbed"
      :is-error-fetch="state.isErrorFetch || pageWindow.state.isErrorFetch"
      :is-parent-filter-active="props.isParentFilterActive"
      :is-show-responsibleFilter="false"
      :light="props.light"
      :list-cbed="props.listCbed"
      :refetch-data="props.refetchData"
      :search-string="props.searchString"
      :total-items-count="canView ? pageWindow.state.totalCount : 0"
      :window-pagination="windowPagination"
      :with-operations-items-count="
        canView ? state.withOperationsCbedCount.length : 0
      "
      @unmount-pagination="unmountPagination"
    >
      <template v-slot:header>
        <YTableTh
          class="table-cbed__designation"
          data-testid="TableCbed-TableHead-Designation"
          data-tour-id="BaseProducts-TableCbed-Th-Designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-cbed__name"
          data-testid="TableCbed-TableHead-Name"
          data-tour-id="BaseProducts-TableCbed-Th-Name"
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
            :data-testid="`TableCbed-TableBody-SkeletonRow${row}`"
          >
            <YTableTd
              v-for="column in TABLE_CBED_COLUMNS_COUNT"
              :key="column"
              class="table-yui-kit__td"
              :data-testid="`TableCbed-TableBody-SkeletonRow${row}-Cell${column}`"
            >
              <YSkeleton class="table-cbed__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            v-for="cb in state.allCbed"
            :key="cb.id"
            :class="['table-yui-kit__tr', activateElement(cb.id)]"
            :data-table-page-row="cb.id"
            :data-testid="`TableCbed-TableBody-TableRow${cb.id}`"
            @click="umountSetElements(cb)"
            @dblclick="unmountDbClick(cb)"
          >
            <YTableTd
              class="table-yui-kit__td"
              width="36%"
              :data-testid="`TableCbed-TableBody-Designation${cb.id}`"
            >
              {{ cb.designation }}
            </YTableTd>

            <YTableTd
              class="table-yui-kit__td"
              width="66%"
              :data-testid="`TableCbed-TableBody-Name${cb.id}`"
            >
              <TableNameCell
                :attention="cb?.attention"
                :description="cb?.description"
                :discontinued="cb.discontinued"
                :is-link="false"
              >
                {{ cb.name }}
              </TableNameCell>
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow
          v-if="pageWindow.state.loadingDirection === 'down'"
          class="table-yui-kit__tr"
          data-testid="TableCbed-TableBody-PaginationSkeletonRow"
        >
          <YTableTd
            v-for="column in TABLE_CBED_COLUMNS_COUNT"
            :key="column"
            class="table-yui-kit__td"
            :data-testid="`TableCbed-TableBody-PaginationSkeletonCell${column}`"
          >
            <YSkeleton class="table-cbed__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>
    </BasePaginationTable>
  </div>
</template>
<script setup lang="ts">
import BasePaginationTable from '@/UI/BasePaginationTable.vue';
import { computed, reactive, onMounted, ref, watch } from 'vue';
import { isClientError } from '@pksep/reqi';
import { useCbedStore } from '@/stores/cbed';
import { ITableCbedProps } from '@/components/CbEd/interfaces/interfaces';
import { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';
import { ModelCbed } from '@pksep/zod-shared';
import { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';
import { useActiveElements } from '@/extensions/use-active-elements';
import { showMessage } from '@/utils';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import useCbedApi from '@/api/cbed';
import { useTablePageWindow } from '@/extensions/use-table-page-window';

const cbedStore = useCbedStore();
const { fetchCbedWithPagination } = useCbedApi();
const pageWindow = useTablePageWindow({
  pageSize: 40,
  maxPages: 3,
  rowKey: (row: ModelCbed): number => row.id,
  fetchPage: (
    page,
    filters: Omit<Parameters<typeof fetchCbedWithPagination>[0], 'page'>
  ) => fetchCbedWithPagination({ ...filters, page })
});
const permissionsStore = usePermissionsStore();

// Закрытая таблица остаётся видимой, но не раскрывает данные и не вызывает API.
const canView = computed(() => permissionsStore.can('catalog.cbeds', 'view'));

const props = withDefaults(defineProps<ITableCbedProps>(), {
  idsToIgnore: () => [],
  refetchData: true
});

const emits = defineEmits<IBasePaginationTableNewEmits<ModelCbed>>();

const SKELETON_ROWS_COUNT = 25;
const TABLE_CBED_COLUMNS_COUNT = 2;

const basePaginationTable = ref(null);

const state = reactive({
  withOperationsCbedCount: [],
  allCbed: computed(() =>
    canView.value
      ? pageWindow.state.items.filter(item =>
          props.idsToIgnore.length > 0
            ? !props.idsToIgnore.includes(item.id)
            : item
        )
      : []
  ),
  unmountPaginationData: null,
  loader: false,
  isErrorFetch: false
});

const { entity, activateElement } = useActiveElements(props);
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
      // Показываем ошибку, сохраняя ранее загруженные сборочные единицы.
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
 * @param error Ошибка запроса данных сборочных единиц.
 */
const setFetchError = (error: unknown): void => {
  // Отмененный запрос не должен отображаться как ошибка загрузки.
  if (isAbortError(error)) return;

  // Показываем встроенный блок ошибки с возможностью повторной загрузки.
  state.isErrorFetch = true;
};

/**
 * Загружает страницу сборочных единиц по текущим параметрам пагинатора.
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

const umountSetElements = (cb: ModelCbed): void => {
  entity.id = cb.id;
  emits('unmount-set', cb);
};

const unmountDbClick = (cb: ModelCbed): void => {
  emits('unmount-dbl-set', cb);
};

const filterNoOperationCbedByParent = (items: any[]): any[] => {
  if (!props.isParentFilterActive) return items;

  const selectedIds = new Set((props.listCbed || []).map(cbed => cbed.id));

  if (!selectedIds.size) return [];

  return items.filter(item => {
    const id = typeof item === 'number' ? item : item?.id;

    return selectedIds.has(id);
  });
};

/**
 * Загружает актуальную страницу СБ и независимо обновляет счётчик без операций.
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

  if (props.isParentFilterActive && !props.listCbed?.length) {
    state.withOperationsCbedCount = [];
    pageWindow.clear();
    return;
  }

  const parametrs = {
    ...state.unmountPaginationData,
    listCbed: JSON.stringify(props.listCbed || []),
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn,
    isDiscontinued: props.filterParams?.isDiscontinued,
    idsToIgnore: props.idsToIgnore || [],
    enableIsDiscontinuedView: props.enableDiscontinuedView
  };
  // Вспомогательный счётчик не должен задерживать основной поиск.
  void cbedStore
    .getCbEdOperations(parametrs)
    .then(withOperationsCbedCount => {
      // Применяем счётчик только для последнего набора параметров.
      if (fetchId !== currentFetchId.value) return;

      state.withOperationsCbedCount = filterNoOperationCbedByParent(
        withOperationsCbedCount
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
  // Начальная загрузка выполняется только при наличии права просмотра СБ.
  if (!canView.value) return;

  try {
    state.withOperationsCbedCount = await cbedStore.getCbEdOperations({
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
.table-cbed__designation {
  width: 140px;
  height: 66px;
}
.table-cbed__name {
  width: 320px;
}

.table-cbed__skeleton {
  min-height: 1lh;
}
</style>
