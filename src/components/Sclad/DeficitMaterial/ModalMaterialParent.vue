<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalMaterialParent-LeftModalDestroy"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalMaterialParent-RightModalContent"
    >
      <div :style="hiddens" data-testid="ModalMaterialParent-HiddenContent">
        <h3 data-testid="ModalMaterialParent-Title">
          Принадлежность материала.
        </h3>
        <div class="block" data-testid="ModalMaterialParent-Block">
          <p data-testid="ModalMaterialParent-Paragraph-BuyersParagraph">
            <strong data-testid="ModalMaterialParent-Paragraph-BuyersTitle"
              >Поставщики: </strong
            ><span data-testid="ModalMaterialParent-Paragraph-Buyers">{{
              state.countProviders
            }}</span>
          </p>
          <p data-testid="ModalMaterialParent-Paragraph-InstrumentParagraph">
            <strong data-testid="ModalMaterialParent-Title-Instrument"
              >Инструмент: </strong
            ><span data-testid="ModalMaterialParent-Instrument">{{
              state.countTools
            }}</span>
          </p>
          <p data-testid="ModalMaterialParent-Paragraph-Equipment">
            <strong data-testid="ModalMaterialParent-Title-Equipment"
              >Оборудование: </strong
            ><span data-testid="ModalMaterialParent-Equipment">{{
              state.countEquipment
            }}</span>
          </p>
          <p data-testid="ModalMaterialParent-Paragraph-Equipment">
            <strong data-testid="ModalMaterialParent-Title-Equipment"
              >Сотрудник: </strong
            ><span data-testid="ModalMaterialParent-Equipment">{{
              state.countUsers
            }}</span>
          </p>

          <div class="table_block" data-testid="ModalMaterialParent-Block2">
            <p data-testid="ModalMaterialParent-Paragraph-Izd">
              <strong data-testid="ModalMaterialParent-Title-Izd"
                >Изделие</strong
              >: {{ state.products.length }}
            </p>
            <table
              v-if="state.products.length"
              data-testid="ModalMaterialParent-ProductsTable"
            >
              <tbody data-testid="ModalMaterialParent-ProductsTbody">
                <tr
                  data-testid="ModalMaterialParent-ProductsTableRow1-TableHead"
                >
                  <th
                    data-testid="ModalMaterialParent-ProductsTableHead-Izd"
                    colspan="3"
                    rowspan="1"
                  >
                    Изделие
                  </th>
                  <th
                    class="tooltip"
                    rowspan="2"
                    data-testid="ModalMaterialParent-ProductsTableHead-Material"
                  >
                    Материал
                    <p
                      class="tooltiptext"
                      data-testid="ModalMaterialParent-ProductsTableHead-ColTooltip"
                    >
                      Кол-во материала на 1 ед.
                    </p>
                  </th>
                </tr>
                <tr
                  data-testid="ModalMaterialParent-ProductsTableRow2-TableHead"
                >
                  <th data-testid="ModalMaterialParent-ProductsTableHead2-Name">
                    Наименование
                  </th>
                  <th
                    data-testid="ModalMaterialParent-ProductsTableHead2-Deficit"
                  >
                    Дефицит
                  </th>
                  <th
                    data-testid="ModalMaterialParent-ProductsTableHead2-DeficitByBuyers"
                    class="tooltip"
                  >
                    Дефицит по заказам покупателя
                  </th>
                </tr>
              </tbody>
              <tbody
                v-for="product of state.products"
                :key="product.id"
                :data-testid="`ModalMaterialParent-ProductsTableRow-Tbody${product.id}`"
              >
                <tr data-testid="ModalMaterialParent-ProductsTableBody-Row">
                  <td
                    :rowspan="product.materialList.length + 2"
                    class="center"
                    data-testid="ModalMaterialParent-ProductsTableBody-Name"
                  >
                    {{ product.name }}
                  </td>
                  <td
                    :rowspan="product.materialList.length + 2"
                    class="center"
                    data-testid="ModalMaterialParent-ProductsTableBody-Deficit"
                  >
                    {{
                      -(
                        Number(product.min_remaining) +
                        Number(product.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td
                    :rowspan="product.materialList.length + 2"
                    class="center"
                    data-testid="ModalMaterialParent-ProductsTableBody-DeficitMaterial"
                  >
                    {{ -Number(product.shipments_kolvo) }}
                  </td>
                </tr>
                <tr
                  v-for="mat of product.materialList"
                  :key="mat"
                  data-testid="ModalMaterialParent-ProductsTableBody-RowDeficitByBuyers"
                >
                  <td
                    class="center"
                    data-testid="ModalMaterialParent-ProductsTableBody-DeficitByBuyers"
                  >
                    {{ Math.round(mat.quantity) + ' ' + returnEz(mat.units) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="table_block" data-testid="ModalMaterialParent-Block3">
            <p data-testid="ModalMaterialParent-Paragraph-Cbed">
              <strong data-testid="ModalMaterialParent-Cbed-Title"
                >Сборка</strong
              >: {{ state.cbeds.length }}
            </p>
            <table
              v-if="state.cbeds.length"
              data-testid="ModalMaterialParent-Cbed-Length"
            >
              <thead data-testid="ModalMaterialParent-Cbed-Thead">
                <tr data-testid="ModalMaterialParent-Cbed-TableRow">
                  <th
                    colspan="3"
                    rowspan="1"
                    data-testid="ModalMaterialParent-TableHeadCbed-Cbed"
                  >
                    Сборочная единица
                  </th>
                  <th
                    class="tooltip"
                    rowspan="2"
                    data-testid="ModalMaterialParent-TableHeadCbed-Izd"
                  >
                    Изделие
                  </th>
                  <th
                    class="tooltip"
                    rowspan="2"
                    data-testid="ModalMaterialParent-TableHeadCbed-Material"
                  >
                    Материал
                    <p
                      class="tooltiptext"
                      data-testid="ModalMaterialParent-TableHeadCbed-Colvo"
                    >
                      Кол-во материала на 1 ед.
                    </p>
                  </th>
                </tr>
                <tr data-testid="ModalMaterialParent-TableHeadCbed-TableRow">
                  <th data-testid="ModalMaterialParent-TableHead-Name">
                    Наименование
                  </th>
                  <th data-testid="ModalMaterialParent-TableHead-Deficit">
                    Дефицит
                  </th>
                  <th
                    data-testid="ModalMaterialParent-TableHead-Deficit"
                    class="tooltip"
                  >
                    Дефицит по заказам покупателя
                  </th>
                </tr>
              </thead>
              <tbody
                v-for="cbed of state.cbeds"
                :key="cbed.id"
                :data-testid="`ModalMaterialParent-CbedTable-Tbody${cbed.id}`"
              >
                <tr data-testid="ModalMaterialParent-CbetTable-TbodyRow">
                  <td
                    data-testid="ModalMaterialParent-CbetTBody-Name"
                    :rowspan="cbed.materialList.length + 2"
                    class="center"
                  >
                    {{ cbed.name }}
                  </td>
                  <td
                    :rowspan="cbed.materialList.length + 2"
                    class="center"
                    data-testid="ModalMaterialParent-CbetTBody-Cbed"
                  >
                    {{
                      -(
                        Number(cbed.min_remaining) +
                        Number(cbed.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td
                    :rowspan="cbed.materialList.length + 2"
                    class="center"
                    data-testid="ModalMaterialParent-CbetTBody-Colvo"
                  >
                    {{ -Number(cbed.shipments_kolvo) }}
                  </td>
                  <td
                    :rowspan="cbed.materialList.length + 2"
                    class="center type-issue tooltip"
                    data-testid="ModalMaterialParent-CbetTBody-Izd"
                  >
                    Изделий: {{ cbed.products.length }}
                    <p
                      class="tooltiptext"
                      data-testid="ModalMaterialParent-CbetTBody-IzdParagraph"
                    >
                      <span
                        v-for="(item, inx) of cbed.products"
                        :key="item.id"
                        :data-testid="`ModalMaterialParent-CbetTBody-IzdText${item.id}`"
                      >
                        {{ inx + 1 }}. {{ item.name }}
                      </span>
                    </p>
                  </td>
                </tr>
                <tr
                  v-for="mat of cbed.materialList"
                  :key="mat.id"
                  :data-testid="`ModalMaterialParent-CbetTBody-TableRow${mat.id}`"
                >
                  <td
                    class="center"
                    data-testid="ModalMaterialParent-CbedTBody-Quantity"
                  >
                    {{ Math.round(mat.quantity) + ' ' + returnEz(mat.units) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="table_block" data-testid="ModalMaterialParent-Block3">
            <p data-testid="ModalMaterialParent-Paragraph-Detal">
              <strong data-testid="ModalMaterialParent-Title-Detal"
                >Деталь</strong
              >: {{ state.detals.length }}
            </p>
            <table
              v-if="state.detals.length"
              data-testid="ModalMaterialParent-Table"
            >
              <thead data-testid="ModalMaterialParent-DetalThead">
                <tr data-testid="ModalMaterialParent-DetalThead-TableRow">
                  <th
                    data-testid="ModalMaterialParent-DetalThead-Detal"
                    colspan="3"
                    rowspan="1"
                  >
                    Деталь
                  </th>
                  <th
                    class="tooltip"
                    rowspan="2"
                    data-testid="ModalMaterialParent-DetalThead-Izd"
                  >
                    Изделие
                  </th>
                  <th
                    class="tooltip"
                    rowspan="2"
                    data-testid="ModalMaterialParent-DetalThead-Material"
                  >
                    Материал
                    <p
                      class="tooltiptext"
                      data-testid="ModalMaterialParent-DetalThead-Col"
                    >
                      Кол-во материала на 1 ед.
                    </p>
                  </th>
                </tr>
                <tr data-testid="ModalMaterialParent-DetalThead-TableRow">
                  <th data-testid="ModalMaterialParent-DetalThead-Name">
                    >Наименование
                  </th>
                  <th data-testid="ModalMaterialParent-DetalThead-Deficit">
                    >Дефицит
                  </th>
                  <th
                    class="tooltip"
                    data-testid="ModalMaterialParent-DetalThead-DeficitByBuyers"
                  >
                    >Дефицит по заказам покупателя
                  </th>
                </tr>
              </thead>
              <tbody
                v-for="detal of state.detals"
                :key="detal.id"
                :data-testid="`ModalMaterialParent-DetalTbody${detal.id}`"
              >
                <tr data-testid="ModalMaterialParent-DetalTbody-TableRow">
                  <td
                    data-testid="ModalMaterialParent-DetalTbody-Name"
                    :rowspan="detal.materialList.length + 2"
                    class="center"
                  >
                    {{ detal.name }}
                  </td>
                  <td
                    :rowspan="detal.materialList.length + 2"
                    class="center"
                    data-testid="ModalMaterialParent-DetalTbody-Detal"
                  >
                    {{
                      -(
                        Number(detal.min_remaining) +
                        Number(detal.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td
                    :rowspan="detal.materialList.length + 2"
                    class="center"
                    data-testid="ModalMaterialParent-DetalTbody-Kolvo"
                  >
                    {{ -Number(detal.shipments_kolvo) }}
                  </td>
                  <td
                    :rowspan="detal.materialList.length + 2"
                    class="center type-issue tooltip"
                    data-testid="ModalMaterialParent-DetalTbody-Products"
                  >
                    Изделий: {{ detal.products.length }}
                    <p
                      class="tooltiptext"
                      data-testid="ModalMaterialParent-DetalTbody-ProductsTooltip"
                    >
                      <span
                        v-for="(item, inx) of detal.products"
                        :key="item.id"
                        :data-testid="`ModalMaterialParent-DetalTbody-ProductsTooltip${item.id}`"
                      >
                        {{ inx + 1 }}. {{ item.name }}
                      </span>
                    </p>
                  </td>
                </tr>
                <tr
                  v-for="mat of detal.materialList"
                  :key="mat"
                  :data-testid="`ModalMaterialParent-DetalTbody-Material${mat.id}`"
                >
                  <td
                    class="center"
                    data-testid="ModalMaterialParent-DetalTbody-MaterialCell"
                  >
                    {{ Math.round(mat.quantity) + ' ' + returnEz(mat.units) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Пока непонятно как проверить
 * [DiscoveryConditions]:

 */

import { useModal } from '@/extensions/use-modal';

import { reactive, onMounted } from 'vue';
import { useDeficitStore } from '@/stores/deficit';
import { IModalMaterialParentProps } from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import { IzdType } from '@sep-erp-server/zod-shared';

const emits = defineEmits(['unmount']);
const deficitStore = useDeficitStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const props = withDefaults(defineProps<IModalMaterialParentProps>(), {});

const state = reactive({
  parents: [],

  products: [],
  cbeds: [],
  detals: [],

  countProviders: 0,
  countUsers: 0,
  countEquipment: 0,
  countTools: 0
});

const returnEz = units => {
  let str = '(шт)';
  if (units == 1) str = '(шт)';
  if (units == 2) str = '(л)';
  if (units == 3) str = '(кг)';
  if (units == 4) str = '(м)';
  if (units == 5) str = '(м.куб)';

  return str;
};

onMounted(async () => {
  if (!props.mat_id) return destroyModalF();

  state.parents = await deficitStore.fetchMatRemParent(props.mat_id);
  if (!state.parents) return destroyModalF();

  state.products = state.parents.filter(el => el.type == IzdType.product);
  state.cbeds = state.parents.filter(el => el.type == IzdType.cbed);
  state.detals = state.parents.filter(el => el.type == IzdType.detal);

  for (const item of state.parents) {
    if (item.type == 'provider' && item.count)
      state.countProviders == item.count;
  }
});
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block * {
  margin: 3px;
}
.block {
  display: flex;
  flex-direction: column;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
textarea {
  height: 130px;
}
.table_block {
  margin-top: 50px;
  display: flex;
  flex-direction: column;
  padding-top: 5px;
  padding-bottom: 5px;
}
.tooltiptext {
  top: 100px;
  left: 100px;
  height: fit-content;
  width: 100px;
  display: flex;
  flex-direction: column;
}
.tooltiptext > span {
  margin-top: 5px;
}
</style>
