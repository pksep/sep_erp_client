<template>
  <div
    class="right-menu-modal"
    data-testid="ModalMaterialParent-RightMenuModal"
  >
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
        <h3 data-testid="ModalMaterialParent">Принадлежность материала.</h3>
        <div class="block">
          <p>
            <strong>Поставщики: </strong><span>{{ state.countProviders }}</span>
          </p>
          <p>
            <strong>Инстремент: </strong><span>{{ state.countTools }}</span>
          </p>
          <p>
            <strong>Оборудование: </strong
            ><span>{{ state.countEquipment }}</span>
          </p>
          <p>
            <strong>Сотрудник: </strong><span>{{ state.countUsers }}</span>
          </p>

          <div class="table_block">
            <p><strong>Изделие</strong>: {{ state.products.length }}</p>
            <table v-if="state.products.length">
              <tbody>
                <tr>
                  <th colspan="3" rowspan="1">Изделие</th>
                  <th class="tooltip" rowspan="2">
                    Материал
                    <p class="tooltiptext">Кол-во материала на 1 ед.</p>
                  </th>
                </tr>
                <tr>
                  <th>Наименование</th>
                  <th>Дефицит</th>
                  <th class="tooltip">Дефицит по заказам покупателя</th>
                </tr>
              </tbody>
              <tbody v-for="product of state.products" :key="product">
                <tr>
                  <td :rowspan="product.materialList.length + 2" class="center">
                    {{ product.name }}
                  </td>
                  <td :rowspan="product.materialList.length + 2" class="center">
                    {{
                      -(
                        Number(product.min_remaining) +
                        Number(product.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td :rowspan="product.materialList.length + 2" class="center">
                    {{ -Number(product.shipments_kolvo) }}
                  </td>
                </tr>
                <tr v-for="mat of product.materialList" :key="mat">
                  <td class="center">
                    {{ Math.round(mat.quantity) + ' ' + returnEz(mat.units) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="table_block">
            <p><strong>Сборка</strong>: {{ state.cbeds.length }}</p>
            <table v-if="state.cbeds.length">
              <tbody>
                <tr>
                  <th colspan="3" rowspan="1">Сборочная единица</th>
                  <th class="tooltip" rowspan="2">Изделие</th>
                  <th class="tooltip" rowspan="2">
                    Материал
                    <p class="tooltiptext">Кол-во материала на 1 ед.</p>
                  </th>
                </tr>
                <tr>
                  <th>Наименование</th>
                  <th>Дефицит</th>
                  <th class="tooltip">Дефицит по заказам покупателя</th>
                </tr>
              </tbody>
              <tbody v-for="cbed of state.cbeds" :key="cbed">
                <tr>
                  <td :rowspan="cbed.materialList.length + 2" class="center">
                    {{ cbed.name }}
                  </td>
                  <td :rowspan="cbed.materialList.length + 2" class="center">
                    {{
                      -(
                        Number(cbed.min_remaining) +
                        Number(cbed.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td :rowspan="cbed.materialList.length + 2" class="center">
                    {{ -Number(cbed.shipments_kolvo) }}
                  </td>
                  <td
                    :rowspan="cbed.materialList.length + 2"
                    class="center type-issue tooltip"
                  >
                    Изделий: {{ cbed.products.length }}
                    <p class="tooltiptext">
                      <span v-for="(item, inx) of cbed.products" :key="item">
                        {{ inx + 1 }}. {{ item.name }}
                      </span>
                    </p>
                  </td>
                </tr>
                <tr v-for="mat of cbed.materialList" :key="mat">
                  <td class="center">
                    {{ Math.round(mat.quantity) + ' ' + returnEz(mat.units) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="table_block">
            <p><strong>Деталь</strong>: {{ state.detals.length }}</p>
            <table v-if="state.detals.length">
              <tbody>
                <tr>
                  <th colspan="3" rowspan="1">Деталь</th>
                  <th class="tooltip" rowspan="2">Изделие</th>
                  <th class="tooltip" rowspan="2">
                    Материал
                    <p class="tooltiptext">Кол-во материала на 1 ед.</p>
                  </th>
                </tr>
                <tr>
                  <th>Наименование</th>
                  <th>Дефицит</th>
                  <th class="tooltip">Дефицит по заказам покупателя</th>
                </tr>
              </tbody>
              <tbody v-for="detal of state.detals" :key="detal">
                <tr>
                  <td :rowspan="detal.materialList.length + 2" class="center">
                    {{ detal.name }}
                  </td>
                  <td :rowspan="detal.materialList.length + 2" class="center">
                    {{
                      -(
                        Number(detal.min_remaining) +
                        Number(detal.shipments_kolvo)
                      )
                    }}
                  </td>
                  <td :rowspan="detal.materialList.length + 2" class="center">
                    {{ -Number(detal.shipments_kolvo) }}
                  </td>
                  <td
                    :rowspan="detal.materialList.length + 2"
                    class="center type-issue tooltip"
                  >
                    Изделий: {{ detal.products.length }}
                    <p class="tooltiptext">
                      <span v-for="(item, inx) of detal.products" :key="item">
                        {{ inx + 1 }}. {{ item.name }}
                      </span>
                    </p>
                  </td>
                </tr>
                <tr v-for="mat of detal.materialList" :key="mat">
                  <td class="center">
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
