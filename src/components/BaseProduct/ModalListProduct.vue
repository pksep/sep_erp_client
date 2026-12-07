<template>
  <YModal
    class="modal-products right-menu-modal"
    :data-testid="`${props.dataTestid}-Modal`"
    :data-tour-id="state.openModal ? 'ModalListProduct-Main' : undefined"
    :open="state.openModal"
    @close="closeModal"
  >
    <div
      class="modal-products-content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <BaseTitle
        class="modal-products-title"
        :data-testid="`${props.dataTestid}-Title`"
        @unmount-support="startThisTour"
      >
        Выбрать изделие
      </BaseTitle>

      <Filter
        class="base_company__content__filter_component"
        data-tour-id="ModalListProduct-Filter-Filtr1-1"
        label=""
        disable-sort-by-own
        :data-testid="`${props.dataTestid}-Filter`"
        @unmount="unmountFilterParams"
      />

      <div
        class="table-content"
        :data-testid="`${props.dataTestid}-TableContent`"
      >
        <h4
          data-tour-id="ModalListProduct-TableTitle"
          :data-testid="`${props.dataTestid}-SectionTitle`"
        >
          Изделие
        </h4>

        <div
          class="table-yui-kit__border table-yui-kit-with-scroll"
          :data-testid="`${props.dataTestid}-TableBorder`"
        >
          <table
            class="table-yui-kit"
            :data-testid="`${props.dataTestid}-Table`"
          >
            <thead
              class="table-yui-kit__thead table-file-head"
              :data-testid="`${props.dataTestid}-TableHead`"
            >
              <tr class="table-yui-kit__tr">
                <th
                  class="table-yui-kit__th colored center"
                  data-tour-id="ModalListProduct-Column-Stolbec1-1"
                  width="52"
                  :data-testid="`${props.dataTestid}-HeaderCheckbox`"
                >
                  <YCheckbox
                    size="small"
                    disabled
                    :data-testid="`${props.dataTestid}-HeaderCheckboxInput`"
                  />
                </th>
                <th
                  class="table-yui-kit__th colored"
                  data-tour-id="ModalListProduct-Column-Oboznachenie-2"
                  width="112"
                  :data-testid="`${props.dataTestid}-HeaderDesignation`"
                >
                  Обозначение
                </th>
                <th
                  class="table-yui-kit__th colored"
                  data-tour-id="ModalListProduct-Column-Artikul-3"
                  width="112"
                  :data-testid="`${props.dataTestid}-HeaderArticle`"
                >
                  Артикул
                </th>
                <th
                  class="table-yui-kit__th colored"
                  data-tour-id="ModalListProduct-Column-Naimenovanie-4"
                  width="398"
                  :data-testid="`${props.dataTestid}-HeaderName`"
                >
                  Наименование
                </th>
              </tr>
              <tr
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-SearchRow`"
              >
                <td
                  class="table-yui-kit__td table-yui-kit__td-search"
                  colspan="4"
                  :data-testid="`${props.dataTestid}-SearchCell`"
                >
                  <YSearch
                    v-model="state.searchData"
                    data-tour-id="ModalListProduct-Filter-PoiskPoOboznacheniyuArtikuluINaimenovaniyu-2"
                    placeholder="Поиск по обозначению, артикулу и наименованию"
                    show-history
                    :data-testid="`${props.dataTestid}-Search`"
                    @enter="keySearch"
                  />
                </td>
              </tr>
            </thead>

            <tbody
              class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
              :data-testid="`${props.dataTestid}-TableBody`"
              @scroll="e => nextTick(() => callPagination(e))"
            >
              <tr
                v-for="product in state.allProducts"
                :key="product.id"
                class="table-yui-kit__tr"
                :data-testid="`${props.dataTestid}-ProductRow-${product.id}`"
                @click="
                  () =>
                    (state.selectedProducts =
                      state.selectedProducts?.id !== product.id
                        ? product
                        : null)
                "
              >
                <td
                  class="table-yui-kit__td center"
                  width="52"
                  :data-testid="`${props.dataTestid}-ProductCheckboxCell-${product.id}`"
                  @click.stop
                >
                  <YCheckbox
                    size="small"
                    :data-testid="`${props.dataTestid}-ProductCheckbox-${product.id}`"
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
                <td
                  class="table-yui-kit__td"
                  width="112"
                  :data-testid="`${props.dataTestid}-ProductDesignationCell-${product.id}`"
                >
                  {{ product.designation }}
                </td>
                <td
                  class="table-yui-kit__td"
                  width="112"
                  :data-testid="`${props.dataTestid}-ProductArticleCell-${product.id}`"
                >
                  {{ product.articl }}
                </td>
                <td
                  class="table-yui-kit__td"
                  width="398"
                  :data-testid="`${props.dataTestid}-ProductNameCell-${product.id}`"
                >
                  {{ product.name }}
                  <AlertTriangle
                    v-if="product?.attention"
                    :data-testid="`${props.dataTestid}-AlertTriangle-${product.id}`"
                    :text="product?.description"
                  />
                  <DiscontinuedIcon
                    v-if="product.discontinued"
                    :data-testid="`${props.dataTestid}-DiscontinuedIcon-${product.id}`"
                  />
                </td>
              </tr>
              <tr
                class="table-yui-kit__empty"
                :data-testid="`${props.dataTestid}-EmptyRow`"
              ></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div
        class="base-modal__footer"
        :data-testid="`${props.dataTestid}-Footer`"
      >
        <div
          class="base-modal__section-button-return"
          :data-testid="`${props.dataTestid}-ButtonSection`"
        >
          <YButton
            data-tour-id="ModalListProduct-Button-Otmenit-1"
            type="outline"
            :data-testid="`${props.dataTestid}-CancelButton`"
            @click="closeModal"
          >
            Отменить
          </YButton>
          <YButton
            data-tour-id="ModalListProduct-Button-Dobavit-2"
            :data-testid="`${props.dataTestid}-AddButton`"
            :disabled="!state.selectedProducts"
            @click="selectProduct"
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
import { modalListProductTour } from './modal-list-product.tour';
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { computed, nextTick, onMounted, reactive } from 'vue';
import { ModelProduct, ModuleInclude } from '@pksep/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { useProductStore } from '@/stores/product';
import Filter from '@/UI/Filter.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { useProductTable } from '@/extensions/use-product-table';

type ModalListProduct = {
  defaultProduct: ModelProduct | null;
  dataTestid?: string;
};

const props = withDefaults(defineProps<ModalListProduct>(), {
  defaultProduct: null,
  dataTestid: 'ModalListProduct'
});

const emits = defineEmits(['unmount', 'change']);

const productStore = useProductStore();
const productTable = useProductTable();

const state = reactive({
  openModal: false,
  selectedProducts: null,
  allProducts: computed(() => productTable.allProduct),
  allProductsCount: computed(() => productTable.allProductsCount),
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
    // Отсутствующие фильтры по-прежнему не попадают в JSON запроса.
    isSortedByOperations: undefined,
    isDiscontinued: undefined,
    listCbed: '[]',
    listDetal: '[]'
  };
  await productTable.getAllProductPagination(parametrs, deleteOlds);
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

const { startThisTour } = useTour(
  'modal-list-product-tour',
  modalListProductTour
);
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.modal-products {
  width: 766px;
  height: 100%;
  /* Прокручивается список изделий, а не всё модальное окно. */
  overflow: hidden;

  & .modal-products-content {
    display: grid;
    gap: 15px;
    padding: 30px;

    & h4 {
      font-weight: 700;
      font-size: 16px;
      line-height: 100%;
      letter-spacing: 0;
      color: var(--text-brand);
      text-align: center;
      margin: 0 0 10px;
    }
  }
}
.modal-products-title {
  --base-title-font-size: 20px;

  & :deep(.base-title__title) {
    line-height: 24.2px;
  }
}

.table-content {
  padding: 12px;
  background-color: var(--table-surface);
  border-radius: 5px;
}

table.table-yui-kit {
  overflow: visible;
  background-color: var(--surface-overlay);

  & td.table-yui-kit__td {
    padding: 3px 8px;

    &.table-yui-kit__td-left {
      text-align: left;
    }

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--status-error));
      }
    }
  }
}

.base-modal__footer {
  /* Панель следует за таблицей и остаётся доступной при прокрутке окна. */
  position: sticky;
  bottom: 30px;
  width: 100%;
  z-index: 9;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--surface-overlay);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 100%;
  border-radius: 10px;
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

/* Границы задаются только этой таблице, не затрагивая остальные окна выбора. */
table.table-yui-kit
  :is(th.table-yui-kit__th, td.table-yui-kit__td):not(:last-child) {
  border-right: 0.5px solid var(--border-table);
}

table.table-yui-kit :is(th, td).center {
  text-align: center;
  vertical-align: middle;
  padding: 0;
}

/* Обёртка флажка YUI блочная, поэтому выравниваем её боковыми отступами. */
.center :deep(.label-checkbox) {
  margin-inline: auto;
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
