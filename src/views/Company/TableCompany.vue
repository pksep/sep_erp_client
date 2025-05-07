<template>
  <YTableNew class="table-company" @unmount-scroll="callPagination">
    <template #colspan>
      <col width="52" />

      <col width="162" />

      <col width="515" />

      <col width="280" />

      <col width="130" />
    </template>

    <template #head>
      <YHeadTableRowNew>
        <YTableTh class="table-company__th">
          <div class="table-yui-kit__wrapper">
            <YCheckbox
              size="small"
              @update:modelValue="checked => checkCompaniesAll(checked)"
              :modelValue="isCheckedAll()"
            />
          </div>
        </YTableTh>

        <YTableTh class="table-company__th">ИНН</YTableTh>

        <YTableTh class="table-company__th">Наименование</YTableTh>

        <YTableTh class="table-company__th">Тип компании</YTableTh>

        <YTableTh class="table-company__th">Дата создания</YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="table-company__search"
        :placeholder="`Поиск по ИНН и наименованию`"
        @input="keySearch"
        show-history
      />
    </template>

    <template #body>
      <YTableRowNew
        v-for="company in state.allCompanies"
        :key="company.id"
        class="table-yui-kit__tr"
        @dblclick="openCompanyInfo(company.id)"
        @click="checkCompany(company.id)"
      >
        <YTableTd>
          <div class="table-yui-kit__wrapper">
            <YCheckbox
              size="small"
              @update:modelValue="checkCompany(company.id)"
              :modelValue="isChecked(company.id)"
            />
          </div>
        </YTableTd>

        <YTableTd>
          {{ company.inn }}
        </YTableTd>

        <YTableTd>
          {{ company.name
          }}<span class="warning-block small" v-if="company.attention">
            <YIcon name="alert-triangle" width="16" height="16" />
          </span>
        </YTableTd>

        <YTableTd>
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
        </YTableTd>

        <YTableTd>
          {{ dateToFormat(company.createdAt) }}
        </YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>

  <ModalCompany
    v-if="state.showModal"
    :id="state.selectedCompanyId"
    @close="closeModal"
  />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import { useCompanyStore } from '@/stores/company';
import { dateToFormat, EnumCompanyType } from '@sep-erp-server/zod-shared';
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
  return (
    state.allCompanies.length === state.checkedIds.length &&
    state.allCompanies.length > 0
  );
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
    scrollElement: '.scroll-wrapper'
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

.table-yui-kit__wrapper {
  display: flex;
  justify-content: center;
}

.table-company__th {
  --th-vertical-padding: 19px;
}
</style>
