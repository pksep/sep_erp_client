<template>
  <div
    :class="['pagination-table', `${props.type}`]"
    @scroll="callPagination"
    ref="scroll"
  >
    <div class="table-yui-kit__border">
      <table class="table-yui-kit">
        <thead class="table-yui-kit__thead">
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored">
              {{ props.title }}
            </th>
          </tr>
          <tr class="table-yui-kit__tr">
            <td class="table-yui-kit__td table-yui-kit__td-search">
              <YSearch
                :placeholder="`Поиск по наименованиям`"
                @input="keySearch"
                :showHistory="true"
              />
            </td>
          </tr>
        </thead>
        <MiniLoader v-if="state.loader" />
        <tbody v-else>
          <tr
            v-for="item in props.items"
            :class="[
              'table-yui-kit__tr',
              { active: isActiveRow(mat, props.entityTypes).value },
              { passive: isPassiveRow(mat).value },
              { ban: item?.ban }
            ]"
            :key="item"
            @click="() => handleClick(mat, type)"
          >
            <td class="table-yui-kit__td">
              {{ item.name }}
              <span class="warning-block" v-if="item.attention">
                <YIcon name="alert-triangle" />
              </span>
            </td>
          </tr>
          <tr class="table-yui-kit__empty"></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, computed, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { IPaginationTableProps } from '@/UI/interfaces/interfaces';

const emit = defineEmits([
  'unmount_clear_items',
  'change',
  'sortToMyObject',
  'paginationFunction'
]);
const props = withDefaults(defineProps<IPaginationTableProps>(), {
  showSearch: true,
  items: () => [],
  type: '',
  title: '',
  height: 60,
  attention: false,
  isTypeTable: false,
  isScrolling: false,
  isMainTable: false,
  hide_filter_responsibil: true,
  count: 0,
  instans: 0,
  subTypeId: null,
  typeId: null
});

const state = reactive({
  page: 0,
  loader: false,
  searchString: '',
  isScrolling: false,
  filterByAttention: false,
  filtereByOwn: false,
  filterByTime: false,
  typeIdFromProps: null,
  subtypeIdFromProps: null
});

const scrollToTop = (): void => {
  if (!scroll.value) return;
  scroll.value.scrollTop = 0;
};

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
    if (newValue !== oldValue && !props.isTypeTable && newValue !== null) {
      state.typeIdFromProps = newValue;
      state.subtypeIdFromProps = null;
      clearPaginationData();
      await updateData();
    }
  }
);
watch(
  () => props.subTypeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue && props.isMainTable && newValue !== null) {
      state.subtypeIdFromProps = newValue;
      clearPaginationData();
      await updateData();
    }
  }
);

const isActiveRow = (mat: any, entityTypes) => {
  return computed(() => {
    Object.values(entityTypes).map(entity => {
      if (props.type === entity) {
        if (!state.subTypeId) {
          return mat.id === state.typeId;
        } else if (!state.baseId) {
          return mat.id === state.subtypeId;
        } else {
          return mat.id === state.baseId;
        }
      }
    });
    return false;
  });
};

/*
const isPassiveRow = (mat: any) => {
  return computed(() => {
    if (
      type.value === MaterialEntitiesTypes.materialType &&
      subtypeMaterialId.value
    ) {
      return mat.id === typeMaterialId.value;
    }
    if (
      type.value === MaterialEntitiesTypes.materialSubType &&
      materialId.value
    ) {
      return mat.id === subtypeMaterialId.value;
    }
    return false;
  });
};
*/

const clickItem = (e, item) => {
  emit('change', {
    id: item.id,
    type: props.type
  });
};

const clearFilters = async () => {
  state.loader = true;
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const clearPaginationData = () => {
  scrollToTop();
  state.searchString = '';
  state.page = 0;
  emit('unmount_clear_items');
};

const keySearch = async key => {
  clearPaginationData();
  state.searchString = String(key);
  await updateData();
};

const updateData = async () => {
  state.loader = true;
  const data: any = {
    page: state.page,
    searchString: state.searchString,
    subTypeId: state.subtypeIdFromProps,
    typeId: state.typeIdFromProps
  };
  if (props.instans) {
    data.instance_type = props.instans;
  }
  await emit('paginationFunction', data);
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};
const callPagination = async event => {
  state.loader = true;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: props.count,
    allFilesLength: props.items?.length,
    state: state,
    scrollElement: `.${props.type}`,
    el: document
  });

  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  clearFilters();
  await updateData();
  state.loader = false;
});

defineExpose({
  clearFilters
});
</script>

<style scoped>
.pagination-table {
  border-radius: 10px;
  display: grid;
  justify-items: center;
  height: 58vh;
  overflow-y: auto;
  overflow-x: hidden;
  width: 27.8vw;
  background: white;
}

div.table-yui-kit__border {
  margin: 12px;
  width: 26.6vw;
}
</style>

<style>
table.table-yui-kit {
  min-height: 50vh;
  font-size: 14px;
}

table.table-yui-kit td.table-yui-kit__td {
  border: initial;
  text-align: left;
  white-space: pre-wrap !important;
}

table.table-yui-kit th.table-yui-kit__th {
  height: 66px;
  color: #1d2433;
  font-size: 14px;
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid #e0e0e0;
  }
}

.warning-block {
  float: right;
  color: #ffb833;
  margin: 0 8px;
  vertical-align: middle;
}
</style>
