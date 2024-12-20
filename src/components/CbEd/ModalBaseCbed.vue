<template>
  <YModal :open="state.openModal" @close="emits('unmount')" class="base-modal">
    <section class="base-modal__section">
      <h3 class="base-modal__section-heading">База сборочных единиц</h3>
      <div class="base-modal__section__tables">
        <TableProduct
          @unmount_set_product="setProduct"
          @unmount_db_set_product="infoModalProduct"
          light
        />

        <TableCbed
          @unmount_set_cbed="setCbed"
          @unmount_db_set_cbed="infoModalCbed"
          :ids-to-ignore="state.idsToIgnore"
          :list-cbed="state.oneProductListCbed"
          light
        />
      </div>
      <YButton
        class="base-modal__section-select__button"
        size="small"
        :disabled="state.isDisabled"
        @click="responsCbed"
      >
        Выбрать
      </YButton>
      <div class="table-yui-kit__border" v-if="state.cbedList.length > 0">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" width="30%">Обозначение</th>
              <th class="table-yui-kit__th colored" width="30%">Выбранное</th>
              <th class="table-yui-kit__th colored" width="10%">ЕИ</th>
              <th class="table-yui-kit__th colored" width="10%">Количество</th>
              <th class="table-yui-kit__th colored" width="10%"></th>
            </tr>
          </thead>
          <tbody class="table-yui-kit__tbody">
            <tr
              class="table-yui-kit__tr"
              v-for="cb of state.cbedList"
              :key="cb"
            >
              <td class="table-yui-kit__td" width="30%">
                <YInput
                  type="text"
                  v-model="cb.designation"
                  class="table-input"
                />
              </td>
              <td class="table-yui-kit__td" width="30%">{{ cb.name }}</td>
              <td class="table-yui-kit__td" width="10%">
                <YDropdown
                  class="base-modal__dropdown"
                  :options="state.units"
                  @change="val => state.units.indexOf(val)"
                />
              </td>
              <td class="table-yui-kit__td" width="10%">
                <YInput
                  type="number"
                  v-model="cb.quantity"
                  class="table-input"
                />
              </td>
              <td class="table-yui-kit__td" width="5%">
                <YButton
                  type="ghost"
                  @click="delCbed(cb.id)"
                  size="small"
                  disabled
                >
                  <YIcon name="delete-small" />
                </YButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div class="base-modal__section-button-return" v-if="!props.get_one">
      <YButton @click="state.openModal = false" type="outline">
        Отменить
      </YButton>
      <YButton @click="returnCbedList"> Добавить </YButton>
    </div>
  </YModal>
  <ModalCbed
    :id="state.parametrs_cbed"
    :key="state.cbedModalKey"
    v-if="state.parametrs_cbed"
  />
  <ModalProduct
    :id="state.parametrs_product"
    :key="state.productModalKey"
    v-if="state.parametrs_product"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed/create Создать сборочную единицу
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" - "Сборочную единицу (тип СБ)"
 */
// import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { onBeforeMount, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct';
import TableCbed from '@/components/CbEd/TableCbed';
import { IModalBaseCbedProps } from '@/components/CbEd/interfaces/interfaces';

const productStore = useProductStore();
const cbedStore = useCbedStore();

const emits = defineEmits(['unmount', 'responsCbed']);

const props = withDefaults(defineProps<IModalBaseCbedProps>(), {
  listCbed: () => [],
  openModal: false,
  get_one: false
});

const state = reactive({
  isDisabled: true,
  tr: null,
  tr_cb: null,
  tr_product: null,
  idsToIgnore: [],
  oneProductListCbed: [],
  parametrs_cbed: null,
  parametrs_product: null,
  productModalKey: random(1, 999),
  cbedModalKey: 0,
  units: ['шт', 'л', 'кг', 'м', 'м.куб'],
  selected: {
    detal: null,
    product: null,
    cbed: null
  },
  selectedItem: {
    id: null,
    name: null,
    type: null
  },

  selecteProductId: null,
  cbedList: []
});

const setCbed = async ({ cbed, e }) => {
  if (state.selected.cbed !== null) {
    state.tr_cb?.classList.remove('passive');
  }
  if (state.selected.cbed && state.selected.cbed.id == cbed.id) {
    e.classList.remove('active');
    state.oneProductListDetal = [];
    state.isDisabled = true;
    return (state.selected.cbed = null);
  }
  const res = await cbedStore.getOneCbEdById({
    id: cbed.id
  });
  if (!res) return false;

  const result = await cbedStore.getOneCbEdBelongs(res.id);
  if (!result) return false;

  res.detals = result.detals;
  res.products = result.products;
  state.oneProductListDetal = result.listDetal;
  state.selected.cbed = res;
  cbedStore.setOneCbed(res);

  if (state.tr_product && state.tr_product.classList.contains('active')) {
    state.tr_product.classList.replace('active', 'passive');
    state.selected.product.passive = true;
  }

  state.isDisabled = false;
  state.tr_cb = eSelectSpan(state.tr_cb, e, 'active');
};

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const setProduct = async ({ product, e }) => {
  state.selected.cbed = null;
  if (state.selected.product !== null) {
    state.tr_product.classList.remove('passive');
  }
  if (state.selected.product?.id === product.id) {
    e.classList.remove('active');
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    state.selected.product = null;
    state.isDisabled = true;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;
  state.selected.product = res;

  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

  state.tr_product = eSelectSpan(state.tr_product, e, 'active');
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const responsCbed = () => {
  if (!state.selected.cbed) return 0;

  if (props.getListCbed) {
    let add = true;
    if (state.cbedList.length > 0) {
      for (const cb of state.cbedList) {
        if (cb.id == state.selected.cbed.id) add = false;
      }
    }
    if (add) {
      state.cbedList.push({
        designation: state.selected.cbed.designation,
        name: state.selected.cbed.name,
        id: state.selected.cbed.id,
        quantity: 1,
        units: 1
      });
    }
    return 0;
  }
  emits('responsCbed', state.selectedCbed);
  state.openModal = false;
};

const returnCbedList = () => {
  emits('responsCbed', state.cbedList);
  state.openModal = false;
};

/*
const changeKolvo = (val, cb) => {
  cb.quantity = Number(val.value);
};

const changeDesignation = (val, cb) => {
  cb.designation = val.value;
};

const selecter = (val, cb) => {
  cb.units = val.value;
};
*/

const delCbed = id => {
  state.cbedList = state.cbedList.filter(cb => cb.id != id);
};

onBeforeMount(async () => {
  state.idsToIgnore = [Number(props?.relativeCbedId)]
    .concat(props.listCbed.map(currentCbed => currentCbed.id))
    .filter(Boolean);

  if (props.listCbed) state.cbedList = props.listCbed;
  state.openModal = true;
});
</script>

<style scoped>
.base-modal {
  min-height: 100vh;
  overflow-y: scroll;
  overflow-x: hidden;
  width: 70%;
}

.base-modal__section {
  display: grid;
  padding: 15px;
  gap: 10px;
}

.base-modal__section-heading {
  font-size: 20px;
  font-weight: bold;
  margin-top: 0;
  margin-bottom: 5px;
}

.base-modal__section__tables {
  display: grid;
  grid-template-columns: repeat(2, 0.1fr);
  column-gap: 20px;
  justify-content: center;
  & :deep(div.table-yui-kit__border) {
    --width: 32vw;
  }
  & :deep(.base-pagination-table) {
    --background: #f8f9fd;
  }
  & :deep(.table-yui-kit__tr) {
    --background: var(--white);
  }
}

.base-modal__section-select__button {
  justify-self: end;
}

:deep(.modal-yui-kit__modal-content) {
  display: grid;
  align-content: space-between;
}
.base-modal__dropdown {
  --width: 75px;
  & :deep(.select-list-yui-kit__list) {
    display: grid;
  }
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0px 0px 22px 0px #00000012;
  padding: 15px;
  align-self: end;
  gap: 20px;
  margin: 30px;
}

.table-yui-kit__border {
  justify-self: start;
  width: 70%;
}

.table-input {
  width: 100%;
  font-size: 14px;
  & :deep(.input-yui-kit__input) {
    font-size: 14px !important;
  }
}

:global(input) {
  border-radius: 0;
  padding: 0;
  border: none;
}

table.table-yui-kit {
  table-layout: fixed;
  font-size: 14px;
  border: none;
  width: 100%;
}

table.table-yui-kit td.table-yui-kit__td {
  & button.button-yui-kit {
    padding: 2px;
    & .icon-yui-kit {
      color: var(--color, var(--red5));
    }
  }
  & .disabled-yui-kit {
    background-color: transparent;
    & .icon-yui-kit {
      --color: #d5d5d6;
    }
  }
}
</style>
