<template>
  <div
    :style="{ width: props.width }"
    :class="`scroll-table ${props.type}`"
    ref="scrollRef"
    data-testid="BasePaginationTable-ScrollTable-Container"
  >
    <QuickFilter
      @attention="
        () => {
          state.isSortedByAttention = !state.isSortedByAttention;
        }
      "
      @date_first="
        () => {
          state.isSortedByDate = !state.isSortedByDate;
        }
      "
      @my_object="
        () => {
          state.isSortedByOwn = !state.isSortedByOwn;
        }
      "
      :hide_filter_responsibil="props.isShowResponsibleFilter"
      :data-testid="`BasePaginationTable${toPascalCase(props.type)}-QuickFilter-Component`"
    />
    <MiniLoader
      v-if="state.loader"
      :data-testid="`BasePaginationTable${toPascalCase(props.type)}-MiniLoader-Component`"
    />
    <table
      :data-testid="`BasePaginationTable${toPascalCase(props.type)}-Table-Component`"
    >
      <thead>
        <tr
          :data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableHeader-Row`"
        >
          <th
            style="font-size: 12px"
            :data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableHeader-TotalItemsCount`"
          >
            Кол-во: {{ props.totalItemsCount }}
          </th>
          <th
            style="font-size: 12px"
            :data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableHeader-WithOperationsItemsCount`"
          >
            Без операций:
            {{ props.withOperationsItemsCount }}
          </th>
          <th
            style="font-size: 12px"
            :data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableHeader-SortOperations`"
          >
            <span
              class="hover tooltip"
              :data-testid="`BasePaginationTable${toPascalCase(props.type)}-View`"
              @click="
                () => {
                  state.isSortedByOperations = !state.isSortedByOperations;
                }
              "
              >Сортировать
              <span
                class="tooltiptext"
                :data-testid="`BasePaginationTable${toPascalCase(props.type)}-View`"
                >Показать
                {{ state.isSortedByOperations ? 'все' : 'без операций' }}</span
              ></span
            >
          </th>
        </tr>
      </thead>
      <tbody
        class="fixed_table_10"
        :data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableBody-Fixed`"
      >
        <slot name="header" />
        <tr
          :data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableBody-SearchRow`"
        >
          <td
            colspan="3"
            :data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableRow-Search`"
          >
            <Search
              :placeholder="'Поиск по Артиклу Артиклу и Наименованию'"
              @unmount="keySearch"
              :data-testid="`BasePaginationTable${toPascalCase(props.type)}-Search-Component`"
            />
          </td>
        </tr>
      </tbody>
      <tbody
        :data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableBody-Dynamic`"
      >
        <slot name="table-body" />
        <tr
          :data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableBody-EmptyRowTr`"
        >
          <td
            :data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableBody-EmptyRow`"
          ></td>
          <td
            data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableBody-EmptyRow`"
          ></td>
          <td
            data-testid="`BasePaginationTable${toPascalCase(props.type)}-TableBody-EmptyRow`"
          ></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, watch, ref, onUnmounted, nextTick } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { IBasePaginationTableProps } from '@/UI/interfaces/interfaces';

const emit = defineEmits(['paginationFetch', 'clearAllItemsMutation']);
const props = withDefaults(defineProps<IBasePaginationTableProps>(), {
  width: '470px',
  itemsLength: 0,
  isShowResponsibleFilter: true,
  totalItemsCount: 0,
  withOperationsItemsCount: 0,
  listCbed: () => [],
  listDetal: () => []
});

const state = reactive({
  currentPage: 1,
  searchData: '',
  isSortedByAttention: false,
  isSortedByDate: false,
  isSortedByOwn: false,
  isSortedByOperations: false,
  isScrolling: false,
  loader: false
});
const scrollRef = ref(null);

watch(
  () => props.listDetal,
  async () => {
    state.loader = true;
    clearFilters();
    await updateData();
    state.loader = false;
  }
);
watch(
  () => props.listCbed,
  async () => {
    state.loader = true;
    clearFilters();
    await updateData();
    state.loader = false;
  }
);
watch(
  [
    () => state.isSortedByAttention,
    () => state.isSortedByDate,
    () => state.isSortedByOwn,
    () => state.isSortedByOperations
  ],
  () => {
    keySearch('');
  }
);

const toPascalCase = str =>
  str.replace(/(?:^\w|[\s_-]\w)/g, m => m.toUpperCase()).replace(/[\s_-]/g, '');

const clearFilters = () => {
  emit('clearAllItemsMutation');
  state.isSortedByAttention = false;
  state.isSortedByDate = false;
  state.isSortedByOperations = false;
  state.isSortedByOwn = false;
  state.searchData = '';
  state.currentPage = 1;
};

const updateData = async () => {
  state.loader = true;
  await emit('paginationFetch', {
    page: state.currentPage,
    searchString: state.searchData,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    isSortedByOwn: state.isSortedByOwn,
    isSortedByOperations: state.isSortedByOperations,
    listCbed: JSON.stringify(props.listCbed),
    listDetal: JSON.stringify(props.listDetal)
  });
  state.loader = false;
};

const keySearch = async string => {
  state.loader = true;
  emit('clearAllItemsMutation');
  state.searchData = string.trim();
  state.currentPage = 1;
  await updateData();
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};

const callPagination = event => {
  if (scrollRef.value) {
    state.loader = true;
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: props.totalItemsCount,
      allFilesLength: props.itemsLength,
      state: state,
      scrollElement: `.${props.type}`,
      el: document
    });

    state.loader = false;
  }
};

onMounted(async () => {
  state.loader = true;
  clearFilters();
  await updateData();
  state.loader = false;
  scrollRef.value = document.querySelector(`.${props.type}`);
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPagination);
    }
  });
});

onUnmounted(() => {
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPagination);
    }
  });
});
</script>
<style scoped>
.table-base-detal {
  float: left;
  width: 100%;
}

td {
  height: 10px;
}

.scroll-table {
  height: 700px;
  position: relative;
}

table {
  font-size: 14px;
}
</style>
