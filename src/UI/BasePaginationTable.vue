<template>
  <div :class="`scroll-table ${props.type}`" ref="scrollRef">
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
    <MiniLoader v-if="state.loader" />
    <table v-else class="table-base-detal">
      <tr>
        <th style="font-size: 12px">Кол-во: {{ props.totalItemsCount }}</th>
        <th style="font-size: 12px">
          Без операций:
          {{ props.withOperationsItemsCount }}
        </th>
        <th style="font-size: 12px">
          <span
            class="hover tooltip"
            @click="
              () => {
                state.isSortedByOperations = !state.isSortedByOperations;
              }
            "
            >Сортировать
            <span class="tooltiptext"
              >Показать
              {{ state.isSortedByOperations ? 'все' : 'без операций' }}</span
            ></span
          >
        </th>
      </tr>
      <tbody class="fixed_table_10">
        <slot name="header"></slot>
        <tr>
          <td colspan="3">
            <Search
              :placeholder="'Поиск по Артиклу Артиклу и Наименованию'"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </tbody>
      <slot name="table-body"> </slot>
      <tr>
        <td></td>
        <td></td>
        <td></td>
      </tr>
    </table>
  </div>
</template>
<script setup>
import { onMounted, reactive, watch, ref, onUnmounted, nextTick } from 'vue';
import { useStore } from 'vuex';
import { handleScroll } from '@/js/pagination';

const store = useStore();
const props = defineProps({
  type: {
    type: String,
    default: ''
  },
  itemsLength: {
    type: Number,
    default: 0
  },
  isShowResponsibleFilter: {
    type: Boolean,
    default: false
  },
  totalItemsCount: {
    type: Number,
    default: 0
  },
  withOperationsItemsCount: {
    type: Number,
    default: 0
  },
  paginationFetchName: {
    type: String,
    required: true
  },
  clearAllItemsMutationName: {
    type: String,
    required: true
  },
  listCbed: {
    default: '',
    type: String
  },
  listDetal: {
    default: '',
    type: String
  }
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
  store.commit(props.clearAllItemsMutationName);
  state.isSortedByAttention = false;
  state.isSortedByDate = false;
  state.isSortedByOperations = false;
  state.isSortedByOwn = false;
  state.searchData = '';
  state.currentPage = 1;
};

const updateData = async () => {
  state.loader = true;
  await store.dispatch(props.paginationFetchName, {
    page: state.currentPage,
    searchString: state.searchData,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    isSortedByOwn: state.isSortedByOwn,
    isSortedByOperations: state.isSortedByOperations,
    listCbed: props.listCbed,
    listDetal: props.listDetal
  });
  state.loader = false;
};

const keySearch = async string => {
  state.loader = true;
  store.commit(props.clearAllItemsMutationName);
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
.table-base-detal {
  float: left;
  width: 470px;
}

td {
  height: 10px;
}

.scroll-table {
  height: 700px;
  width: 470px !important;
}

table {
  font-size: 14px;
}
</style>
