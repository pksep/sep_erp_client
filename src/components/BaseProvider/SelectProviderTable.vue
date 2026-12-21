<template>
  <div>
    <div class="table-yui-kit__border table-yui-kit-with-scroll">
      <YTable
        class="select-provider-table__table"
        @unmount-scroll="callPagination"
      >
        <template #head>
          <YHeadTableRow>
            <YTableTh
              class="select-provider-table__th select-provider-table__th_checkbox"
              data-tour-id="SelectProviderTable-Column-Stolbec1-1"
            >
              <div class="select-provider-table__wrapper">
                <YCheckbox
                  data-tour-id="SelectProviderTable-SelectAll"
                  size="small"
                  :model-value="isCheckedAll()"
                  @update:model-value="checked => checkFileAll(checked)"
                />
              </div>
            </YTableTh>

            <YTableTh
              class="select-provider-table__th select-provider-table__th_inn"
              data-tour-id="SelectProviderTable-Column-Inn-2"
            >
              ИНН
            </YTableTh>

            <YTableTh
              class="select-provider-table__th select-provider-table__th_name"
              data-tour-id="SelectProviderTable-Column-NaimenovaniePostavschika-3"
            >
              Наименование поставщика
            </YTableTh>
          </YHeadTableRow>
        </template>

        <template #search>
          <YSearch
            v-model="state.searchData"
            data-tour-id="SelectProviderTable-Filter-PoiskPoInnINaimenovaniyu-1"
            placeholder="Поиск по ИНН и наименованию"
            show-history
            @enter="keySearch"
          />
        </template>

        <template #body>
          <YTableRow
            v-for="provider in filteredProviders"
            :key="provider.id"
            :class="[, { active: isChecked(provider.id) }]"
            @click="checkProvider(provider, !isChecked(provider.id))"
          >
            <YTableTd
              class="select-provider-table__td"
              @click.stop="checkProvider(provider, !isChecked(provider.id))"
            >
              <div class="select-provider-table__wrapper">
                <YCheckbox
                  size="small"
                  :model-value="isChecked(provider.id)"
                  @update:model-value="
                    checked => checkProvider(provider, checked)
                  "
                />
              </div>
            </YTableTd>

            <YTableTd>
              {{ provider.inn }}
            </YTableTd>

            <YTableTd>
              {{ provider.name }}
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>

    <YButton
      class="add_button"
      data-tour-id="SelectProviderTable-Button-Dobavit-1"
      size="small"
      :disabled="!state.checkedProviders.length"
      @click="setSelected"
    >
      <template v-slot:left-icon>
        <YIcon height="16" name="plus" width="16" />
      </template>
      Добавить
    </YButton>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';

import { computed, onMounted, reactive, watch } from 'vue';
import { ITableProviderProps } from '@/components/BaseProvider/interfaces/interfaces';
import { EnumCompanyType, ModelCompany } from '@pksep/zod-shared';
import { useCompanyTable } from '@/extensions/use-company-table';

const companyTable = useCompanyTable();

const emit = defineEmits(['select']);
const props = withDefaults(defineProps<ITableProviderProps>(), {
  materialProviders: () => [],
  selectedProviders: () => []
});

const state = reactive({
  searchData: '',
  currentPage: 0,
  searchString: '',
  loader: false,
  isSortedByAttention: false,
  isSortedByDate: false,
  isScrolling: false,
  materialProvidersFromProps: [],
  allProvider: computed(() => companyTable.allCompanies),
  allProviderCount: computed(() => companyTable.allCompaniesCount),
  checkedProviders: [],
  selectedProviders: []
});

const filteredProviders = computed(() =>
  state.allProvider.filter(
    p => !state.selectedProviders.some(s => s.id === p.id)
  )
);

const isChecked = (id: number) => state.checkedProviders.some(p => p.id === id);

const checkProvider = (provider: ModelCompany, checked: boolean) => {
  if (checked) {
    state.checkedProviders = [...state.checkedProviders, provider];
  } else {
    state.checkedProviders = [
      ...state.checkedProviders.filter(p => p.id !== provider.id)
    ];
  }
};

const isCheckedAll = () => {
  return (
    state.checkedProviders.length === filteredProviders.value.length &&
    filteredProviders.value.length > 0
  );
};

const checkFileAll = (checked: boolean) => {
  if (checked) {
    state.checkedProviders = [...filteredProviders.value];
  } else {
    state.checkedProviders = [];
  }
};

const setSelected = () => {
  state.selectedProviders = [
    ...state.selectedProviders,
    ...state.checkedProviders
  ];
  emit('select', state.selectedProviders);
  state.checkedProviders = [];
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  state.materialProvidersFromProps = [];
  await updateData();
};

const updateData = async () => {
  // const materialProvidersIds = state.materialProvidersFromProps.map(
  //   currentProvider => currentProvider.id
  // );
  await companyTable.fetchAllCompaniesPagination({
    page: state.currentPage,
    searchString: state.searchString,
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    filterByTypes: [EnumCompanyType.provider]
    // materialProvidersIds: JSON.stringify(materialProvidersIds)
  });
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};
const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.allProviderCount,
    itemsLength: state.allProvider.length,
    state: state,
    scrollElement: '.table-yui-kit__tbody-with-scroll'
  });
};

watch(
  () => props.materialProviders,
  async newValue => {
    state.materialProvidersFromProps = newValue;
    state.loader = true;
    state.currentPage = 0;
    state.searchString = '';
    await updateData();
    state.loader = false;
  }
);

watch([() => state.isSortedByAttention, () => state.isSortedByDate], () => {
  keySearch('');
});

watch(
  () => props.selectedProviders,
  () => {
    state.selectedProviders = props.selectedProviders;
  }
);

onMounted(async () => {
  state.selectedProviders = props.selectedProviders;
  state.loader = true;
  await updateData();
  state.loader = false;
});
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.table-yui-kit__border {
  overflow: visible;
  border: none;
}

table.table-yui-kit {
  border-radius: 15px;
  border: 1px solid #d3d3d3;
}

table.table-yui-kit thead.table-yui-kit__thead {
  border-radius: 15px;
  overflow: hidden;
  display: contents;

  & tr.table-yui-kit__tr {
    cursor: default;
  }
}

.select-provider-table__table {
  max-height: calc(100vh - 300px);
}

.select-provider-table__wrapper {
  display: flex;
  justify-content: center;
}

th.select-provider-table__th {
  height: 66px;
}

.select-provider-table__th_checkbox {
  width: 26px;
}

.select-provider-table__th_inn {
  width: 120px;
}

.select-provider-table__th_name {
  width: 384px;
}

.select-provider-table__td {
  height: 40px;
}

table.table-yui-kit tr.table-yui-kit__tr {
  height: 40px;
  &:hover {
    background-color: var(--table-surface-hover);
  }

  &.active {
    background-color: var(--table-surface-pressed);
  }
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 10px 8px;
  height: 100%;
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

:deep(.table-yui-kit tbody.table-yui-kit__tbody) {
  --width: 698px;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

.add_button {
  margin-top: 10px;
  margin-left: auto;
}
</style>
