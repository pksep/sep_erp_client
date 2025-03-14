<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-buyers right-menu-modal"
  >
    <div class="modal-buyers-content">
      <h3>Компании</h3>
      <FilterType
        placeholder="Тип:"
        is="companyType"
        @change="unmountFilterTypes"
        :selected-values="[DtoEnumCompanyType.buyer]"
        label="По типу:"
      />

      <FilterByFeatures
        class="base_company__content__filter_component"
        @unmount="unmountFilterParams"
        label="По особенностям:"
        disable-sort-by-own
      />

      <div class="table-content">
        <div class="table-yui-kit__border table-yui-kit-with-scroll">
          <table class="table-yui-kit">
            <thead class="table-yui-kit__thead table-file-head">
              <tr class="table-yui-kit__tr">
                <th class="table-yui-kit__th colored center" width="52">
                  <YCheckbox size="small" disabled />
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
                    placeholder="Поиск по Наименованию"
                    v-model="state.searchData"
                    @input="keySearch"
                    :show-history="true"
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
                v-for="buyer in state.allBuyers"
                :key="buyer.id"
                class="table-yui-kit__tr"
                @click="
                  () =>
                    (state.selectedBuyer =
                      state.selectedBuyer?.id !== buyer.id ? buyer : null)
                "
              >
                <td class="table-yui-kit__td center" width="52" @click.stop>
                  <YCheckbox
                    size="small"
                    :modelValue="state.selectedBuyer?.id === buyer.id"
                    @update:modelValue="
                      () =>
                        (state.selectedBuyer =
                          state.selectedBuyer?.id !== buyer.id ? buyer : null)
                    "
                  />
                </td>
                <td class="table-yui-kit__td" width="677">
                  {{ buyer.name }}
                  <span class="warning-block" v-if="buyer.attention">
                    <YIcon name="alert-triangle" width="17" height="17" />
                  </span>
                </td>
                <td class="table-yui-kit__td" width="302">
                  <div class="badges">
                    <YBadges
                      v-if="buyer.type.includes(EnumCompanyType.buyer)"
                      text="Покупатель"
                      type="green"
                      readonly
                      disabled
                    />
                    <YBadges
                      v-if="buyer.type.includes(EnumCompanyType.provider)"
                      text="Поставщик"
                      type="blue"
                      readonly
                      disabled
                    />
                    <YBadges
                      v-if="buyer.type.includes(EnumCompanyType.dealer)"
                      text="Дилер"
                      type="violet"
                      readonly
                      disabled
                    />
                    <YBadges
                      v-if="buyer.type.length === 0"
                      text="Не выбрано"
                      type="orange"
                      readonly
                    />
                  </div>
                </td>
              </tr>
              <tr class="table-yui-kit__empty"></tr>
            </tbody>
          </table>
        </div>

        <div class="base-modal__footer">
          <div class="base-modal__section-button-return">
            <YButton @click="closeModal" type="outline"> Отменить </YButton>
            <YButton @click="selectBuyer" :disabled="!state.selectedBuyer">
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

import { computed, nextTick, onMounted, reactive, ref } from 'vue';
import { ModelCompany } from '@sep-erp-server/zod-shared';
import { useCompanyStore } from '@/stores/company';
import { handleScroll } from '@/utils/pagination';
import FilterType from '@/UI/FilterType.vue';
import FilterByFeatures from '@/components/Company/FilterByFeatures.vue';
import {
  DtoEnumCompanyType,
  EnumCompanyType
} from '@sep-erp-server/zod-shared/dist/company/enums/enums';

type ModalListBuyer = {
  defaultBuyer: ModelCompany;
};

const props = withDefaults(defineProps<ModalListBuyer>(), {
  defaultBuyer: null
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
    filterByTypes: ['buyer']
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

const unmountFilterTypes = async (types: string[]): Promise<void> => {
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
    filesCount: state.allBuyersCount,
    allFilesLength: state.allBuyers.length,
    state: state,
    scrollElement: '.table-yui-kit__tbody-with-scroll',
    el: document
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
  background-color: var(--blue9);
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
  right: 36px;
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

@import url('@/assets/style/base-pagination-table-globals.css');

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
  padding: 10px 8px;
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
