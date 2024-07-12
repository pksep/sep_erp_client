<template>
  <!-- <QuickFilter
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
  /> -->
  <MiniLoader v-if="state.loader" />
  <div class="table-yui-kit-heading">
    <div class="table-yui-kit-heading__text">
      <span>Кол-во: </span><span>{{ props.totalItemsCount }}</span>
    </div>
    <div class="table-yui-kit-heading__text">
      <span>Без операций:</span>
      <span>{{ props.withOperationsItemsCount }}</span>
    </div>
  </div>

  <div class="table-yui-kit-inner">
    <div class="table-yui-kit-inner-line">
      <div>
        <slot name="header"></slot>
        <div>
          <div>
            <YSearch
              :placeholder="'Поиск по Артиклу Артиклу и Наименованию'"
              @unmount="keySearch"
              :showHistory="true"
            />
          </div>
        </div>
      </div>

      <div
        :style="{ width: props.width }"
        :class="`table-yui-kit-scroll ${props.type}`"
        ref="scrollRef"
      >
        <table class="table-base-detal table-yui-kit">
          <slot name="table-body"> </slot>
          <tr>
            <td></td>
            <td></td>
            <td></td>
          </tr>
        </table>
      </div>
    </div>
  </div>
</template>
<script setup>
import { onMounted, reactive, watch, ref, onUnmounted, nextTick } from 'vue';
import { handleScroll } from '@/js/pagination';

const emit = defineEmits(['paginationFetch', 'clearAllItemsMutation']);
const props = defineProps({
  type: {
    type: String,
    default: ''
  },
  width: {
    type: String,
    default: '470px'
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
  listCbed: {
    type: Array,
    default: () => []
  },
  listDetal: {
    type: Array,
    default: () => []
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

// <div style="font-size: 12px">
//     <span
//       class="hover tooltip"
//       @click="
//         () => {
//           state.isSortedByOperations = !state.isSortedByOperations;
//         }
//       "
//       >Сортировать
//       <span class="tooltiptext"
//         >Показать
//         {{ state.isSortedByOperations ? 'все' : 'без операций' }}</span
//       ></span
//     >
//   </div>
</script>
<style scoped></style>
