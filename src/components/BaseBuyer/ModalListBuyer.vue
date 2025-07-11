<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-buyers"
    :data-testid="props.dataTestid"
  >
    <div
      class="modal-buyers-content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <h3 :data-testid="`${props.dataTestid}-Content-Title`">Компании</h3>
      <FilterType
        placeholder="Тип:"
        is="companyType"
        @change="unmountFilterTypes"
        :selected-values="[props.typeCompany]"
        label="По типу:"
        show-clear-button
        :data-testid="`${props.dataTestid}-FilterType`"
      />

      <FilterByFeatures
        class="base_company__content__filter_component"
        @unmount="unmountFilterParams"
        label="По особенностям:"
        disable-sort-by-own
        :data-testid="`${props.dataTestid}-FilterByFeatures`"
      />

      <div
        class="table-content"
        :data-testid="`${props.dataTestid}-TableContent`"
      >
        <div
          class="table-yui-kit__border table-yui-kit-with-scroll"
          :data-testid="`${props.dataTestid}-Table-Border`"
        >
          <table
            class="table-yui-kit"
            :data-testid="`${props.dataTestid}-Table`"
          >
            <thead
              class="table-yui-kit__thead table-file-head"
              :data-testid="`${props.dataTestid}-Table-Thead`"
            >
              <tr
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-Thead-TableRow`"
              >
                <th
                  class="table-yui-kit__th colored center"
                  width="52"
                  :data-testid="`${props.dataTestid}-Thead-Checkbox`"
                >
                  <YCheckbox
                    size="small"
                    disabled
                    :data-testid="`${props.dataTestid}-Checkbox`"
                  />
                </th>
                <th
                  class="table-yui-kit__th colored"
                  width="677"
                  :data-testid="`${props.dataTestid}-Thead-Name`"
                >
                  Наименование
                </th>
                <th
                  class="table-yui-kit__th colored"
                  width="302"
                  :data-testid="`${props.dataTestid}-Thead-Type`"
                >
                  Тип компании
                </th>
              </tr>
              <tr
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-Thead-TableRowSearch`"
              >
                <td
                  colspan="3"
                  class="table-yui-kit__td table-yui-kit__td-search"
                  :data-testid="`${props.dataTestid}-TableRowSearch-Search`"
                >
                  <YSearch
                    placeholder="Поиск по наименованию"
                    v-model="state.searchData"
                    :data-testid="`${props.dataTestid}-TableRowSearch-SearchInput`"
                    @enter="keySearch"
                    show-history
                  />
                </td>
              </tr>
            </thead>

            <tbody
              class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
              :data-testid="`${props.dataTestid}-Tbody`"
              @scroll="e => nextTick(() => callPagination(e))"
              ref="tbodyRef"
            >
              <tr
                v-for="buyer in state.allBuyers"
                :key="buyer.id"
                class="table-yui-kit__tr"
                @click="
                  () =>
                    (state.selectedBuyer =
                      state.selectedBuyer?.id !== buyer.id ? buyer : null)
                "
                :data-testid="`${props.dataTestid}-Tbody-TableRow`"
              >
                <td
                  class="table-yui-kit__td center"
                  width="52"
                  @click.stop
                  :data-testid="`${props.dataTestid}-Tbody-Checkbox`"
                >
                  <YCheckbox
                    size="small"
                    :model-value="state.selectedBuyer?.id === buyer.id"
                    :data-testid="`${props.dataTestid}-Checkbox`"
                    @update:model-value="
                      () =>
                        (state.selectedBuyer =
                          state.selectedBuyer?.id !== buyer.id ? buyer : null)
                    "
                  />
                </td>
                <td
                  class="table-yui-kit__td"
                  width="677"
                  :data-testid="`${props.dataTestid}-Tbody-Name`"
                >
                  {{ buyer.name
                  }}<span
                    class="warning-block"
                    v-if="buyer.attention"
                    :data-testid="`${props.dataTestid}-Tbody-WarningBlock`"
                  >
                    <YIcon name="alert-triangle" width="17" height="17" />
                  </span>
                </td>
                <td
                  class="table-yui-kit__td"
                  width="302"
                  :data-testid="`${props.dataTestid}-Tbody-Type`"
                >
                  <div
                    class="badges"
                    :data-testid="`${props.dataTestid}-TbodyType-Badges`"
                  >
                    <YBadges
                      v-if="buyer.type.includes(EnumCompanyType.buyer)"
                      text="Покупатель"
                      type="green"
                      readonly
                      disabled
                      :data-testid="`${props.dataTestid}-TbodyTypeBadges-Buyer`"
                    />
                    <YBadges
                      v-if="buyer.type.includes(EnumCompanyType.provider)"
                      text="Поставщик"
                      type="blue"
                      readonly
                      disabled
                      :data-testid="`${props.dataTestid}-TbodyTypeBadges-Provider`"
                    />
                    <YBadges
                      v-if="buyer.type.includes(EnumCompanyType.dealer)"
                      text="Дилер"
                      type="violet"
                      readonly
                      disabled
                      :data-testid="`${props.dataTestid}-TbodyTypeBadges-Dealer`"
                    />
                    <YBadges
                      v-if="buyer.type.length === 0"
                      text="Не выбрано"
                      type="orange"
                      :data-testid="`${props.dataTestid}-TbodyTypeBadges-NotSelected`"
                      readonly
                    />
                  </div>
                </td>
              </tr>
              <tr
                class="table-yui-kit__empty"
                :data-testid="`${props.dataTestid}-Tbody-Empty`"
              ></tr>
            </tbody>
          </table>
        </div>

        <div
          class="base-modal__footer"
          :data-testid="`${props.dataTestid}-Footer`"
        >
          <div
            class="base-modal__section-button-return"
            :data-testid="`${props.dataTestid}-ButtonsReturn`"
          >
            <YButton
              @click="closeModal"
              type="outline"
              :data-testid="`${props.dataTestid}-ButtonsReturn-Cancel`"
            >
              Отменить
            </YButton>
            <YButton
              @click="selectBuyer"
              :disabled="!state.selectedBuyer"
              :data-testid="`${props.dataTestid}-ButtonsReturn-Add`"
            >
              Добавить
            </YButton>
          </div>
        </div>
      </div>
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { ref, computed, nextTick, onMounted, reactive } from 'vue';
import { useCompanyStore } from '@/stores/company';
import { handleScroll } from '@/utils/pagination';

import FilterType from '@/UI/FilterType.vue';
import FilterByFeatures from '@/components/Company/FilterByFeatures.vue';

import type { IModalListBuyerProps } from './interfaces/interfaces';
import { EnumCompanyType } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<IModalListBuyerProps>(), {
  defaultBuyer: null,
  dataTestid: 'ModalListBuyer',
  typeCompany: EnumCompanyType.buyer
});

const emits = defineEmits(['unmount', 'change']);

const companyStore = useCompanyStore();

const tbodyRef = ref<HTMLTableSectionElement | null>(null);

const state = reactive({
  openModal: false,
  selectedBuyer: null,
  allBuyers: computed(() => companyStore.allCompanies),
  allBuyersCount: computed(() => companyStore.allCompaniesCount),
  searchData: '',
  currentPage: 0,
  searchString: '',
  loader: false,
  isScrolling: false,
  params: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false,
    filterByTypes: [props.typeCompany]
  }
});

const selectBuyer = () => {
  emits('change', state.selectedBuyer);
  closeModal();
};

const closeModal = () => {
  state.openModal = false;
  emits('unmount');
};

const unmountFilterTypes = async (types: EnumCompanyType[]): Promise<void> => {
  state.currentPage = 0;
  state.params = {
    ...state.params,
    filterByTypes: types
  };
  await updateData();
};

const unmountFilterParams = async (params): Promise<void> => {
  state.currentPage = 0;
  state.params = { ...state.params, ...params };
  await updateData();
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  companyStore.clearCompanyPagination();
  await updateData();
};

const updateData = async () => {
  await companyStore.fetchAllCompaniesPagination({
    ...state.params,
    page: state.currentPage,
    searchString: state.searchString
  });

  if (state.currentPage === 0) {
    if (tbodyRef.value) tbodyRef.value.scrollTop = 1;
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
    itemsCount: state.allBuyersCount,
    itemsLength: state.allBuyers.length,
    state: state,
    scrollElement: '.table-yui-kit__tbody-with-scroll'
  });
};

onMounted(async () => {
  await updateData();
  state.selectedBuyer = props.defaultBuyer;
  state.openModal = true;
});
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

.table-content {
  padding: 12px;
  background-color: var(--blue15);
  border-radius: 5px;
}

table.table-yui-kit {
  overflow: visible;
  background-color: var(--white);

  & td.table-yui-kit__td {
    padding: 3px 8px;

    &.table-yui-kit__td-left {
      text-align: left;
    }

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--red5));
      }
    }
  }
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--white);
  padding-bottom: 30px;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 1058px;
  transform: translateX(-10px);
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.table-yui-kit {
  overflow: hidden;
}

.table-yui-kit__border {
  overflow: visible;
}

table.table-yui-kit {
  border-radius: 15px;
}

table.table-yui-kit tr.table-yui-kit__tr {
  cursor: pointer;
}

table.table-yui-kit thead.table-yui-kit__thead {
  border-radius: 15px;
  overflow: hidden;
  display: contents;
}

table.table-yui-kit tbody.table-yui-kit__tbody.table-file-body {
  height: calc(100vh - 489px);
}

table.table-yui-kit tr.table-yui-kit__tr {
  height: 40px;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 10px 5px 10px 8px;
  height: 100%;

  & .badges {
    display: flex;
    margin: 0;
    gap: 8px;
    flex-wrap: wrap;

    & > div {
      margin: 0;
    }
  }
}

.center {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

:deep(.table-yui-kit tbody.table-yui-kit__tbody) {
  --width: 1032px;
}

:deep(.checkbox-yui-kit_small) {
  margin: 0;
  padding: 0;
}

:deep(
    table.table-yui-kit thead.table-yui-kit__thead tr.table-yui-kit__tr:hover
  ) {
  background-color: transparent;
}
</style>
