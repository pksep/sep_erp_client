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
      :is-error-fetch="state.isErrorFetch"
      :is-parent-filter-active="props.isParentFilterActive"
      :is-show-responsible-filter="false"
      :items-length="state.allDetal?.length || 0"
      :light="props.light"
      :list-detal="props.listDetal"
      :refetch-data="props.refetchData"
      :search-string="props.searchString"
      :total-items-count="canView ? detalStore.allDetalCount : 0"
      :with-operations-items-count="
        canView ? state.withOperationsDetalCount.length : 0
      "
      @clear-all-items-mutation="detalStore.clearDetal()"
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
            :key="detal"
            :class="[activateElement(detal.id)]"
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
          v-if="state.isPaginating"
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

import type {
  ITableDetalNewEmits,
  ITableDetalProps
} from '@/components/BaseDetal/interfaces/interfaces';
import type { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';
import type { ModelDetal } from '@pksep/zod-shared';
import { showMessage } from '@/utils';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { isAbortError } from '@/utils/helpers/is-abort-error';

const detalStore = useDetalStore();
const permissionsStore = usePermissionsStore();

// Закрытая таблица остаётся видимой, но не раскрывает данные и не вызывает API.
const canView = computed(() => permissionsStore.can('catalog.detals', 'view'));

const props = withDefaults(defineProps<ITableDetalProps>(), {
  light: false,
  refetchData: true
});

const emits = defineEmits<ITableDetalNewEmits>();

const SKELETON_ROWS_COUNT = 25;
const TABLE_DETAL_COLUMNS_COUNT = 2;

const state = reactive({
  loader: false,
  isPaginating: false,
  isErrorFetch: false,
  withOperationsDetalCount: [],
  allDetal: computed(() =>
    canView.value
      ? detalStore.allDetal.filter(item =>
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
      state.unmountPaginationData.page = 0;

      // Загружаем новые данные таблицы с очисткой старых строк.
      await updateDataFetch(true);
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

  // Пагинацией считаем только запросы страниц больше первой.
  const isPagination = data.page > 0;

  // Сохраняем параметры пагинатора для запроса в стор.
  state.unmountPaginationData = data;

  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.isErrorFetch = false;

  // Нижний скелетон показываем только при догрузке следующей страницы.
  state.isPaginating = isPagination;

  // Для первой страницы показываем полный скелетон вместо строк.
  if (!isPagination) state.loader = true;

  emits('unmount-search', data.searchString);

  try {
    // Загружаем данные таблицы по текущим параметрам пагинации.
    await updateDataFetch();
  } catch (error) {
    // Сохраняем строки и разрешаем повторить текущий запрос.
    setFetchError(error);
  } finally {
    // Снимаем скелетон пагинации после завершения запроса.
    state.isPaginating = false;

    // Снимаем полный скелетон после завершения запроса первой страницы.
    if (!isPagination) state.loader = false;
  }
};

/** Передаёт выбранную деталь прежним потребителям и её id странице базы. */
const umountSetElements = (detal: ModelDetal): void => {
  // Сохраняем прежнее выделение строки и событие с моделью.
  entity.id = detal.id;
  emits('unmount-set', detal);

  // Страница базы использует только id уже загруженной строки.
  emits('unmount-select-id', detal.id);
};

/** Возвращает уже загруженную деталь по id. */
const getDetalById = (id: number): ModelDetal | undefined => {
  // Ищем в той же коллекции, которая отображается таблицей.
  return state.allDetal.find(detal => detal.id === id);
};

defineExpose({ getDetalById });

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
 * @param deleteOlds Нужно ли заменить ранее загруженные строки.
 */
const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  // Централизованно блокируем все повторные запросы закрытой таблицы.
  if (!canView.value) return;

  const fetchId = currentFetchId.value + 1;
  currentFetchId.value = fetchId;

  if (!props.refetchData) {
    detalStore.clearDetal();
    return;
  }

  if (props.isParentFilterActive && !props.listDetal?.length) {
    state.withOperationsDetalCount = [];
    detalStore.clearDetal();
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

  // Основная страница отправляется сразу при каждом поиске.
  await detalStore.fetchAllDetalPagination(
    parametrs,
    deleteOlds,
    () => fetchId === currentFetchId.value
  );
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
