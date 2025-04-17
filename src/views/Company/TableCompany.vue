<template>
  <div class="table-yui-kit__border table-yui-kit-with-scroll">
    <table class="table-yui-kit">
      <thead class="table-yui-kit__thead table-file-head">
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="52">
            <YCheckbox
              size="small"
              @update:modelValue="checked => checkCompaniesAll(checked)"
              :modelValue="isCheckedAll()"
            />
          </th>
          <th class="table-yui-kit__th colored" width="162">ИНН</th>
          <th class="table-yui-kit__th colored" width="45%">Наименование</th>
          <th class="table-yui-kit__th colored" width="25%">Тип компании</th>
          <th class="table-yui-kit__th colored" width="130">Дата создания</th>
        </tr>
        <tr class="table-yui-kit__tr">
          <td class="table-yui-kit__td table-yui-kit__td-search" colspan="5">
            <YSearch
              v-model="state.searchString"
              :placeholder="`Поиск по ИНН и наименованию`"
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
          v-for="company in state.allCompanies"
          :key="company.id"
          class="table-yui-kit__tr"
          @dblclick="openCompanyInfo(company.id)"
          @click="checkCompany(company.id)"
        >
          <td class="table-yui-kit__td center" width="52" @click.stop>
            <YCheckbox
              size="small"
              @update:modelValue="checkCompany(company.id)"
              :modelValue="isChecked(company.id)"
            />
          </td>
          <td class="table-yui-kit__td" width="162">{{ company.inn }}</td>
          <td class="table-yui-kit__td" width="45%">
            {{ company.name }}
            <span class="warning-block small" v-if="company.attention">
              <YIcon name="alert-triangle" width="16" height="16" />
            </span>
          </td>
          <td class="table-yui-kit__td" width="25%">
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
          <td class="table-yui-kit__td" width="130">
            {{ new Date(company.createdAt).toLocaleDateString('ru-RU') }}
          </td>
        </tr>
      </tbody>
    </table>

    <ModalCompany
      v-if="state.showModal"
      :id="state.selectedCompanyId"
      @close="closeModal"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import { useCompanyStore } from '@/stores/company';
import { EnumCompanyType } from '@sep-erp-server/zod-shared';
import { ITableCompanyProps } from '@/views/Company/interfaces/interface';

const companyStore = useCompanyStore();

const emit = defineEmits(['select']);

const props = withDefaults(defineProps<ITableCompanyProps>(), {
  params: () => ({
    isSortedByAttention: false,
    isSortedByDate: false
  })
});

const state = reactive({
  currentPage: 0,
  searchString: '',
  loader: false,
  isScrolling: false,
  allCompanies: computed(() => companyStore.allCompanies),
  allCompaniesCount: computed(() => companyStore.allCompaniesCount),
  selectedCompanyId: null,
  showModal: false,
  checkedIds: [],
  params: null
});

const tbodyRef = ref<HTMLTableSectionElement | null>(null);

const isChecked = (id: number) => state.checkedIds.includes(id);

const checkCompany = (id: number) => {
  if (!isChecked(id)) {
    state.checkedIds = [...state.checkedIds, id];
  } else {
    state.checkedIds = [...state.checkedIds.filter(c => c !== id)];
  }

  emit('select', state.checkedIds);
};

const isCheckedAll = () => {
  let isChecked =
    state.allCompanies.length === state.checkedIds.length &&
    state.allCompanies.length > 0;

  state.allCompanies.forEach(company => {
    if (!isChecked) return;
    isChecked = state.checkedIds.includes(company.id);
  });

  return isChecked;
};

const checkCompaniesAll = (checked: boolean) => {
  if (checked) {
    state.checkedIds = state.allCompanies.map(c => c.id);
  } else {
    state.checkedIds = [];
  }

  emit('select', state.checkedIds);
};

const closeModal = () => {
  state.selectedCompanyId = null;
  state.showModal = false;
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  await updateData();
};

const updateData = async (): Promise<void> => {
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

const openCompanyInfo = (id: number) => {
  state.selectedCompanyId = id;
  state.showModal = true;
};

onMounted(async () => {
  state.loader = true;
  await updateData();
  state.loader = false;
  state.params = JSON.parse(JSON.stringify(props.params));
});

watch(
  () => props.params,
  () => {
    state.params = JSON.parse(JSON.stringify(props.params));
    state.currentPage = 0;
    updateData();
  },
  { deep: true }
);
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

div.table-yui-kit__border {
  overflow: visible;

  & tbody.table-yui-kit__tbody.table-file-body {
    --width: calc(100vw - 780px);
    height: calc(100vh - 400px);
  }

  & tr.table-yui-kit__tr {
    background-color: transparent;
  }

  & tr.table-yui-kit__tr:nth-child(2n + 1) {
    background-color: var(--blue15);
  }
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 7px 8px;

  .warning-block {
    margin-top: 1px;
  }
}

table.table-yui-kit td.center {
  text-align: center;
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
</style>
