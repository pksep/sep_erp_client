<template>
  <div :class="`scroll-table ${props.itemsGetterName}`" ref="scrollRef">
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
        <th style="font-size: 12px">Кол-во: {{ state.totalItemsCount }}</th>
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
        <tr>
          <th colspan="3" scope="col">{{ props.title }}</th>
        </tr>
        <tr>
          <th>Артикул</th>
          <th>Наименование</th>
          <th style="width: 50px">Кол-во СБ на Изделие</th>
        </tr>
        <tr>
          <td colspan="3">
            <Search
              :placeholder="'Поиск по Артиклу Артиклу и Наименованию'"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </tbody>
      <tr
        v-for="cb in state.items"
        :key="cb"
        class="td-row"
        @click="
          e =>
            emit('unmount_click_item', {
              item: cb,
              parentElement: e.target.parentElement
            })
        "
      >
        <td>{{ cb.articl }}</td>
        <td>
          {{ cb.name }}
          <span class="exclamation_item" v-if="cb.attention">!</span>
        </td>
        <td class="center">
          {{ cb.kolvo_for_product ? cb.kolvo_for_product : '' }}
        </td>
      </tr>
      <tr>
        <td></td>
        <td></td>
        <td></td>
      </tr>
    </table>
  </div>
</template>
<script setup>
import {
  onMounted,
  reactive,
  watch,
  computed,
  ref,
  onUnmounted,
  nextTick
} from 'vue';
import { useStore } from 'vuex';
import { handleScroll } from '@/js/pagination';

const store = useStore();

const emit = defineEmits(['unmount_click_item']);
const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  itemsGetterName: {
    type: String,
    default: ''
  },
  isShowResponsibleFilter: {
    type: Boolean,
    default: false
  },
  totalItemsCountGetterName: {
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
  }
});
const state = reactive({
  currentPage: 1,
  listCbedFromProps: '',
  searchData: '',
  isSortedByAttention: false,
  isSortedByDate: false,
  isSortedByOwn: false,
  isSortedByOperations: false,
  isScrolling: false,
  loader: false,
  items: computed(() => store.getters[props.itemsGetterName]),
  totalItemsCount: computed(
    () => store.getters[props.totalItemsCountGetterName]
  )
});
const scrollRef = ref(null);

watch(
  () => props.listCbed,
  async newList => {
    state.loader = true;
    clearFilters();
    state.listCbedFromProps = newList;
    await updateData();
    state.loader = false;
  }
);
watch(
  () => state.isSortedByAttention,
  () => {
    keySearch('');
  }
);

watch(
  () => state.isSortedByDate,
  () => {
    keySearch('');
  }
);

watch(
  () => state.isSortedByOwn,
  () => {
    keySearch('');
  }
);

watch(
  () => state.isSortedByOperations,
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
    listCbed: state.listCbedFromProps
  });
  state.loader = false;
};

const keySearch = async string => {
  state.loader = true;
  store.commit(props.clearAllItemsMutationName);
  state.searchData = string;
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
      state.totalItemsCount,
      state.items.length,
      changeScroll,
      state.isScrolling,
      `.${props.itemsGetterName}`,
      document
    );
    state.loader = false;
  }
};

onMounted(async () => {
  state.loader = true;
  await updateData();
  state.loader = false;
  scrollRef.value = document.querySelector(`.${props.itemsGetterName}`);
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
