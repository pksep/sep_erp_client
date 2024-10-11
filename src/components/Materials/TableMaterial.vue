<template>
  <div :class="`material-tables__table ${type}`">
    <YScroll
      :style="{ height: '58vh', width: '27.4vw' }"
      :railStyle="{
        y: {
          right: '0px'
        }
      }"
      @scroll="callPagination"
    >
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
              v-for="mat in items"
              class="table-yui-kit__tr"
              :key="mat.id"
              @click="e => active(e.target.parentElement, mat, type)"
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
    </YScroll>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, toRefs, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { eSelectSpan } from '@/utils/methods';
import { ITableMaterialProps } from '@/components/Materials/interfaces/interfaces';

const emit = defineEmits([
  'unmount_clear_items',
  'paginationFunction',
  'clickMat'
]);
const props = withDefaults(defineProps<ITableMaterialProps>(), {
  items: () => [],
  title: '',
  count: 0,
  subtypeMaterialId: null,
  typeMaterialId: null,
  attention: false,
  hide_filter_responsibil: true,
  instans: 0
});

const state = reactive({
  isActive: false,
  loader: false,
  page: 1,
  searchString: '',
  isTableScrolling: false,
  typeMaterialIdFromProps: null,
  activeTd: null,
  active: {
    type: null,
    subType: null,
    material: null
  },
  subtypeMaterialIdFromProps: null
});

const {
  items,
  type,
  title,
  count,
  instans,
  subtypeMaterialId,
  typeMaterialId
} = toRefs(props);

watch(instans, async (newValue, oldValue) => {
  if (newValue !== oldValue) {
    clearPaginationData();
    state.activeTd = null;
    await updateData();
  }
});

watch(typeMaterialId, async (newValue, oldValue) => {
  if (
    newValue !== oldValue &&
    type.value !== 'typeMaterial' &&
    newValue !== null
  ) {
    state.typeMaterialIdFromProps = newValue;
    state.activeTd = null;
    clearPaginationData();
    await updateData();
  }
});
watch(subtypeMaterialId, async (newValue, oldValue) => {
  if (newValue !== oldValue && type.value === 'material' && newValue !== null) {
    state.subtypeMaterialIdFromProps = newValue;
    state.activeTd = null;
    clearPaginationData();
    await updateData();
  }
});

const active = (e, mat, type) => {
  emit('clickMat', mat, type);
  switch (type) {
    case 'typeMaterial':
      state.active.type = eSelectSpan(state.active.type, e, 'active');
      state.active.type.id = mat.id;
      break;
    case 'subtypeMaterial':
      state.active.subType = eSelectSpan(state.active.subType, e, 'active');
      state.active.subType.id = mat.id;
      if (
        state.active.type &&
        state.active.type?.classList.contains('active')
      ) {
        state.active.type.classList.replace('active', 'passive');
      }
      break;
    default:
      state.active.material = eSelectSpan(state.active.material, e, 'active');
      state.active.material.id = mat.id;
  }

  if (
    state.active &&
    Object.values(state.active).find(id => id != null) === mat.id
  ) {
    e.classList.remove('active');
  }
};

const clearFilters = async () => {
  state.loader = true;
  state.subtypeMaterialIdFromProps = null;
  state.typeMaterialIdFromProps = null;
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const clearPaginationData = () => {
  state.searchString = '';
  state.page = 1;
  emit('unmount_clear_items');
};

const keySearch = async key => {
  clearPaginationData();
  state.activeTd = null;
  state.searchString = String(key);
  await updateData();
};

const updateData = async () => {
  state.loader = true;
  await emit('paginationFunction', {
    page: state.page,
    instans: instans.value,
    searchString: state.searchString,
    subtypeMaterialId: state.subtypeMaterialIdFromProps,
    typeMaterialId: state.typeMaterialIdFromProps
  });
  state.loader = false;
};
const changeTableScroll = parametr => {
  state.isTableScrolling = parametr;
};
const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};
const callPagination = async event => {
  state.loader = true;
  await handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: count.value,
    allFilesLength: items.value.length,
    changeIsScrol: changeTableScroll,
    isScrolling: state.isTableScrolling,
    scrollElement: `.${type.value}`,
    el: document
  });

  state.loader = false;
};
onMounted(async () => {
  emit('unmount_clear_items');
  await updateData();
});

defineExpose({
  clearFilters
});
</script>
<style scoped>
div.table-yui-kit__border {
  overflow: clip !important;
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
  table-layout: fixed;
  & td {
    text-align: left;
  }
}

.material-tables__table {
  padding: 12px;
  width: 28.3vw;
  border-radius: 10px;
  background: white;
  overflow-y: auto;
  height: 58vh;
}

.ps__thumb-x,
.ps__rail-x {
  display: none !important;
}
</style>
