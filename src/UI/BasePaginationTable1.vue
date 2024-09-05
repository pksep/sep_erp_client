<template>
  <div>
  <div class="data-items" :style="{ width: props.width }">
    <span
      >Кол-во:
      <span class="data-items__count"> {{ props.totalItemsCount }}</span></span
    >
    <span>
      Без операций:
      <span class="data-items__count">
        {{ props.withOperationsItemsCount }}
      </span>
    </span>
  </div>
  <custom-scrollbar :thumbWidth="2">
    <div
      :style="{ width: props.width }"
      :class="`base-pagination-table ${props.type}`"
      ref="scrollRef"
    >
      <h3>{{ props.title }}</h3>
      <!--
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
    />
  -->
      <MiniLoader v-if="state.loader" />
      <table class="table-yui-kit">
        <tbody>
          <slot name="header"></slot>
          <tr class="table-yui-kit__tr">
            <td class="table-yui-kit__td" colspan="3">
              <YSearch
                :placeholder="'Поиск по Артиклу и Наименованию'"
                @unmount="keySearch"
              />
            </td>
          </tr>
        </tbody>
        <slot name="table-body"> </slot>
      </table>
    </div>
  </custom-scrollbar>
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

const changeScroll = parametr => {
  state.isScrolling = parametr;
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
    handleScroll(
      event,
      paginationFetch,
      props.totalItemsCount,
      props.itemsLength,
      changeScroll,
      state.isScrolling,
      `.${props.type}`,
      document
    );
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
.scrollbar__wrapper {
  width: 551px;
}

.data-items {
  background: white;
  border-radius: 5px;
  padding: 10px 15px;
  margin-bottom: 10px;
  margin-top: 10px;
  & .data-items__count {
     color: black;
  }
  & span {
      color: #757D8A;

  }
}


.base-pagination-table {
  display: grid;
  justify-items: center;
  height: 765px;
  background: white;
  border-radius: 10px;
  border: 0.5px solid #e0e0e0;
  overflow-y: auto;
  align-content: start;
  overflow-x: hidden;
  & h3 {
    color: #77a6ff;
    font-weight: bold;
    font-size: 16px;
  }
  & table.table-yui-kit {
    width: initial;
    margin: 12px;
    overflow-y: auto;
  }
}
</style>
