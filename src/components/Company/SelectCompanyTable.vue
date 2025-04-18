<template>
  <div>
    <div class="select_company_filters">
      <FilterType
        label="По типу:"
        placeholder="Тип:"
        is="companyType"
        @change="unmountFilterTypes"
      />
      <Filter
        class="base_company__content__filter_component"
        @unmount="unmountFilterParams"
        label="По особенностям:"
        disable-sort-by-own
      />
    </div>

    <div class="select_company_table">
      <div class="table-yui-kit__border table-yui-kit-with-scroll">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead table-file-head">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored center" width="52">
                <div class="table-yui-kit__wrapp">
                  <YCheckbox
                    size="small"
                    @update:modelValue="checked => checkFileAll(checked)"
                    :modelValue="isCheckedAll()"
                  />
                </div>
              </th>
              <th class="table-yui-kit__th colored" width="677">
                Наименование
              </th>
              <th class="table-yui-kit__th colored" width="302">
                Тип компании
              </th>
            </tr>
            <tr class="table-yui-kit__tr">
              <td
                colspan="3"
                class="table-yui-kit__td table-yui-kit__td-search"
              >
                <YSearch
                  placeholder="Поиск по наименованию"
                  v-model="state.searchString"
                  @input="keySearch"
                  show-history
                />
              </td>
            </tr>
          </thead>

          <tbody
            class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
            @scroll="e => nextTick(() => callPagination(e))"
            ref="tbodyRef"
          >
            <tr
              v-for="company in filteredCompanies"
              :key="company.id"
              class="table-yui-kit__tr"
              @click="checkCompany(company)"
            >
              <td class="table-yui-kit__td center" width="52" @click.stop>
                <div class="table-yui-kit__wrapper">
                  <YCheckbox
                    size="small"
                    @update:modelValue="checkCompany(company)"
                    :modelValue="isChecked(company.id)"
                  />
                </div>
              </td>
              <td class="table-yui-kit__td" width="677">
                {{ company.name }}
                <span class="warning-block small" v-if="company.attention">
                  <YIcon name="alert-triangle" width="16" height="16" />
                </span>
              </td>
              <td class="table-yui-kit__td" width="302">
                <div class="badges">
                  <YBadges
                    v-if="company.type.includes(EnumCompanyType.buyer)"
                    text="Покупатель"
                    type="green"
                    readonly
                    disabled
                  />
                  <YBadges
                    v-if="company.type.includes(EnumCompanyType.provider)"
                    text="Поставщик"
                    type="blue"
                    readonly
                    disabled
                  />
                  <YBadges
                    v-if="company.type.includes(EnumCompanyType.dealer)"
                    text="Дилер"
                    type="violet"
                    readonly
                    disabled
                  />
                  <YBadges
                    v-if="company.type.length === 0"
                    text="Не выбрано"
                    type="orange"
                    readonly
                  />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <YButton
      size="small"
      class="add_button"
      @click="setSelected"
      :disabled="!state.checkedCompanies.length"
    >
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="plus" />
      </template>
      Добавить
    </YButton>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { useCompanyStore } from '@/stores/company';
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { ISelectCompanyTableProps } from '@/components/Company/interfaces/interface';
import FilterType from '@/UI/FilterType.vue';
import Filter from '@/UI/Filter.vue';
import { ModelCompany, EnumCompanyType } from '@sep-erp-server/zod-shared';

const companyStore = useCompanyStore();

const emit = defineEmits(['select']);
const props = withDefaults(defineProps<ISelectCompanyTableProps>(), {
  selectedCompanies: () => []
});

const state = reactive({
  currentPage: 0,
  searchString: '',
  loader: false,
  allCompanies: computed(() => companyStore.allCompanies),
  allCompaniesCount: computed(() => companyStore.allCompaniesCount),
  checkedCompanies: [],
  selectedCompanies: [],
  params: null
});

const tbodyRef = ref<HTMLTableSectionElement | null>(null);

const filteredCompanies = computed(() =>
  state.allCompanies.filter(
    p => !state.selectedCompanies.some(s => s.id === p.id)
  )
);
const unmountFilterParams = async (params): Promise<void> => {
  state.currentPage = 0;
  state.params = {
    ...state.params,
    ...params
  };
  await updateData();
};

const unmountFilterTypes = async (types: string[]): Promise<void> => {
  state.currentPage = 0;
  state.params = {
    ...state.params,
    filterByTypes: types
  };
  await updateData();
};

const isChecked = (id: number) => state.checkedCompanies.some(p => p.id === id);

const checkCompany = (company: ModelCompany) => {
  if (!isChecked(company.id)) {
    state.checkedCompanies = [...state.checkedCompanies, company];
  } else {
    state.checkedCompanies = [
      ...state.checkedCompanies.filter(p => p.id !== company.id)
    ];
  }
};

const isCheckedAll = () => {
  return (
    state.checkedCompanies.length === filteredCompanies.value.length &&
    filteredCompanies.value.length > 0
  );
};

const checkFileAll = (checked: boolean) => {
  if (checked) {
    state.checkedCompanies = [...filteredCompanies.value];
  } else {
    state.checkedCompanies = [];
  }
};

const setSelected = () => {
  state.selectedCompanies = [
    ...state.selectedCompanies,
    ...state.checkedCompanies
  ];
  emit('select', state.selectedCompanies);
  state.checkedCompanies = [];
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  await updateData();
};

const updateData = async () => {
  await companyStore.fetchAllCompaniesPagination({
    page: state.currentPage,
    searchString: state.searchString,
    ...state.params
  });

  if (state.currentPage === 0) {
    tbodyRef.value.scrollTop = 1;
  }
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
    filesCount: state.allCompaniesCount,
    allFilesLength: state.allCompanies.length,
    state: state,
    scrollElement: '.table-yui-kit__tbody-with-scroll',
    el: document
  });
};

onMounted(async () => {
  state.loader = true;
  state.selectedCompanies = props.selectedCompanies;
  await updateData();
  state.loader = false;
});

watch(
  () => props.selectedCompanies,
  () => {
    state.selectedCompanies = props.selectedCompanies;
  }
);
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.select_company_filters {
  display: grid;
  gap: 15px;
}

.select_company_table {
  margin-top: 15px;
  background-color: #f8f9fd;
  border-radius: 5px;
  padding: 12px;
}

.table-yui-kit__border {
  overflow: visible;
}

table.table-yui-kit {
  border-radius: 15px;
  background-color: var(--white);
}

table.table-yui-kit tr.table-yui-kit__tr {
  cursor: pointer;
}

table.table-yui-kit thead.table-yui-kit__thead {
  border-radius: 15px;
  overflow: hidden;
  display: contents;
}

table.table-yui-kit tr.table-yui-kit__tr {
  height: 40px;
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
  --width: 1030px;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

:deep(
    table.table-yui-kit tr.table-yui-kit__tr:hover,
    table.table-yui-kit tr.table-yui-kit__tr.active
  ) {
  background-color: transparent;
}

.add_button {
  margin-top: 10px;
  margin-left: auto;
}

.badges {
  display: flex;
  margin: 0;
  gap: 8px;
  flex-wrap: wrap;
}

table.table-yui-kit td.table-yui-kit__td div.badges > div {
  margin: 0;
}

.table-yui-kit__wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
