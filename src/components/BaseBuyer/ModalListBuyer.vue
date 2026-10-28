<template>
  <YModal
    class="modal-buyers"
    data-tour-id="ModalListBuyer-Main"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="closeModal"
    @unmount-support="startThisTour"
  >
    <div
      class="modal-buyers-content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <h3 :data-testid="`${props.dataTestid}-Content-Title`">Компании</h3>
      <FilterType
        is="companyType"
        data-tour-id="ModalListBuyer-Filter-PoTipu-1"
        label="По типу:"
        placeholder="Тип:"
        show-clear-button
        :data-testid="`${props.dataTestid}-FilterType`"
        :selected-values="state.params.filterByTypes"
        @change="unmountFilterTypes"
      />

      <FilterByFeatures
        class="base_company__content__filter_component"
        data-tour-id="ModalListBuyer-Filter-PoOsobennostyam-2"
        label="По особенностям:"
        disable-sort-by-own
        is-visible-inbound-supplier
        :data-testid="`${props.dataTestid}-FilterByFeatures`"
        @unmount="unmountFilterParams"
      />

      <BuyersTable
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
            data-tour-id="ModalListBuyer-Button-Otmenit-1"
            type="outline"
            :data-testid="`${props.dataTestid}-ButtonsReturn-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>
          <YButton
            data-tour-id="ModalListBuyer-Button-Dobavit-2"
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
import { modalListBuyerTour } from './modal-list-buyer.tour';
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */
import { reactive, computed, onMounted } from 'vue';

import BuyersTable from './BuyersTable.vue';
import FilterType from '@/UI/FilterType.vue';
import FilterByFeatures from '@/components/Company/FilterByFeatures.vue';
import { EnumCompanyType, ModelCompany } from '@pksep/zod-shared';
import { useCompanyTable } from '@/extensions/use-company-table';

const props = withDefaults(
  defineProps<{
    defaultBuyer: ModelCompany | null;
    dataTestid: string;
    typeCompany: EnumCompanyType;
  }>(),
  {
    defaultBuyer: null,
    dataTestid: 'ModalListBuyer',
    typeCompany: EnumCompanyType.buyer
  }
);

const emit = defineEmits<{
  (e: 'change', value: ModelCompany | null): void;
  (e: 'unmount'): void;
}>();

const companyTable = useCompanyTable();

const state = reactive({
  openModal: false,
  selectedBuyer: null,
  allBuyers: computed(() => companyTable.allCompanies),
  allBuyersCount: computed(() => companyTable.allCompaniesCount),
  searchData: '',
  currentPage: 0,
  searchString: '',
  loader: false,
  isScrolling: false,
  params: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false,
    isFilteredByInboundSupplier: false,
    filterByTypes: [props.typeCompany]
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

const unmountFilterTypes = async (types: EnumCompanyType[]) => {
  state.currentPage = 0;
  state.params = {
    ...state.params,
    filterByTypes: types
  };
  await updateData();
};

const unmountFilterParams = async (params: Record<string, unknown>) => {
  state.currentPage = 0;
  state.params = { ...state.params, ...params };
  await updateData();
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

const { startThisTour } = useTour('modal-list-buyer-tour', modalListBuyerTour);
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.modal-buyers {
  width: 1124px;
  height: 100%;
  overflow-y: scroll;

  & .modal-buyers-content {
    display: grid;
    gap: 15px;
    padding: 30px;

    & > h3 {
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
