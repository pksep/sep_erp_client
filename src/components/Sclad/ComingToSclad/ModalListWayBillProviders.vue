<template>
  <YModal
    class="modal-waybill-providers"
    data-tour-id="ModalListWaybillProviders"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="closeModal"
  >
    <div
      class="modal-waybill-providers-content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <BaseTitle
        :data-testid="`${props.dataTestid}-Content-Title`"
        @unmount-support="startThisTour"
      >
        Список поставщиков
      </BaseTitle>

      <BuyersTable
        data-tour-id="ModalListWaybillProviders-Table"
        :buyers="state.allBuyers"
        :data-testid="`${props.dataTestid}-Table`"
        :scroll-state="state"
        :search-value="state.searchData"
        :selected-buyer="state.selectedBuyer"
        :total-count="state.allBuyersCount"
        @load-more="paginationFetch"
        @search="keySearch"
        @update:selectedBuyer="val => (state.selectedBuyer = val)"
      />

      <div
        class="base-modal__footer"
        :data-testid="`${props.dataTestid}-Footer`"
      >
        <div
          class="base-modal__section-button-return"
          :data-testid="`${props.dataTestid}-ButtonsReturn`"
        >
          <YButton
            data-tour-id="ModalListWaybillProviders-Button-Cancel"
            type="outline"
            :data-testid="`${props.dataTestid}-ButtonsReturn-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>
          <YButton
            data-tour-id="ModalListWaybillProviders-Button-Add"
            :data-testid="`${props.dataTestid}-ButtonsReturn-Add`"
            :disabled="!state.selectedBuyer"
            @click="selectBuyer"
          >
            Добавить
          </YButton>
        </div>
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { modalListWayBillProvidersTour } from './modal-list-way-bill-providers.tour';
import { reactive, computed, onMounted } from 'vue';

import BuyersTable from '@/components/BaseBuyer/BuyersTable.vue';
import { EnumCompanyType, ModelCompany } from '@pksep/zod-shared';
import { useCompanyTable } from '@/extensions/use-company-table';

const props = withDefaults(
  defineProps<{
    defaultBuyer: ModelCompany | null;
    dataTestid: string;
  }>(),
  {
    defaultBuyer: null,
    dataTestid: 'ModalListWayBillProvider'
  }
);

const emit = defineEmits<{
  (e: 'change', value: ModelCompany | null): void;
  (e: 'unmount'): void;
}>();

const companyTable = useCompanyTable();

const state = reactive({
  openModal: false,
  selectedBuyer: null as ModelCompany | null,
  allBuyers: computed(() => companyTable.allCompanies as ModelCompany[]),
  allBuyersCount: computed(() => companyTable.allCompaniesCount),
  searchData: '',
  currentPage: 0,
  searchString: '',
  loader: false,
  isScrolling: false,
  params: {
    filterByTypes: [EnumCompanyType.provider],
    isFilteredByInboundSupplier: true
  }
});

const selectBuyer = () => {
  emit('change', state.selectedBuyer);
  closeModal();
};

const closeModal = () => {
  state.openModal = false;
  emit('unmount');
};

const keySearch = async (key: string) => {
  state.currentPage = 0;
  state.searchString = key;
  companyTable.clearCompanyPagination();
  await updateData();
};

const updateData = async () => {
  await companyTable.fetchAllCompaniesPagination({
    ...state.params,
    page: state.currentPage,
    searchString: state.searchString
  });
};

const paginationFetch = async () => {
  state.currentPage += 1;
  await updateData();
};

onMounted(async () => {
  await updateData();
  state.selectedBuyer = props.defaultBuyer;
  state.openModal = true;
});

const { startThisTour } = useTour(
  'modal-list-way-bill-providers-tour',
  modalListWayBillProvidersTour
);
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.modal-waybill-providers {
  width: 1124px;
  height: 100%;
  overflow-y: scroll;

  & .modal-waybill-providers-content {
    display: grid;
    gap: 15px;
    padding: 30px;

    & > :deep(.base-title > .base-title__title) {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      line-height: 24.2px;
    }

    & > h4 {
      margin: 0;
      font-size: 18px;
      font-weight: 400;
      line-height: 21.78px;
    }
  }
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--surface-overlay);
  padding-bottom: 30px;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--surface-overlay);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 1058px;
  transform: translateX(-10px);
}
</style>
