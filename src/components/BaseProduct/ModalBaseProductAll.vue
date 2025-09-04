<template>
  <YModal
    :open="state.openModal"
    class="old-modals"
    @close="destroyModalF"
    :data-testid="props.dataTestid"
  >
    <h3 data-testid="ModalBaseProductAll-title">База Продукции</h3>
    <div
      class="main_table_control"
      data-testid="ModalBaseProductAll-main-tableControl"
    >
      <div data-testid="ModalBaseProductAll-product-TableContainer">
        <TableProduct
          @unmount_set_product="setProduct"
          @unmount_db_set_product="infoModalProduct"
          data-testid="ModalBaseProductAll-TableProduct"
        />
        <p
          class="btn_align_p"
          v-if="props.enum == 'three'"
          data-testid="ModalBaseProductAll-SelectProduct-Buttons"
        >
          <YButton
            @click="selectElement(IzdType.product)"
            :disabled="state.isDisabledProduct"
            data-testid="ModalBaseProductAll-SelectProductsButtons-Button"
          >
            Выбрать
          </YButton>
        </p>
      </div>
      <div data-testid="ModalBaseProductAll-Cbed-TableContainer">
        <TableCbed
          @unmount_set_cbed="setCbed"
          @unmount_db_set_cbed="infoModalCbed"
          :list-cbed="state.oneProductListCbed"
          data-testid="ModalBaseProductAll-TableCbed"
        />
        <p
          class="btn_align_p"
          v-if="props.enum === 'two' || props.enum === 'three'"
          data-testid="ModalBaseProductAll-SelectCbed-Buttons"
        >
          <YButton
            @click="selectElement(IzdType.cbed)"
            :disabled="state.isDisabledCbed"
            data-testid="ModalBaseProductAll-SelectCbed-Buttons"
          >
            Выбрать
          </YButton>
        </p>
      </div>
      <div data-testid="ModalBaseProductAll-Detal-TableContainer">
        <TableDetal
          @unmount_set_detal="setDetals"
          @unmount_db_set_detal="infoDetal"
          :listDetal="state.oneProductListDetal"
          data-testid="ModalBaseProductAll-TableDetal"
        />
        <p
          v-if="props.isShowDetal"
          class="btn_align_p"
          data-testid="ModalBaseProductAll-selectDetal-Buttons"
        >
          <YButton
            @click="selectElement(IzdType.detal)"
            data-testid="ModalBaseProductAll-SelectDetal-button"
            :disabled="state.isDisabledDetal"
          >
            Выбрать
          </YButton>
        </p>
      </div>
    </div>
    <!-- selected elements lists -->
    <div
      v-if="isShowElementsTable()"
      data-testid="ModalBaseProductAll-SelectedElements-Table"
    >
      <table
        style="width: 700px; margin-bottom: 100px"
        data-testid="ModalBaseProductAll-SelectedElements-Table"
      >
        <thead data-testid="ModalBaseProductAll-SelectedElements-TableHead">
          <tr data-testid="ModalBaseProductAll-SelectedElements-TableHeadRow">
            <th
              data-testid="ModalBaseProductAll-SelectedElements-TableHeadDesignation"
            >
              Обозначение
            </th>
            <th
              data-testid="ModalBaseProductAll-SelectedElements-TableHeadName"
            >
              Наименование
            </th>
            <th
              data-testid="ModalBaseProductAll-SelectedElements-TableHeadAction"
            >
              Действие
            </th>
          </tr>
        </thead>

        <tbody data-testid="ModalBaseProductAll-SelectedElements-TableBody">
          <tr data-testid="ModalBaseProductAll-SelectedElements-ProductsHeader">
            <td
              class="center"
              colspan="3"
              data-testid="ModalBaseProductAll-SelectedElements-ProductsHeaderText"
            >
              Изделия
            </td>
          </tr>
          <tr
            v-for="item of state.selectedElements.products"
            :key="item.id"
            :data-testid="`ModalBaseProductAll-SelectedElements-ProductsRow${item.id}`"
          >
            <td
              class="td_kolvo"
              :data-testid="`ModalBaseProductAll-SelectedElements-ProductsDesignation${item.id}`"
            >
              {{ item.designation }}
            </td>
            <td
              :data-testid="`ModalBaseProductAll-SelectedElements-ProductsName${item.id}`"
            >
              {{ item.name }}
            </td>
            <td
              class="delete_span"
              :data-testid="`ModalBaseProductAll-SelectedElements-ProductsDelete${item.id}`"
              @click="delSelectedPos('products', item.id)"
            >
              удалить
            </td>
          </tr>

          <tr data-testid="ModalBaseProductAll-SelectedElements-CbedsHeader">
            <td
              class="center"
              colspan="3"
              data-testid="ModalBaseProductAll-SelectedElements-CbedsHeaderText"
            >
              Сборки
            </td>
          </tr>
          <tr
            v-for="item of state.selectedElements.cbeds"
            :key="item.id"
            :data-testid="`ModalBaseProductAll-SelectedElements-cbedsRow${item.id}`"
          >
            <td
              class="td_kolvo"
              :data-testid="`ModalBaseProductAll-SelectedElements-CbedsDesignation${item.id}`"
            >
              {{ item.designation }}
            </td>
            <td
              :data-testid="`ModalBaseProductAll-SelectedElements-cbedsName${item.id}`"
            >
              {{ item.name }}
            </td>
            <td
              class="delete_span"
              :data-testid="`ModalBaseProductAll-SelectedElements-CbedsDelete${item.id}`"
              @click="delSelectedPos('cbeds', item.id)"
            >
              удалить
            </td>
          </tr>

          <tr data-testid="ModalBaseProductAll-SelectedElements-DetalsHeader">
            <td
              class="center"
              colspan="3"
              data-testid="ModalBaseProductAll-SelectedElements-DetalsHeaderText"
            >
              Детали
            </td>
          </tr>
          <tr
            v-for="item of state.selectedElements.detals"
            :key="item.id"
            :data-testid="`ModalBaseProductAll-SelectedElements-DetalsRow${item.id}`"
          >
            <td
              class="td_kolvo"
              :data-testid="`ModalBaseProductAll-SelectedElements-DetalsDesignation${item.id}`"
            >
              {{ item.designation }}
            </td>
            <td
              :data-testid="`ModalBaseProductAll-SelectedElements-DetalsName${item.id}`"
            >
              {{ item.name }}
            </td>
            <td
              class="delete_span"
              :data-testid="`ModalBaseProductAll-SelectedElements-DetalsDelete${item.id}`"
              @click="delSelectedPos('detals', item.id)"
            >
              удалить
            </td>
          </tr>
        </tbody>
      </table>

      <div
        class="container__out-btn-control"
        data-testid="ModalBaseProductAll-SelectedElements-ButtonsControl"
      >
        <div
          class="btn-control out-btn-control wh_30p"
          data-testid="ModalBaseProductAll-ButtonsControl-Wrapper"
        >
          <button
            class="btn-status btn-black"
            @click="emitToManyElements"
            data-testid="ModalBaseProductAll-ButtonsControl-Button"
          >
            Выбрать
          </button>
        </div>
      </div>
    </div>
    <ModalDetal
      v-if="state.parametrs_detal"
      @unmount="state.parametrs_detal = null"
      :id="state.parametrs_detal"
      :data-testid="`ModalBaseProductAll-ModalDetal${state.parametrs_detal}`"
    />
    <ModalCbed
      :open="state.isShowCbedModal"
      :id="state.parametrs_cbed"
      :data-testid="`ModalBaseProductAll-ModalCbed${state.parametrs_cbed}`"
      @unmount="unmountCloseModal"
    />
    <ModalProduct
      :open="state.isShowProductModal"
      :id="state.parametrs_product"
      :data-testid="`ModalBaseProductAll-ModalProduct${state.parametrs_product}`"
      @unmount="unmountCloseModal"
    />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/1/0  Прикрепить к заказу
 * [DiscoveryConditions]:
 * Кликнул на ":Добавить СБ/деталь"
 */

import { random } from 'lodash';
import { eSelectSpan, IzdType } from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { onMounted, reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct.vue';
import TableCbed from '@/components/CbEd/TableCbed.vue';
import TableDetal from '@/components/BaseDetal/TableDetal.vue';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { IModalBaseProductAllProps } from '@/components/BaseProduct/interfaces/interfaces';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const emits = defineEmits(['unmount', 'close']);

const props = withDefaults(defineProps<IModalBaseProductAllProps>(), {
  selectIsMany: false,
  isShowDetal: true
});

const state = reactive({
  selectedCbEd: null,
  selecteProduct: null,
  tr_cb: null,
  tr_product: null,
  selectedDetal: null,
  openModal: false,
  tr: null,

  oneProductListCbed: [],
  oneProductListDetal: [],

  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  parametrs_detal: null,
  parametrs_product: null,
  isShowProductModal: false,
  isShowCbedModal: false,
  productModalKey: random(1, 999),
  isDisabledCbed: true,
  isDisabledProduct: true,
  isDisabledDetal: true,

  selectedElements: {
    products: [],
    cbeds: [],
    detals: []
  }
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.parametrs_cbed = null;
  state.parametrs_detal = null;
  state.parametrs_product = null;
};

const isShowElementsTable = () => {
  const condition =
    state.selectedElements.products.length ||
    state.selectedElements.cbeds.length ||
    state.selectedElements.detals.length;
  return condition;
};

const setDetals = async ({ detal, e }) => {
  state.selectedDetal = detal;

  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  detalStore.addOneSelectDetal(res);

  state.tr = eSelectSpan(state.tr, e, 'active');
  if (state.tr_cb?.classList.contains('active')) {
    state.tr_cb.classList.replace('active', 'passive');
  }
  state.tr = eSelectSpan(state.tr, e);
  state.isDisabledDetal = false;
};

const infoDetal = () => {
  if (!state.selectedDetal) return false;

  state.detalModalKey = random(1, 999);
  state.parametrs_detal = state.selectedDetal.id;
};

const setCbed = async ({ cbed, e }) => {
  state.isDisabledDetal = true;
  if (state.selectedCbEd !== null) {
    state.tr_cb?.classList.remove('passive');
  }

  if (state.selectedCbEd && state.selectedCbEd.id == cbed.id) {
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('active');
    state.oneProductListDetal = [];
    state.isDisabledCbed = true;
    return (state.selectedCbEd = null);
  }
  const res = await cbedStore.getOneCbEdById({
    id: cbed.id
  });
  if (!res) return false;

  state.oneProductListDetal = res.listDetal;
  state.selectedCbEd = res;
  state.isDisabledCbed = false;
  if (state.tr_product && state.tr_product.classList.contains('active')) {
    state.tr_product.classList.replace('active', 'passive');
    state.selecteProduct.passive = true;
  }
  state.tr_cb = eSelectSpan(state.tr_cb, e, 'active');
};

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.isShowCbedModal = true;
};

const setProduct = async ({ product, e }) => {
  state.isDisabledDetal = true;
  state.isDisabledCbed = true;
  if (state.selecteProduct !== null) {
    state.tr_product.classList.remove('passive');
  }
  if (state.selecteProduct?.id === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    state.isDisabledProduct = true;
    e.classList.remove('active');
    state.selecteProduct = null;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;
  state.selecteProduct = res;
  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

  state.isDisabledProduct = false;

  state.tr_product = eSelectSpan(state.tr_product, e, 'active');
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.isShowProductModal = true;
};

/**
 * Возврашаем emit с объектом и типом
 * Если передан пропс с множественным выбором - складываем результат в массив
 */
const selectElement = async type => {
  let selectObj;

  if (type === IzdType.detal) {
    const isDetalAlreadySelected = isElementAlreadySelect(
      state.selectedDetal.id,
      'detals'
    );

    selectObj = await detalStore.getOneDetal({
      id: state.selectedDetal.id,
      modelsInclude: [ModuleInclude.cbed, ModuleInclude.product]
    });
    if (props.selectIsMany && !isDetalAlreadySelected)
      state.selectedElements.detals.push(selectObj);
  } else if (type === IzdType.cbed) {
    const isCbedAlreadySelected = isElementAlreadySelect(
      state.selectedCbEd.id,
      'cbeds'
    );
    selectObj = await cbedStore.getOneCbEdById({
      id: state.selectedCbEd.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.product]
    });
    if (props.selectIsMany && !isCbedAlreadySelected)
      state.selectedElements.cbeds.push(selectObj);
  } else if (type === IzdType.product) {
    const isProductAlreadySelected = isElementAlreadySelect(
      state.selecteProduct.id,
      'products'
    );

    selectObj = await productStore.getAllProductById({
      id: state.selecteProduct.id,
      modelsInclude: [ModuleInclude.detal, ModuleInclude.cbed]
    });

    if (props.selectIsMany && !isProductAlreadySelected)
      state.selectedElements.products.push(selectObj);
  }
  if (!props.selectIsMany) {
    return emitElememt(selectObj, type);
  }
};

const isElementAlreadySelect = (id: number, key: string): boolean => {
  const findElementIndex = state.selectedElements[key].findIndex(
    entity => entity.id === id
  );

  return findElementIndex !== -1;
};

const destroyModalF = (): void => {
  state.openModal = false;
  emits('close');
};

const emitElememt = (selectObj, type) => {
  destroyModalF();
  emits('unmount', { entity: selectObj, type });
};

const delSelectedPos = (arr, _id) => {
  state.selectedElements[arr] = state.selectedElements[arr].filter(
    el => el.id !== _id
  );
};

const emitToManyElements = () => {
  emits('unmount', state.selectedElements);
  destroyModalF();
};

onMounted(async () => {
  state.openModal = true;
});
</script>

<style scoped>
h3 {
  font-size: 24px;
  font-weight: bold;
  margin: 0;
}

:deep(.base-pagination-table),
:deep(.data-items) {
  --background: #f8f9fd;
  --primary: var(--background);
}

:deep(table.table-yui-kit, tr.table-yui-kit__tr) {
  --background: var(--white);
  background: var(--background);
}

:deep(.modal-yui-kit__modal-content) {
  padding: 30px;
}

:deep(.short-information__modal .modal-yui-kit__modal-content) {
  padding: 0;
}

:deep(table.table-yui-kit tbody.table-yui-kit__tbody) {
  height: calc(100vh - 440px);
}

.main_table_control {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.header_block input[type='text'] {
  width: 100%;
}
</style>
