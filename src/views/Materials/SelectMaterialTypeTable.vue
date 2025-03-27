<template>
  <div :class="`base-pagination-table ${type}`">
    <div class="base-pagination-table__wrapper">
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
                  placeholder="Поиск по наименованию"
                  v-model="state.searchString"
                  :showHistory="true"
                />
              </td>
            </tr>
          </thead>
          <tbody
            class="table-yui-kit__tbody"
            @scroll="e => nextTick(() => callPagination(e))"
            ref="scroll"
          >
            <tr
              v-for="mat in items"
              :key="mat.id"
              :class="['table-yui-kit__tr', { active: isActiveId === mat.id }]"
              @click="() => handleClick(mat)"
            >
              <td class="table-yui-kit__td">
                {{ mat.name }}
                <span class="warning-block" v-if="mat.attention">
                  <YIcon name="alert-triangle" width="20" height="20" />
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
import { ISelectFromTableProps } from '@/UI/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import { useMaterialStore } from '@/stores/material';

const emit = defineEmits(['change']);

const props = withDefaults(defineProps<ISelectFromTableProps>(), {
  title: '',
  subTypeId: 0,
  typeId: 0,
  type: PaginationTableTypes.type,
  defaultSelected: null
});

const state = reactive({
  page: 0,
  searchString: '',
  isTableScrolling: false,
  typeId: computed(() => props.rootParentId),
  subTypeId: computed(() => props.parentId),
  defaultSelected: computed(() => props.defaultSelected),
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  )
});

const items = computed(() =>
  state.defaultSelected
    ? [state.defaultSelected]
    : props.type === PaginationTableTypes.type
      ? state.allTypeMaterials
      : state.allSubTypeMaterial
);

const count = computed(() =>
  state.defaultSelected
    ? 1
    : props.type === PaginationTableTypes.type
      ? state.getMaterialTypesCount
      : state.getSubtypeMaterialsCount
);

const isActiveId = computed(() =>
  props.type === PaginationTableTypes.type ? state.typeId : state.subTypeId
);

const { type, title } = toRefs(props);

const scroll = ref<HTMLElement | null>(null);

const materialStore = useMaterialStore();

const handleClick = async entity => {
  if (props.type === PaginationTableTypes.subtype) {
    entity.type = state.allTypeMaterials.find(
      t => t.id === entity.typeMaterials?.[0]?.id
    );
  }

  emit('change', entity);
};

const clearPaginationData = () => {
  state.page = 0;
};

const updateData = async () => {
  const params = {
    page: state.page,
    instans: 0,
    searchString: state.searchString,
    subTypeId: state.subTypeId,
    typeId: state.typeId
  };

  if (type.value === PaginationTableTypes.type) {
    await materialStore.fetchAllTypeMaterialPagination(params);
  } else if (type.value === PaginationTableTypes.subtype) {
    await materialStore.fetchAllSubtypeMaterialPagination(params);
  }
};

const paginationFetch = async () => {
  state.page += 1;
  await updateData();
};

const callPagination = (event: Event): void => {
  if (scroll.value.scrollTop > 0) {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: count.value,
      allFilesLength: items.value.length,
      state: state,
      scrollElement: `.${type.value}`,
      el: document
    });
  }
};

onMounted(async () => {
  await updateData();
});

watch(
  () => state.typeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => state.subTypeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => state.searchString,
  async () => {
    state.page = 0;
    await updateData();
  }
);
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.base-pagination-table {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  border-radius: 10px;
  align-content: start;
  overflow: hidden;
}

.base-pagination-table__heading {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  width: 100%;
  z-index: 1;
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid #e2e2e2;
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

table.table-yui-kit > tbody {
  margin-bottom: 10px;
}

table.table-yui-kit > tbody > tr.table-yui-kit__tr {
  cursor: pointer;
}

div.table-yui-kit__border {
  overflow: hidden;
  box-sizing: content-box;
}

th.table-yui-kit__th {
  border-radius: 15px 15px 0 0 !important;
}

table.table-yui-kit tbody.table-yui-kit__tbody {
  width: calc(100% + 10px);
  height: calc(100vh - 667px);

  & tr.table-yui-kit__tr {
    width: 100%;
  }
}
</style>
