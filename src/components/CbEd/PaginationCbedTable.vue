<template>
  <div class="scroll-table">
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
        <!-- <th style="font-size: 12px">Кол-во: {{ props.totalItemsCount }}</th>
        <th style="font-size: 12px">
          Без операций:
          {{ сolNotOperation(state.allCbed, state.cbedOperation) }}
        </th> -->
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
          <th colspan="3" scope="col">Сборочная единица (Тип СБ)</th>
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
        v-for="cb in props.items"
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
import { onMounted, reactive, watch } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

const emit = defineEmits(['unmount_click_item']);
const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  isShowResponsibleFilter: {
    type: Boolean,
    default: false
  },
  totalItemsCount: {
    type: Number,
    default: 0
  },
  withoutOperationsItemsCount: {
    type: Number,
    default: 0
  },
  paginationFetchName: {
    type: String,
    required: true
  }
});
const state = reactive({
  currentPage: 1,
  searchData: '',
  isSortedByAttention: false,
  isSortedByDate: false,
  isSortedByOwn: false,
  isScrollint: false,
  isSortedByOperations: false,
  loader: false
});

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

const updateData = async () => {
  state.loader = true;
  await store.dispatch(props.paginationFetchName, {
    page: state.currentPage,
    searchString: state.searchData,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    isSortedByOwn: state.isSortedByOwn,
    isSortedByOperations: state.isSortedByOperations
  });
  state.loader = false;
};

const keySearch = string => {
  state.searchData = string;
  state.currentPage = 1;
  updateData();
};

onMounted(async () => {
  state.loader = true;
  await updateData();
  state.loader = false;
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
}

table {
  font-size: 14px;
}
</style>
