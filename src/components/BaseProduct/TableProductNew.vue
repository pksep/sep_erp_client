<template>
  <div
    v-permission-disabled="{
      resource: 'catalog.products',
      action: 'view',
      reason:
        'Таблица изделий недоступна: у текущей роли нет разрешения на просмотр изделий'
    }"
  >
    <BasePaginationTable
      ref="basePaginationTable"
      data-tour-id="BaseProducts-Table"
      type="product"
      :is-error-fetch="state.isErrorFetch"
      :is-show-responsible-filter="false"
      :items-length="state.allProduct?.length || 0"
      :light="props.light"
      :placeholder="$tt('tables.product.placeholder')"
      :search-string="props.searchString"
      :title="$tt('tables.product.title')"
      :total-items-count="canView ? productStore.allProductsCount : 0"
      :with-operations-items-count="
        canView ? state.withOperationsProductsCount.length : 0
      "
      @clear-all-items-mutation="productStore.clearProduct"
      @unmount-pagination="unmountPagination"
    >
      <template v-slot:header>
        <YTableTh
          class="table-product__designation"
          data-testid="TableProduct-TableHead-Designation"
          data-tour-id="BaseProducts-TableProduct-Th-Designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-product__articl"
          data-testid="TableProduct-TableHead-Article"
          data-tour-id="BaseProducts-TableProduct-Th-Article"
        >
          Артикул
        </YTableTh>

        <YTableTh
          class="table-product__name"
          data-testid="TableProduct-TableHead-Name"
          data-tour-id="BaseProducts-TableProduct-Th-Name"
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
            :data-testid="`TableProduct-TableBody-SkeletonRow${row}`"
          >
            <YTableTd
              v-for="column in TABLE_PRODUCT_COLUMNS_COUNT"
              :key="column"
              class="table-yui-kit__td"
              :data-testid="`TableProduct-TableBody-SkeletonRow${row}-Cell${column}`"
            >
              <YSkeleton class="table-product__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            v-for="product in state.allProduct"
            :key="product.id"
            :class="['table-yui-kit__tr', activateElement(product.id)]"
            :data-testid="`TableProduct-TableBody-TableRow${product.id}`"
            @click="umountSetElements(product)"
            @dblclick="unmountDbClick(product)"
          >
            <YTableTd
              width="25%"
              :data-testid="`TableProduct-TableBody-Designation${product.id}`"
            >
              {{ product.designation }}
            </YTableTd>

            <YTableTd
              class="table-yui-kit__td break-word"
              width="20%"
              :data-testid="`TableProduct-TableBody-Designation${product.id}`"
            >
              {{ product.articl }}
            </YTableTd>

            <YTableTd
              class="table-yui-kit__td"
              width="55%"
              :data-testid="`TableProduct-TableBody-Name${product.id}`"
            >
              <TableNameCell
                :attention="product?.attention"
                :description="product?.description"
                :discontinued="product.discontinued"
                :is-link="false"
              >
                {{ product.name }}
              </TableNameCell>
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow
          v-if="state.isPaginating"
          class="table-yui-kit__tr"
          data-testid="TableProduct-TableBody-PaginationSkeletonRow"
        >
          <YTableTd
            v-for="column in TABLE_PRODUCT_COLUMNS_COUNT"
            :key="column"
            class="table-yui-kit__td"
            :data-testid="`TableProduct-TableBody-PaginationSkeletonCell${column}`"
          >
            <YSkeleton class="table-product__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>
    </BasePaginationTable>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, watch, ref } from 'vue';
import { isClientError } from '@pksep/reqi';
import { useProductStore } from '@/stores/product';
import { useActiveElements } from '@/extensions/use-active-elements';
import BasePaginationTable from '@/UI/BasePaginationTable.vue';
import type { ModelProduct } from '@pksep/zod-shared';
import type { IUnmountPagination } from '@/UI/interfaces/base-pagination-table';
import type {
  ITableProductNewEmits,
  ITableProductNewProps
} from '@/components/BaseProduct/interfaces/interfaces';
import { showMessage } from '@/utils';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { isAbortError } from '@/utils/helpers/is-abort-error';

const productStore = useProductStore();
const permissionsStore = usePermissionsStore();

// Закрытая таблица остаётся видимой, но не раскрывает данные и не вызывает API.
const canView = computed(() =>
  permissionsStore.can('catalog.products', 'view')
);

const props = withDefaults(defineProps<ITableProductNewProps>(), {});

const emits = defineEmits<ITableProductNewEmits>();

const SKELETON_ROWS_COUNT = 25;
const TABLE_PRODUCT_COLUMNS_COUNT = 3;

const state = reactive({
  loader: false,
  isPaginating: false,
  isErrorFetch: false,
  withOperationsProductsCount: [],
  allProduct: computed(() =>
    canView.value
      ? productStore.allProduct.filter(item =>
          props.idsToIgnore !== undefined
            ? !props.idsToIgnore.includes(item.id)
            : item
        )
      : []
  ),
  unmountPaginationData: null
});

const basePaginationTable = ref(null);
const currentFetchId = ref(0);

const { entity, activateElement } = useActiveElements(props);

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
      // Показываем ошибку, сохраняя ранее загруженные изделия.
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
 * @param error Ошибка запроса данных изделий.
 */
const setFetchError = (error: unknown): void => {
  // Отмененный запрос не должен переводить таблицу в состояние ошибки.
  if (isAbortError(error)) return;

  // Показываем встроенный блок ошибки с возможностью повторной загрузки.
  state.isErrorFetch = true;
};

/**
 * Загружает страницу изделий по текущим параметрам пагинатора.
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

/** Передаёт выбранное изделие прежним потребителям и его id странице базы. */
const umountSetElements = (product: ModelProduct): void => {
  // Сохраняем прежнее выделение строки и событие с моделью.
  entity.id = product.id;
  emits('unmount-set', product);

  // Страница базы использует только id уже загруженной строки.
  if (product.id !== null && product.id !== undefined) {
    emits('unmount-select-id', product.id);
  }
};

/** Возвращает уже загруженное изделие по id. */
const getProductById = (id: number): ModelProduct | undefined => {
  // Ищем в той же коллекции, которая отображается таблицей.
  return state.allProduct.find(product => product.id === id);
};

defineExpose({ getProductById });

const unmountDbClick = (product: ModelProduct): void =>
  emits('unmount-dbl-set', product);

/**
 * Загружает актуальную страницу изделий и независимо обновляет счётчик без операций.
 * @param deleteOlds Нужно ли заменить ранее загруженные строки.
 */
const updateDataFetch = async (deleteOlds = false): Promise<void> => {
  // Централизованно блокируем все повторные запросы закрытой таблицы.
  if (!canView.value) return;

  // Каждый новый поиск делает ответы предыдущего запроса неактуальными.
  const fetchId = currentFetchId.value + 1;
  currentFetchId.value = fetchId;

  const parametrs = {
    ...state.unmountPaginationData,
    isSortedByAttention: props.filterParams?.isSortedByAttention,
    isSortedByDate: props.filterParams?.isSortedByDate,
    isSortedByOwn: props.filterParams?.isSortedByOwn,
    isDiscontinued: props.filterParams?.isDiscontinued,
    enableIsDiscontinuedView: props.enableDiscontinuedView
  };

  // Вспомогательный счётчик не должен задерживать основной поиск.
  void productStore
    .fetchAllProductOperation(parametrs)
    .then(withOperationsProductsCount => {
      // Применяем счётчик только для последнего набора параметров.
      if (fetchId !== currentFetchId.value) return;

      state.withOperationsProductsCount = withOperationsProductsCount;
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
  await productStore.fetchAllProductPagination(
    parametrs,
    deleteOlds,
    () => fetchId === currentFetchId.value
  );
};

onMounted(async () => {
  // Начальная загрузка выполняется только при наличии права просмотра изделий.
  if (!canView.value) return;

  try {
    state.withOperationsProductsCount =
      await productStore.fetchAllProductOperation({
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
.table-product__designation {
  width: 140px;
  height: 66px;
}
.table-product__name {
  width: 180px;
}
.table-product__articl {
  width: 140px;
}

.table-product__skeleton {
  min-height: 1lh;
}
</style>
