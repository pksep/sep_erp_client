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
        disabled
        @click="responsCbed"
      >
        Выбрать
      </YButton>
      <!-- Cbed List -->
      <div class="table-yui-kit__border" v-if="state.cbedList.length > 0">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th">Обозначение</th>
              <th class="table-yui-kit__th">Выбранное</th>
              <th class="table-yui-kit__th">ЕИ</th>
              <th class="table-yui-kit__th">Количество</th>
              <th class="table-yui-kit__th">Действие</th>
            </tr>
          </thead>
          <tbody class="table-yui-kit__tbody">
            <tr
              class="table-yui-kit__tr"
              v-for="cb of state.cbedList"
              :key="cb"
            >
              <td class="table-yui-kit__td">
                <YInput type="text" v-model="cb.designation" />
              </td>
              <td class="table-yui-kit__td">{{ cb.name }}</td>
              <td class="table-yui-kit__td">
                <YDropdown :items="cb.units" />
                <!--
                <select
                  class="select-small"
                  @change="e => selecter(e.target, cb)"
                  v-model="cb.units"
                >
                  <option value="1" v-if="cb.units == 1 || cb.units">шт</option>
                  <option value="2" v-if="cb.units == 2 || cb.units">л</option>
                  <option value="3" v-if="cb.units == 3 || cb.units">кг</option>
                  <option value="4" v-if="cb.units == 4 || cb.units">м</option>
                  <option value="5" v-if="cb.units == 5 || cb.units">
                    м.куб
                  </option>
                </select>
                -->
              </td>
              <td class="table-yui-kit__td">
                <YInput type="number" v-model="cb.quantity" />
              </td>
              <td class="table-yui-kit__td" @click="delCbed(cb.id)">удалить</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div class="base-modal__section-button-return" v-if="!props.get_one">
      <YButton @click="returnCbedList" v-if="state.cbedList">
        Добавить выбранное
      </YButton>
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
import { ModuleInclude } from '@sep-erp-server/zod-shared';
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
  selectedCbed: null,
  tr: null,
  tr_cb: null,
  tr_product: null,
  idsToIgnore: [],
  oneProductListCbed: [],
  parametrs_cbed: null,
  parametrs_product: null,
  productModalKey: random(1, 999),
  cbedModalKey: 0,
  selecteProductId: null,
  cbedList: []
});

const setCbed = async ({ cbed, e }) => {
  state.selectedCbed = cbed;

  const res = await cbedStore.getOneCbEdById({
    id: cbed.id
  });
  if (!res) return false;
  state.selectedCbed = res;
  cbedStore.setOneCbed(res);

  state.tr_cb = eSelectSpan(state.tr_cb, e);
};

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const setProduct = async ({ product, e }) => {
  if (state.selecteProductId === product.id) {
    cbedStore.clearFilterCbedByProduct();
    e.classList.remove('td-row-all');
    state.oneProductListCbed = [];
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id,
    modelsInclude: [ModuleInclude.cbed]
  });

  if (!res) return false;
  state.selecteProductId = res.id;
  state.oneProductListCbed = res.listCbed;
  state.tr_product = eSelectSpan(state.tr_product, e);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const responsCbed = () => {
  if (!state.selectedCbed) return 0;

  if (props.getListCbed) {
    let add = true;
    if (state.cbedList.length > 0) {
      for (const cb of state.cbedList) {
        if (cb.id == state.selectedCbed.id) add = false;
      }
    }
    if (add) {
      state.cbedList.push({
        designation: state.selectedCbed.designation,
        name: state.selectedCbed.name,
        id: state.selectedCbed.id,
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
}

.base-modal__section {
  display: grid;
  padding: 15px;
}

.base-modal__section-heading {
  font-size: 20px;
  font-weight: bold;
  margin-top: 15px;
  margin-bottom: 15px;
}

.base-modal__section__tables {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  column-gap: 20px;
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
</style>
