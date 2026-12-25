<template>
  <ModalRight
    class="modal-buyers"
    data-tour-id="ModalListBuyer-Main"
    width="1124px"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @unmount-close="state.openModal && closeModal()"
  >
    <div class="modal-buyers-content">
      <BaseTitle
        :data-testid="`${props.dataTestid}-Content-Title`"
        @unmount-support="startThisTour"
      >
        <span data-tour-id="ModalListBuyer-Title">
          {{
            lockCompanyType && typeCompany === EnumCompanyType.provider
              ? 'Поставщики'
              : 'Компании'
          }}
        </span>
      </BaseTitle>
      <FilterType
        is="companyType"
        v-if="!lockCompanyType"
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
    </div>

    <template #bottom>
      <div :data-testid="`${props.dataTestid}-Footer`">
        <div
          class="modal-buyers-actions"
          :data-testid="`${props.dataTestid}-ButtonsReturn`"
        >
          <YButton
            class="modal-buyers-action"
            data-tour-id="ModalListBuyer-Button-Otmenit-1"
            size="medium"
            type="outline"
            :data-testid="`${props.dataTestid}-ButtonsReturn-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>
          <YButton
            class="modal-buyers-action"
            data-tour-id="ModalListBuyer-Button-Dobavit-2"
            size="medium"
            :data-testid="`${props.dataTestid}-ButtonsReturn-Add`"
            :disabled="!state.selectedBuyer"
            @click="selectBuyer"
          >
            Добавить
          </YButton>
        </div>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import ModalRight from '@/UI/ModalRight.vue';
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
    lockCompanyType?: boolean;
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
  selectedBuyer: null as ModelCompany | null,
  allBuyers: computed(() =>
    props.lockCompanyType
      ? companyTable.allCompanies.filter(company =>
          company.type?.includes(props.typeCompany)
        )
      : companyTable.allCompanies
  ),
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

/** Подтверждает компанию, подходящую для текущего выбора. */
const selectBuyer = (): void => {
  if (
    !state.selectedBuyer ||
    (props.lockCompanyType &&
      !state.selectedBuyer.type?.includes(props.typeCompany))
  )
    return;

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
    filterByTypes: props.lockCompanyType
      ? [props.typeCompany]
      : state.params.filterByTypes,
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
  state.selectedBuyer =
    !props.lockCompanyType ||
    props.defaultBuyer?.type?.includes(props.typeCompany)
      ? props.defaultBuyer
      : null;
  state.openModal = true;
});

const { startThisTour } = useTour('modal-list-buyer-tour', modalListBuyerTour);
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.modal-buyers {
  grid-template-columns: minmax(0, 1fr);

  & :deep(.modal-yui-kit__modal-content) {
    max-width: 100%;
  }
}

.modal-buyers-content {
  display: grid;
  gap: 15px;

  & > :deep(.base-title > .base-title__title) {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
    line-height: 24.2px;
  }
}

.modal-buyers-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.modal-buyers-action.button-yui-kit {
  height: 50px;
  padding-block: 0;
}
</style>
