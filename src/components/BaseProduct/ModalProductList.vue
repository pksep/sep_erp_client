<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalProductList-LeftOverlay"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalProductList-RightContent">
      <div :style="hiddens" data-testid="ModalProductList-Hiddens">
        <h3 data-testid="ModalProductList-BelongingTitle">Принадлежность</h3>
        <div class="block" data-testid="ModalProductList-Block">
          <h3 data-testid="ModalProductList-ProductTitle">Изделие</h3>
          <table data-testid="ModalProductList-ProductTable">
            <thead data-testid="ModalProductList-ProductTableHead">
              <tr data-testid="ModalProductList-ProductTableHeadRow">
                <th data-testid="ModalProductList-ProductTableHeadArticle">
                  Артикул
                </th>
                <th data-testid="ModalProductList-ProductTableHeadName">
                  Наименование
                </th>
                <th data-testid="ModalProductList-ProductTableHeadUnit">ЕИ</th>
                <th
                  style="width: 50px"
                  data-testid="ModalProductList-ProductTableHeadQuantity"
                >
                  Кол-во на изделие
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalProductList-ProductTableBody">
              <tr
                v-for="product of props.products"
                :key="product.id"
                :data-testid="`ModalProductList-ProductTableRow${product.id}`"
              >
                <td
                  :data-testid="`ModalProductList-ProductTableArticle${product.id}`"
                >
                  {{ product.articl }}
                </td>
                <td
                  :data-testid="`ModalProductList-ProductTableName${product.id}`"
                >
                  {{ product.name }}
                </td>
                <td
                  :data-testid="`ModalProductList-ProductTableUnit${product.id}`"
                >
                  шт
                </td>
                <td
                  class="center"
                  :data-testid="`ModalProductList-ProductTableQuantity${product.id}`"
                >
                  {{ parseIzd(product) }}
                </td>
              </tr>
            </tbody>
          </table>
          <div data-testid="ModalProductList-AssemblyUnitBlock">
            <h3 data-testid="ModalProductList-AssemblyUnitTitle">
              Сборочная единица
            </h3>
            <table data-testid="ModalProductList-AssemblyUnitTable">
              <thead data-testid="ModalProductList-AssemblyUnitTableHead">
                <tr data-testid="ModalProductList-AssemblyUnitTableHeadRow">
                  <th
                    data-testid="ModalProductList-AssemblyUnitTableHeadDesignation"
                  >
                    Обозначение
                  </th>
                  <th data-testid="ModalProductList-AssemblyUnitTableHeadName">
                    Наименование
                  </th>
                  <th data-testid="ModalProductList-AssemblyUnitTableHeadUnit">
                    ЕИ
                  </th>
                  <th
                    data-testid="ModalProductList-AssemblyUnitTableHeadQuantity"
                  >
                    Кол-во на изделие
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalProductList-AssemblyUnitTableBody">
                <tr
                  v-for="cbed of props.cbeds"
                  :key="cbed.id"
                  :data-testid="`ModalProductList-AssemblyUnitTableRow${cbed.id}`"
                >
                  <td
                    :data-testid="`ModalProductList-AssemblyUnitTableDesignation${cbed.id}`"
                  >
                    {{ cbed.designation }}
                  </td>
                  <td
                    :data-testid="`ModalProductList-AssemblyUnitTableName${cbed.id}`"
                  >
                    {{ cbed.name }}
                  </td>
                  <td
                    :data-testid="`ModalProductList-AssemblyUnitTableUnit${cbed.id}`"
                  >
                    шт
                  </td>
                  <td
                    class="center"
                    :data-testid="`ModalProductList-AssemblyUnitTableQuantity${cbed.id}`"
                  >
                    {{ parseIzd(cbed) }}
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
 * /complectmetall Комплектация Металлообработки
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Принадлежность "Иконка крестика"
 */

import { useModal } from '@/extensions/use-modal';
import { IModalProductListProps } from '@/components/BaseProduct/interfaces/interfaces';

const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalProductListProps>(), {
  cbeds: () => [],
  products: () => [],
  childId: null
});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const parseIzd = cb => {
  let parsList = [];

  if (props.typeInSpetifications === 'cb' && cb.listCbed)
    parsList = cb.listCbed;
  else if (props.typeInSpetifications === 'det' && cb.listDetal)
    parsList = cb.listDetal;
  else return 0;

  for (const izd of parsList) {
    if (izd?.id == props.childId) return izd.kol;
  }
};
</script>

<style scoped>
textarea {
  height: 130px;
}
table {
  width: 100%;
}
</style>
