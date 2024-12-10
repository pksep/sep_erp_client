<template>
  <div
    :class="`pagination-tables__table ${type}`"
    @scroll="e => nextTick(() => callPagination(e))"
    ref="scroll"
  >
    <div class="pagination-tables__table__wrapper">
      <div class="table-yui-kit__border">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored">
                {{ title }}
              </th>
            </tr>
            <tr class="table-yui-kit__tr">
              <td class="table-yui-kit__td table-yui-kit__td-search">
                <YSearch
                  placeholder="Поиск по наименованиям"
                  v-model="state.searchString"
                  :showHistory="true"
                />
              </td>
            </tr>
          </thead>
          <MiniLoader v-if="state.loader" />
          <tbody v-else>
            <tr
              v-for="mat in items"
              :key="mat.id"
              :class="[
                'table-yui-kit__tr',
                { active: isActiveRow(mat).value },
                { passive: isPassiveRow(mat).value }
              ]"
              @click="() => handleClick(mat, type)"
            >
              <td class="table-yui-kit__td">
                {{ mat.name }}
                <span class="warning-block" v-if="mat.attention">
                  <YIcon name="alert-triangle" />
                </span>
              </td>
            </tr>
            <tr class="table-yui-kit__empty"></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import {
  onMounted,
  reactive,
  ref,
  toRefs,
  watch,
  nextTick,
  computed
} from 'vue';
import { handleScroll } from '@/utils/pagination';
import { IPaginationTableProps } from '@/UI/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

const emit = defineEmits(['unmountClearItems', 'paginationFunction', 'change']);

const props = withDefaults(defineProps<IPaginationTableProps>(), {
  items: () => [],
  title: '',
  count: 0,
  subTypeId: null,
  typeId: null,
  itemId: null,
  attention: false,
  hide_filter_responsibil: true,
  instans: 0
});

const state = reactive({
  isActive: false,
  loader: false,
  page: 1,
  searchString: '',
  isTableScrolling: false
});

const scroll = ref<HTMLElement | null>(null);

const {
  items,
  type,
  title,
  count,
  instans,
  subTypeId,
  typeId,
  itemId,
} = toRefs(props);

const isActiveRow = (mat: any) => {
  return computed(() => {
    if (type.value === PaginationTableTypes.type && !subTypeId.value) {
      return mat.id === typeId.value;
    }

    if (type.value === PaginationTableTypes.subtype && !itemId.value) {
      return mat.id === subTypeId.value;
    }

    if (type.value === PaginationTableTypes.item) {
      return mat.id === itemId.value;
    }

    return false;
  });
};

const isPassiveRow = (mat: any) => {
  return computed(() => {
    if (type.value === PaginationTableTypes.type && subTypeId.value) {
      return mat.id === typeId.value;
    }

    if (type.value === PaginationTableTypes.subtype && itemId.value) {
      return mat.id === subTypeId.value;
    }

    return false;
  });
};

const handleClick = async (entity, type) => {
  emit('change', {
    id: entity.id,
    type,
    active: isActiveRow(entity).value
  });
};

const scrollTop = (): void => {
  if (!scroll.value) return;
  scroll.value.scrollTop = 0;
};

const clearFilters = async () => {
  state.loader = true;
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const clearPaginationData = () => {
  emit('unmountClearItems');
  scrollTop();
  state.searchString = '';
  state.page = 1;
};

const updateData = async () => {
  state.loader = true;
  await emit('paginationFunction', {
    page: state.page,
    instans: instans.value,
    searchString: state.searchString,
    subTypeId: props.subTypeId,
    typeId: props.typeId
  });
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};

const callPagination = async event => {
  if (scroll.value.scrollTop > 0) {
    state.loader = true;
    await handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: count.value,
      allFilesLength: items.value.length,
      state: state,
      scrollElement: `.${type.value}`,
      el: document
    });

    state.loader = false;
  }
};

onMounted(async () => {
  emit('unmountClearItems');
  await updateData();
});

watch(
  () => props.instans,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => props.typeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue && type.value !== PaginationTableTypes.type) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => props.subTypeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue && type.value === PaginationTableTypes.item) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => state.searchString,
  async () => {
    emit('unmountClearItems');
    state.page = 1;
    await updateData();
  }
);

watch(
  () => props.filterParams,
  async () => {
    clearPaginationData();
    await updateData();
  },
  { deep: true }
);

defineExpose({
  clearFilters
});
</script>
<style scoped>
div.table-yui-kit__border {
  width: 26.9vw;
}

span.warning-block {
  color: #ffb833;
  margin: 0 8px;
  vertical-align: middle;
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid #e2e2e2;
  }
}

.table-yui-kit {
  font-size: 14px;
  margin-top: 0;
  border: none;
  height: 45vh;
  table-layout: fixed;

  & td {
    text-align: left;
  }
}

.pagination-tables__table__wrapper {
  padding: 12px;
}

.pagination-tables__table {
  width: 28.3vw;
  border-radius: 10px;
  background: white;
  overflow-y: auto;
  height: 58vh;
}

table.table-yui-kit th.table-yui-kit__th {
  height: 66px;
  color: #1d2433;
  font-size: 14px;
}

table.table-yui-kit > tbody > tr.table-yui-kit__tr {
  cursor: pointer;
}
</style>
