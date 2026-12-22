<template>
  <div
    class="right-menu-modal"
    :data-testid="props.dataTestid"
    @unmount-support="startThisTour"
  >
    <div
      data-testid="ModalMaterialParent-LeftModalDestroy"
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
    ></div>
    <div
      data-testid="ModalMaterialParent-RightModalContent"
      data-tour-id="ModalMaterialParent-Main"
      :class="destroyModalRight"
    >
      <div data-testid="ModalMaterialParent-HiddenContent" :style="hiddens">
        <BaseTitle
          data-testid="ModalMaterialParent-Title"
          data-tour-id="ModalMaterialParent-Title"
          @unmount-support="startThisTour"
        >
          Принадлежность материала.
        </BaseTitle>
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
            <p
              data-testid="ModalMaterialParent-Paragraph-Izd"
              data-tour-id="ModalMaterialParent-ProductCount"
            >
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
                    colspan="3"
                    data-testid="ModalMaterialParent-ProductsTableHead-Izd"
                    data-tour-id="ModalMaterialParent-Column-Izdelie-1"
                    rowspan="1"
                  >
                    Изделие
                  </th>
                  <th
                    class="tooltip"
                    data-testid="ModalMaterialParent-ProductsTableHead-Material"
                    data-tour-id="ModalMaterialParent-Column-MaterialKolVoMaterialaNa1Ed-2"
                    rowspan="2"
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
                  <th
                    data-testid="ModalMaterialParent-ProductsTableHead2-Name"
                    data-tour-id="ModalMaterialParent-Column-Naimenovanie-3"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="ModalMaterialParent-ProductsTableHead2-Deficit"
                    data-tour-id="ModalMaterialParent-Column-Deficit-4"
                  >
                    Дефицит
                  </th>
                  <th
                    class="tooltip"
                    data-testid="ModalMaterialParent-ProductsTableHead2-DeficitByBuyers"
                    data-tour-id="ModalMaterialParent-Column-DeficitPoZakazamPokupatelya-5"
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
                    class="center"
                    data-testid="ModalMaterialParent-ProductsTableBody-Name"
                    :rowspan="product.materialList.length + 2"
                  >
                    {{ product.name }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalMaterialParent-ProductsTableBody-Deficit"
                    :rowspan="product.materialList.length + 2"
                  >
                    {{
                      -(
                        Number(product.min_remaining) +
                        Number(product.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalMaterialParent-ProductsTableBody-DeficitMaterial"
                    :rowspan="product.materialList.length + 2"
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
            <p
              data-testid="ModalMaterialParent-Paragraph-Cbed"
              data-tour-id="ModalMaterialParent-AssemblyCount"
            >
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
                    data-testid="ModalMaterialParent-TableHeadCbed-Cbed"
                    data-tour-id="ModalMaterialParent-Column-SborochnayaEdinica-6"
                    rowspan="1"
                  >
                    Сборочная единица
                  </th>
                  <th
                    class="tooltip"
                    data-testid="ModalMaterialParent-TableHeadCbed-Izd"
                    data-tour-id="ModalMaterialParent-Column-Izdelie-7"
                    rowspan="2"
                  >
                    Изделие
                  </th>
                  <th
                    class="tooltip"
                    data-testid="ModalMaterialParent-TableHeadCbed-Material"
                    data-tour-id="ModalMaterialParent-Column-MaterialKolVoMaterialaNa1Ed-8"
                    rowspan="2"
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
                  <th
                    data-testid="ModalMaterialParent-TableHead-Name"
                    data-tour-id="ModalMaterialParent-Column-Naimenovanie-9"
                  >
                    Наименование
                  </th>
                  <th
                    data-testid="ModalMaterialParent-TableHead-Deficit"
                    data-tour-id="ModalMaterialParent-Column-Deficit-10"
                  >
                    Дефицит
                  </th>
                  <th
                    class="tooltip"
                    data-testid="ModalMaterialParent-TableHead-Deficit"
                    data-tour-id="ModalMaterialParent-Column-DeficitPoZakazamPokupatelya-11"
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
                    class="center"
                    data-testid="ModalMaterialParent-CbetTBody-Name"
                    :rowspan="cbed.materialList.length + 2"
                  >
                    {{ cbed.name }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalMaterialParent-CbetTBody-Cbed"
                    :rowspan="cbed.materialList.length + 2"
                  >
                    {{
                      -(
                        Number(cbed.min_remaining) +
                        Number(cbed.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalMaterialParent-CbetTBody-Colvo"
                    :rowspan="cbed.materialList.length + 2"
                  >
                    {{ -Number(cbed.shipments_kolvo) }}
                  </td>
                  <td
                    class="center type-issue tooltip"
                    data-testid="ModalMaterialParent-CbetTBody-Izd"
                    :rowspan="cbed.materialList.length + 2"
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
            <p
              data-testid="ModalMaterialParent-Paragraph-Detal"
              data-tour-id="ModalMaterialParent-PartCount"
            >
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
                    colspan="3"
                    data-testid="ModalMaterialParent-DetalThead-Detal"
                    data-tour-id="ModalMaterialParent-Column-Detal-12"
                    rowspan="1"
                  >
                    Деталь
                  </th>
                  <th
                    class="tooltip"
                    data-testid="ModalMaterialParent-DetalThead-Izd"
                    data-tour-id="ModalMaterialParent-Column-Izdelie-13"
                    rowspan="2"
                  >
                    Изделие
                  </th>
                  <th
                    class="tooltip"
                    data-testid="ModalMaterialParent-DetalThead-Material"
                    data-tour-id="ModalMaterialParent-Column-MaterialKolVoMaterialaNa1Ed-14"
                    rowspan="2"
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
                  <th
                    data-testid="ModalMaterialParent-DetalThead-Name"
                    data-tour-id="ModalMaterialParent-Column-Naimenovanie-15"
                  >
                    >Наименование
                  </th>
                  <th
                    data-testid="ModalMaterialParent-DetalThead-Deficit"
                    data-tour-id="ModalMaterialParent-Column-Deficit-16"
                  >
                    >Дефицит
                  </th>
                  <th
                    class="tooltip"
                    data-testid="ModalMaterialParent-DetalThead-DeficitByBuyers"
                    data-tour-id="ModalMaterialParent-Column-DeficitPoZakazamPokupatelya-17"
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
                    class="center"
                    data-testid="ModalMaterialParent-DetalTbody-Name"
                    :rowspan="detal.materialList.length + 2"
                  >
                    {{ detal.name }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalMaterialParent-DetalTbody-Detal"
                    :rowspan="detal.materialList.length + 2"
                  >
                    {{
                      -(
                        Number(detal.min_remaining) +
                        Number(detal.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td
                    class="center"
                    data-testid="ModalMaterialParent-DetalTbody-Kolvo"
                    :rowspan="detal.materialList.length + 2"
                  >
                    {{ -Number(detal.shipments_kolvo) }}
                  </td>
                  <td
                    class="center type-issue tooltip"
                    data-testid="ModalMaterialParent-DetalTbody-Products"
                    :rowspan="detal.materialList.length + 2"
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
import { useTour } from '@/extensions/use-tour';
import { modalMaterialParentTour } from './modal-material-parent.tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
/**
 * [TemplateDiscovery]:
 * Пока непонятно как проверить
 * [DiscoveryConditions]:

 */

import { useModal } from '@/extensions/use-modal';

import { reactive, onMounted } from 'vue';
import useDeficitApi from '@/api/deficit';
import { IModalMaterialParentProps } from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import { IzdType } from '@pksep/zod-shared';

const emits = defineEmits(['unmount']);
const deficitApi = useDeficitApi();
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

  state.parents = await deficitApi.fetchMaterialParents(props.mat_id);
  if (!state.parents) return destroyModalF();

  state.products = state.parents.filter(el => el.type == IzdType.product);
  state.cbeds = state.parents.filter(el => el.type == IzdType.cbed);
  state.detals = state.parents.filter(el => el.type == IzdType.detal);

  for (const item of state.parents) {
    if (item.type == 'provider' && item.count)
      state.countProviders == item.count;
  }
});

const { startThisTour } = useTour(
  'modal-material-parent-tour',
  modalMaterialParentTour
);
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
