<template>
  <YTableNew ref="table" class="table-company" @unmount-scroll="callPagination">
    <template #colspan>
      <colgroup>
        <col width="52" />

        <col width="162" />

        <col width="515" />

        <col width="280" />

        <col width="130" />
      </colgroup>
    </template>

    <template #head>
      <YHeadTableRowNew>
        <YTableTh class="table-company__th">
          <div class="table-company__wrapper">
            <YCheckbox
              size="small"
              @update:model-value="checked => checkCompaniesAll(checked)"
              :model-value="isCheckedAll()"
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
        @enter="keySearch"
        show-history
      />
    </template>

    <template #body>
      <YTableRowNew
        v-for="company in state.allCompanies"
        :key="company.id"
        class="table-company__tr"
        @click="checkCompany(company.id)"
      >
        <YTableTd class="table-company__td">
          <div class="table-company__wrapper">
            <YCheckbox
              size="small"
              class="table-company__checkbox"
              :model-value="isChecked(company.id)"
              @update:model-value="checkCompany(company.id)"
              @click.stop
            />
          </div>
        </YTableTd>

        <YTableTd class="table-company__td">
          {{ company.inn }}
        </YTableTd>

        <YTableTd
          class="table-company__td"
          @click.stop="openCompanyInfo(company.id)"
        >
          <span class="link">
            {{ company.name }}
          </span>

          <AlertTriangle
            v-if="company?.attention"
            :text="company?.description"
          />
        </YTableTd>

        <YTableTd class="table-company__td">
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

        <YTableTd class="table-company__td">
          {{ dateToFormat(company.createdAt) }}
        </YTableTd>
      </YTableRowNew>

      <Teleport to="body">
        <ModalCompany
          v-if="state.showModal"
          :id="state.selectedCompanyId"
          @close="closeModal"
        />
        <Loader v-if="state.loader" />
      </Teleport>
    </template>
  </YTableNew>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, reactive, useTemplateRef, watch } from 'vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import { useCompanyStore } from '@/stores/company';
import { dateToFormat, EnumCompanyType } from '@sep-erp-server/zod-shared';
import { ITableCompanyProps } from '@/views/Company/interfaces/interface';
import { TableNew } from 'sep-yui';
import AlertTriangle from '@/UI/AlertTriangle.vue';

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
  params: null,
  isFirstLoad: true
});

const tableRef = useTemplateRef<InstanceType<typeof TableNew> | null>('table');

watch(
  () => props.params,
  () => {
    state.params = JSON.parse(JSON.stringify(props.params));
    companyStore.clearCompanyPagination();
    state.currentPage = 0;
    state.checkedIds = [];
    state.isFirstLoad = true;
    updateData();
  },
  { deep: true }
);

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
  state.isFirstLoad = true;
  companyStore.clearCompanyPagination();
  await updateData();
};

const updateData = async (): Promise<void> => {
  await companyStore.fetchAllCompaniesPagination({
    page: state.currentPage,
    searchString: state.searchString,
    ...state.params
  });

  if (state.isFirstLoad) {
    state.isFirstLoad = false;
    checkFirstOpenTable();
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
    itemsCount: state.allCompaniesCount,
    itemsLength: state.allCompanies.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const openCompanyInfo = (id: number) => {
  state.selectedCompanyId = id;
  state.showModal = true;
};

const checkFirstOpenTable = async (): Promise<void> => {
  if (tableRef.value) {
    const clientHeight = tableRef.value.$el.clientHeight;

    const children = tableRef.value.$el.querySelectorAll('.table-company__tr');
    const tr = children[0];

    if (tr) {
      const rect = tr.getBoundingClientRect();

      const totalHeight = rect.height * children.length;
      if (totalHeight < clientHeight) {
        await paginationFetch();
      }
    }
  }
};

onMounted(async () => {
  state.loader = true;
  companyStore.clearCompanyPagination();
  await updateData();
  state.loader = false;
  state.params = JSON.parse(JSON.stringify(props.params));
});
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.table-company {
  color: #1d2433;
}
.table-company__wrapper {
  display: flex;
  justify-content: center;
}

.link {
  text-decoration: underline;
  text-decoration-skip-ink: none;
}

.table-company__tr:nth-child(2n) {
  background-color: var(--blue15);
}

.table-company__tr:hover {
  background-color: var(--blue9);
}

.table-company:not(:has(.table-company__checkbox:active))
  .table-company__tr:active {
  background-color: var(--blue12);
}

.table-company__th {
  --th-vertical-padding: 19px;
}

.table-company__td {
  --td-vertical-padding: 10px;
}
</style>
