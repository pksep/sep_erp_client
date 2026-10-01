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
      :is-error-fetch="state.isErrorFetch"
      :is-parent-filter-active="props.isParentFilterActive"
      :is-show-responsibleFilter="false"
      :items-length="state.allCbed?.length || 0"
      :light="props.light"
      :list-cbed="props.listCbed"
      :refetch-data="props.refetchData"
      :search-string="props.searchString"
      :total-items-count="canView ? cbedStore.totalCbedCount : 0"
      :with-operations-items-count="
        canView ? state.withOperationsCbedCount.length : 0
      "
      @clear-all-items-mutation="cbedStore.clearAllCbed()"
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
            :key="cb"
            :class="['table-yui-kit__tr', activateElement(cb.id)]"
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
          v-if="state.isPaginating"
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
import {
  ITableCbedNewEmits,
  ITableCbedProps
} from '@/components/CbEd/interfaces/interfaces';
import { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';
import { ModelCbed } from '@pksep/zod-shared';
import { useActiveElements } from '@/extensions/use-active-elements';
import { showMessage } from '@/utils';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { isAbortError } from '@/utils/helpers/is-abort-error';

const cbedStore = useCbedStore();
const permissionsStore = usePermissionsStore();

// Закрытая таблица остаётся видимой, но не раскрывает данные и не вызывает API.
const canView = computed(() => permissionsStore.can('catalog.cbeds', 'view'));

const props = withDefaults(defineProps<ITableCbedProps>(), {
  idsToIgnore: () => [],
  refetchData: true
});

const emits = defineEmits<ITableCbedNewEmits>();

const SKELETON_ROWS_COUNT = 25;
const TABLE_CBED_COLUMNS_COUNT = 2;

const basePaginationTable = ref(null);

const state = reactive({
  withOperationsCbedCount: [],
  allCbed: computed(() =>
    canView.value
      ? cbedStore.allCbed.filter(item =>
          props.idsToIgnore.length > 0
            ? !props.idsToIgnore.includes(item.id)
            : item
        )
      : []
  ),
  unmountPaginationData: null,
  loader: false,
  isPaginating: false,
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
      state.unmountPaginationData.page = 0;

      // Загружаем новые данные таблицы с очисткой старых строк.
      await updateDataFetch(true);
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

/** Передаёт выбранную сборку прежним потребителям и её id странице базы. */
const umountSetElements = (cb: ModelCbed): void => {
  // Сохраняем прежнее выделение строки и событие с моделью.
  entity.id = cb.id;
  emits('unmount-set', cb);

  // Страница базы использует только id уже загруженной строки.
  emits('unmount-select-id', cb.id);
};

/** Возвращает уже загруженную сборку по id. */
const getCbedById = (id: number): ModelCbed | undefined => {
  // Ищем в той же коллекции, которая отображается таблицей.
  return state.allCbed.find(cbed => cbed.id === id);
};

defineExpose({ getCbedById });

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
 * @param deleteOlds Нужно ли заменить ранее загруженные строки.
 */
const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  // Централизованно блокируем все повторные запросы закрытой таблицы.
  if (!canView.value) return;

  const fetchId = currentFetchId.value + 1;
  currentFetchId.value = fetchId;

  if (!props.refetchData) {
    cbedStore.clearAllCbed();
    return;
  }

  if (props.isParentFilterActive && !props.listCbed?.length) {
    state.withOperationsCbedCount = [];
    cbedStore.clearAllCbed();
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

  // Основная страница отправляется сразу при каждом поиске.
  await cbedStore.fetchAllCbedPagination(
    parametrs,
    deleteOlds,
    // Ответ применим, только пока это последний запрос таблицы СБ.
    () => fetchId === currentFetchId.value
  );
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
