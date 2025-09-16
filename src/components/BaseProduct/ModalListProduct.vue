<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-products right-menu-modal"
  >
    <div class="modal-products-content">
      <h3>Выбрать изделие</h3>

      <Filter
        class="base_company__content__filter_component"
        @unmount="unmountFilterParams"
        label=""
        disable-sort-by-own
      />

      <div class="table-content">
        <h4>Изделие</h4>

        <div class="table-yui-kit__border table-yui-kit-with-scroll">
          <table class="table-yui-kit">
            <thead class="table-yui-kit__thead table-file-head">
              <tr class="table-yui-kit__tr">
                <th class="table-yui-kit__th colored center" width="52">
                  <YCheckbox size="small" disabled />
                </th>
                <th class="table-yui-kit__th colored" width="112">
                  Обозначение
                </th>
                <th class="table-yui-kit__th colored" width="112">Артикул</th>
                <th class="table-yui-kit__th colored" width="398">
                  Наименование
                </th>
              </tr>
              <tr class="table-yui-kit__tr">
                <td
                  colspan="4"
                  class="table-yui-kit__td table-yui-kit__td-search"
                >
                  <YSearch
                    placeholder="Поиск по обозначению, артикулу и наименованию"
                    v-model="state.searchData"
                    @enter="keySearch"
                    show-history
                  />
                </td>
              </tr>
            </thead>

            <tbody
              class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
              @scroll="e => nextTick(() => callPagination(e))"
            >
              <tr
                v-for="product in state.allProducts"
                :key="product.id"
                class="table-yui-kit__tr"
                @click="
                  () =>
                    (state.selectedProducts =
                      state.selectedProducts?.id !== product.id
                        ? product
                        : null)
                "
              >
                <td class="table-yui-kit__td center" width="52" @click.stop>
                  <YCheckbox
                    size="small"
                    :model-value="state.selectedProducts?.id === product.id"
                    @update:model-value="
                      () =>
                        (state.selectedProducts =
                          state.selectedProducts?.id !== product.id
                            ? product
                            : null)
                    "
                  />
                </td>
                <td class="table-yui-kit__td" width="112">
                  {{ product.designation }}
                </td>
                <td class="table-yui-kit__td" width="112">
                  {{ product.articl }}
                </td>
                <td class="table-yui-kit__td" width="398">
                  {{ product.name }}
                  <AlertTriangle
                    v-if="product?.attention"
                    :text="product?.description"
                  />
                  <DiscontinuedIcon v-if="product.discontinued" />
                </td>
              </tr>
              <tr class="table-yui-kit__empty"></tr>
            </tbody>
          </table>
        </div>

        <div class="base-modal__footer">
          <div class="base-modal__section-button-return">
            <YButton @click="closeModal" type="outline"> Отменить </YButton>
            <YButton @click="selectProduct" :disabled="!state.selectedProducts">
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

import { computed, nextTick, onMounted, reactive } from 'vue';
import { ModelProduct, ModuleInclude } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { useProductStore } from '@/stores/product';
import Filter from '@/UI/Filter.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

type ModalListProduct = {
  defaultProduct: ModelProduct;
};

const props = withDefaults(defineProps<ModalListProduct>(), {
  defaultProduct: null
});

const emits = defineEmits(['unmount', 'change']);

const productStore = useProductStore();

const state = reactive({
  openModal: false,
  selectedProducts: null,
  allProducts: computed(() => productStore.allProduct),
  allProductsCount: computed(() => productStore.allProductsCount),
  searchData: '',
  currentPage: 0,
  searchString: '',
  loader: false,
  isScrolling: false,
  params: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  }
});

const selectProduct = async () => {
  await productStore
    .getAllProductById({
      id: state.selectedProducts.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.cbed]
    })
    .then(res => {
      if (!res) return false;
      state.selectedProducts = res;
    });

  emits('change', state.selectedProducts);

  closeModal();
};

const closeModal = () => {
  state.openModal = false;
  emits('unmount');
};

const unmountFilterParams = async (params): Promise<void> => {
  state.params = params;
  await updateData();
};

const keySearch = async (key: string): Promise<void> => {
  state.currentPage = 0;
  state.searchString = key;
  await updateData();
};

const updateData = async (deleteOlds = false): Promise<void> => {
  const parametrs = {
    page: state.currentPage,
    isSortedByAttention: state.params?.isSortedByAttention,
    isSortedByDate: state.params?.isSortedByDate,
    isSortedByOwn: state.params?.isSortedByOwn,
    searchString: state.searchString,
    enableIsDiscontinuedView: true,
    listCbed: '[]',
    listDetal: '[]'
  };
  await productStore.getAllProductPagination(parametrs, deleteOlds);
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
    itemsCount: state.allProductsCount,
    itemsLength: state.allProducts.length,
    state: state,
    scrollElement: '.table-yui-kit__tbody-with-scroll'
  });
};

onMounted(async () => {
  await updateData();
  state.selectedProducts = props.defaultProduct;
  state.openModal = true;
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.modal-products {
  width: 766px;
  height: 100%;
  overflow-y: scroll;

  & .modal-products-content {
    display: grid;
    gap: 15px;
    padding: 30px;

    & > h3 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      line-height: 24.2px;
      color: #181818;
    }

    & h4 {
      font-weight: 700;
      font-size: 16px;
      line-height: 100%;
      letter-spacing: 0;
      color: var(--blue1);
      text-align: center;
      margin: 0 0 10px;
    }
  }

  & .modal-products-content:after {
    content: '';
    display: block;
    height: 95px;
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
  transform: translateX(-12px);
  padding: 15px;
  gap: 20px;
  width: 700px;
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
  --width: 674px;
  --offset-height: -62px;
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
