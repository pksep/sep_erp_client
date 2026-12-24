<template>
  <div :class="`base-pagination-table ${type}`" :data-testid>
    <div
      class="base-pagination-table__wrapper"
      :data-testid="`${dataTestid}-Wrapper`"
    >
      <YTable
        class="table-yui-kit"
        :data-testid="`${dataTestid}-Wrapper-Border-Table`"
        @unmount-scroll="callPagination"
      >
        <template #head>
          <YHeadTableRow
            class="table-yui-kit__tr"
            :data-testid="`${dataTestid}-Wrapper-Border-Table-Thead-Tr`"
          >
            <YTableTh
              class="select-material-type-table__th"
              :data-testid="`${dataTestid}-Wrapper-Border-Table-Thead-Tr-Th`"
              :data-tour-id="`${tourIdPrefix}-Column-Stolbec1-1`"
            >
              {{ title }}
            </YTableTh>
          </YHeadTableRow>
        </template>

        <template #search>
          <YSearch
            v-model="state.searchString"
            placeholder="Поиск по наименованию"
            show-history
            :data-testid="`${dataTestid}-Wrapper-Border-Table-Thead-TrSearch-Td-Search`"
            :data-tour-id="`${tourIdPrefix}-Filter-PoiskPoNaimenovaniyu-1`"
          />
        </template>

        <template #body>
          <YTableRow
            v-for="mat in items"
            :key="mat.id"
            :class="['table-yui-kit__tr', { active: isActiveId === mat.id }]"
            :data-testid="`${dataTestid}-Wrapper-Border-Table-Tbody-Tr-${mat.id}`"
            @click="() => handleClick(mat)"
          >
            <YTableTd
              class="select-material-type-table__td"
              :data-testid="`${dataTestid}-Wrapper-Border-Table-Tbody-Tr-Td`"
            >
              {{ mat.name }}
              <AlertTriangle
                v-if="mat?.attention"
                :data-testid="`${dataTestid}-Wrapper-Border-Table-Tbody-Tr-Td`"
                :text="mat?.description"
              />
            </YTableTd>
          </YTableRow>

          <YTableRow
            class="table-yui-kit__empty"
            :data-testid="`${dataTestid}-Wrapper-Border-Table-Tbody-TrEmpty`"
          />
        </template>
      </YTable>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, ref, toRefs, watch, computed } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { ISelectFromTableProps } from '@/UI/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

import AlertTriangle from '@/UI/AlertTriangle.vue';
import { useMaterialTable } from '@/extensions/use-material-table';
import type {
  TMaterialSubtypeWithCounts,
  TMaterialTypeWithCounts
} from '@/extensions/interface/material-table';

const props = withDefaults(defineProps<ISelectFromTableProps>(), {
  title: '',
  subTypeId: 0,
  typeId: 0,
  type: PaginationTableTypes.type,
  defaultSelected: null,
  dataTestid: 'SelectMaterialTypeTable',
  tourIdPrefix: 'SelectMaterialTypeTable'
});

const emit = defineEmits(['change']);

const materialTable = useMaterialTable();
const items = computed(() =>
  props.defaultSelected
    ? [props.defaultSelected]
    : props.type === PaginationTableTypes.type
      ? state.allTypeMaterials
      : state.allSubTypeMaterial
);
const count = computed(() =>
  props.defaultSelected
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
const state = reactive({
  page: 0,
  searchString: '',
  isTableScrolling: false,
  typeId: computed(() => props.rootParentId),
  subTypeId: computed(() => props.parentId),
  defaultSelected: computed(() => props.defaultSelected),
  allTypeMaterials: computed(() => materialTable.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialTable.allSubTypeMaterial),
  getMaterialTypesCount: computed(() => materialTable.getMaterialTypesCount),
  getSubtypeMaterialsCount: computed(
    () => materialTable.getSubtypeMaterialsCount
  )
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

/** Передаёт выбранную строку со связями, полученными от каталога. */
const handleClick = (
  entity: TMaterialTypeWithCounts | TMaterialSubtypeWithCounts
): void => {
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
    await materialTable.fetchAllTypeMaterialPagination(params);
  } else if (type.value === PaginationTableTypes.subtype) {
    await materialTable.fetchAllSubtypeMaterialPagination(params);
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
      itemsCount: count.value,
      itemsLength: items.value.length,
      state: state,
      scrollElement: `.${type.value}`
    });
  }
};

onMounted(async () => {
  await updateData();
});
</script>
<style scoped>
.base-pagination-table {
  display: grid;
  justify-items: center;
  background: var(--background, var(--surface-overlay));
  border-radius: 10px;
  align-content: start;
  overflow: hidden;
}

.base-pagination-table__heading {
  display: grid;
  justify-items: center;
  background: var(--background, var(--surface-overlay));
  width: 100%;
  z-index: 1;
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid var(--border-table);
  }
}

.pagination-tables__table__wrapper {
  padding: 12px;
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

.select-material-type-table__td,
.select-material-type-table__th {
  height: 40px;
}
</style>
