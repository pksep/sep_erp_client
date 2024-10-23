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
              @click="e => activeToggle(e.target.parentElement, mat, type)"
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
import { onMounted, reactive, ref, toRefs, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { MaterialEntitiesTypes } from './enums/enums.ts';
import { ITableMaterialProps } from '@/components/Materials/interfaces/interfaces';

const emit = defineEmits([
  'unmount_clear_items',
  'paginationFunction',
  'change'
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
  subtypeMaterialIdFromProps: null
});

const selectedTdElement = ref<HTMLElement | null>(null);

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
    type.value !== MaterialEntitiesTypes.materialType &&
    newValue !== null
  ) {
    state.typeMaterialIdFromProps = newValue;
    state.activeTd = null;
    clearPaginationData();
    await updateData();
  }
});

watch(subtypeMaterialId, async (newValue, oldValue) => {
  if (
    newValue !== oldValue &&
    type.value === MaterialEntitiesTypes.material &&
    newValue !== null
  ) {
    state.subtypeMaterialIdFromProps = newValue;
    state.activeTd = null;
    clearPaginationData();
    await updateData();
  }
});

const changeTdActive = (type: MaterialEntitiesTypes) => {
  if (selectedTdElement.value == null) return;
  if (props.type != type) {
    selectedTdElement.value.classList.replace('active', 'passive');
  } else {
    selectedTdElement.value.classList.add('active');
  }
  if (
    Object.keys(MaterialEntitiesTypes).indexOf(props.type) >
    Object.keys(MaterialEntitiesTypes).indexOf(type)
  ) {
    selectedTdElement.value?.classList.remove('passive');
  }
};

const activeToggle = (e, entity, type) => {
  selectedTdElement.value?.classList.remove('active');
  selectedTdElement.value?.classList.remove('passive');
  selectedTdElement.value = e;
  emit('change', {
    id: entity.id,
    type
  });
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
  changeTdActive,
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
  height: 45vh;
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

table.table-yui-kit th.table-yui-kit__th {
  height: 66px;
  color: #1d2433;
  font-size: 14px;
}

table.table-yui-kit > tbody > tr.table-yui-kit__tr {
  cursor: pointer;
}

.ps__thumb-x,
.ps__rail-x {
  display: none !important;
}

:global(.ps__thumb-y) {
  min-height: 30px;
}
</style>
