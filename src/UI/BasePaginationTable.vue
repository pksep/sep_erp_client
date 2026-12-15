<template>
  <Loader v-if="state.loader" />
  <div
    v-if="!props.light"
    class="data-items"
    :data-testid="`BasePaginationTable-DataItems-${props.type}`"
  >
    <span
      :data-testid="`BasePaginationTable-Quantity-${props.type}`"
      :data-tour-id="
        props.dataTourId
          ? `${props.dataTourId}-Quantity`
          : 'BaseProducts-Table-Quantity'
      "
      >Кол-во:
      <span
        class="data-items__count"
        :data-testid="`BasePaginationTable-ItemsCount-${props.type}`"
      >
        {{ props.totalItemsCount }}
      </span>
    </span>
    <span
      :data-testid="`BasePaginationTable-NoOperation-${props.type}`"
      :data-tour-id="
        props.dataTourId
          ? `${props.dataTourId}-NoOperation`
          : 'BaseProducts-Table-NoOperation'
      "
    >
      Без операций:
      <span
        class="data-items__count"
        :data-testid="`BasePaginationTable-NoOperationItemsCount-${props.type}`"
      >
        {{ props.withOperationsItemsCount }}
      </span>
    </span>
  </div>
  <div
    class="base-pagination-table"
    :data-testid="`BasePaginationTable-Container-${props.type}`"
  >
    <div
      class="base-pagination-table__heading"
      :data-testid="`BasePaginationTable-HeadingWrapper-${props.type}`"
    >
      <h3 :data-testid="`BasePaginationTable-Heading-${props.type}`">
        {{ props.title }}
      </h3>
    </div>
    <div
      class="base-pagination-table__wrapper"
      :data-testid="`BasePaginationTable-Wrapper-${props.type}`"
    >
      <YTable
        ref="scroll"
        :class="`base-pagination-table__table ${props.type}`"
        :data-testid="`BasePaginationTable-Table-${props.type}`"
        :is-error="props.isErrorFetch"
        @error-handler="unmountRefresh"
        @unmount-scroll="e => nextTick(() => callPagination(e))"
      >
        <template #head>
          <YHeadTableRow :data-testid="`BasePaginationTable-Thead-Row`">
            <slot name="header"></slot>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            v-model="state.searchData"
            data-testid="BasePaginationTable-Thead-SearchInput"
            show-history
            :data-tour-id="
              props.dataTourId
                ? `${props.dataTourId}-Search`
                : 'BaseProducts-Table-Search'
            "
            :placeholder="props.placeholder"
            @click="handleSearchIconClick"
            @enter="handleSearch"
          />
        </template>
        <template #body>
          <slot name="table-body"></slot>
        </template>
      </YTable>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, watch, ref, nextTick } from 'vue';
import { handleScroll } from '@/utils/pagination';
import {
  IBasePaginationTableProps,
  IUnmountPagination
} from './interfaces/base-pagination-table';
import { $tt } from '@/utils/translate';

const emit = defineEmits(['unmountPagination', 'clearAllItemsMutation']);
const props = withDefaults(defineProps<IBasePaginationTableProps>(), {
  itemsLength: 0,
  light: false,
  isShowResponsibleFilter: true,
  totalItemsCount: 0,
  isScrolling: false,
  withOperationsItemsCount: 0,
  listCbed: () => [],
  listDetal: () => [],
  isErrorFetch: false,
  placeholder: $tt('tables.cbed.placeholder')
});

const state = reactive({
  currentPage: 0,
  searchData: props.searchString || '',
  isScrolling: false,
  loader: false
});

const scroll = ref(null);

watch(
  () => props.loader,
  () => {
    state.loader = props.loader;
  }
);

watch(
  () => props.listCbed,
  async newValue => {
    clearFilters();
    await updateData({ cbed: newValue });
  }
);

watch(
  () => [props.listDetal, props.isParentFilterActive] as const,
  async newValue => {
    clearFilters();
    await updateData({ cbed: props.listCbed, detal: newValue[0] });
  }
);

const scrollToTop = (): void => {
  if (!scroll.value) return;
  scroll.value.scrollTop = 0;
};

/**
 * Сбрасывает локальные параметры пагинации без удаления отображаемых строк.
 */
const clearFilters = (): void => {
  // Возвращаем таблицу к началу перед загрузкой первой страницы.
  scrollToTop();

  // Разрешаем повторный вызов пагинации после сброса фильтров.
  state.isScrolling = false;

  // Следующий запрос должен загрузить первую страницу.
  state.currentPage = 0;
};

const updateData = async (list?: {
  cbed?: Array<any>;
  detal?: Array<any>;
}): Promise<void> => {
  const payload: IUnmountPagination = {
    page: state.currentPage,
    searchString: state.searchData,
    listCbed: JSON.stringify(list?.cbed || props.listCbed),
    listDetal: JSON.stringify(list?.detal || props.listDetal)
  };

  state.loader = true;
  emit('unmountPagination', payload);
  state.loader = false;
};

/**
 * Повторяет последний запрос с сохраненными страницей, поиском и фильтрами.
 */
const unmountRefresh = async (): Promise<void> => {
  if (props.windowPagination) {
    await props.windowPagination.retry();
    return;
  }
  // Используем текущее состояние пагинатора, чтобы повторить ошибочный запрос без потери контекста.
  await updateData();
};

const paginationFetch = async () => {
  state.currentPage += 1;
  const res = await updateData();
  return res;
};

/** Запускает загрузку первой страницы по текущей строке поиска. */
const handleSearch = async (): Promise<void> => {
  clearFilters();
  await updateData();
};

/**
 * Запускает поиск по клику на лупу, не реагируя на остальные элементы YSearch.
 * @param event Событие клика внутри компонента поиска.
 */
const handleSearchIconClick = (event: MouseEvent): void => {
  // YSearch не генерирует enter при клике на декоративную иконку поиска.
  if (!(event.target instanceof Element)) return;

  // Клики по полю, истории и кнопке очистки сохраняют прежнее поведение.
  if (!event.target.closest('.search-icon')) return;

  void handleSearch();
};

/** Передаёт прокрутку активному режиму пагинации таблицы. */
const callPagination = (event: Event): void => {
  if (props.windowPagination) {
    void props.windowPagination.handleScroll(event);
    return;
  }
  state.loader = true;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: props.totalItemsCount,
    itemsLength: props.itemsLength,
    state: state,
    scrollElement: `.${props.type} .scroll-wrapper__slot`
  });

  state.loader = false;
};

onMounted(async () => {
  clearFilters();
  await updateData();
});

defineExpose({
  clearFilters
});
</script>
<style scoped>
.data-items {
  --primary: var(--surface-overlay);
  background: var(--primary);
  display: flex;
  gap: 30px;
  border-radius: 5px;
  padding: 10px 15px;
  margin-bottom: 10px;
  margin-top: 15px;

  & .data-items__count {
    color: var(--text-primary);
    margin-left: 3px;
  }

  & span {
    color: var(--text-secondary);
    font-size: 16px;
  }
}

.base-pagination-table {
  display: grid;
  justify-items: center;
  background: var(--background, var(--surface-overlay));
  border-radius: 10px;
  align-content: start;
}

.base-pagination-table__heading {
  display: grid;
  justify-items: center;
  background: var(--background, var(--surface-overlay));
  width: 100%;
  z-index: 1;
  border-radius: 10px;

  & h3 {
    color: var(--text-brand);
    font-weight: bold;
    font-size: 16px;
    margin: 15px;
  }
}

.base-pagination-table__wrapper {
  padding-right: 9px;
  margin-top: 0;
  margin-bottom: 12px;
  margin-left: 12px;
}

.base-pagination-table__wrapper:has(.scroll-wrapper__track_vertical) {
  padding-right: 0;
}
.base-pagination-table__table {
  height: calc(100vh - 380px);
  --th-vertical-padding: 13px;
  --th-horizontal-padding: 8px;
  --td-vertical-padding: 11.5px;
  --td-horizontal-padding: 8px;
}

@media screen and (width<=1000px) {
  .base-pagination-table__wrapper {
    width: auto;
  }
}
</style>
