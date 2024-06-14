<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Принадлежность</h3>
        <div class="block">
          <h3>Изделие</h3>
          <table>
            <tr>
              <th>Артикул</th>
              <th>Наименование</th>
              <th>ЕИ</th>
              <th style="width: 50px">Кол-во на изделие</th>
            </tr>
            <tr v-for="product of props.products" :key="product.id">
              <td>{{ product.articl }}</td>
              <td>{{ product.name }}</td>
              <td>шт</td>
              <td class="center">
                {{ parseIzd(product) }}
              </td>
            </tr>
          </table>
          <div>
            <h3>Сборочная единица</h3>
            <table>
              <tr>
                <th>Артикул</th>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Кол-во на изделие</th>
              </tr>
              <tr v-for="cbed of props.cbeds" :key="cbed.id">
                <td>{{ cbed.articl }}</td>
                <td>{{ cbed.name }}</td>
                <td>шт</td>
                <td class="center">
                  {{ parseIzd(cbed) }}
                </td>
              </tr>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
/**
 * [TemplateDiscovery]:
 * /complectmetall Комплектация Металлообработки
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Принадлежность "Иконка крестика"
 */

import { useModal } from '@/extensions/use-modal';

const emits = defineEmits(['unmount']);

const props = defineProps({
  cbeds: {
    type: Array,
    default: () => []
  },
  products: {
    type: Array,
    default: () => []
  },
  typeInSpetifications: {
    type: String
  },
  childId: {
    type: Number,
    default: null
  }
});

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const parseIzd = cb => {
  let parsList = [];

  if (props.typeInSpetifications === 'cb' && cb.listCbed)
    parsList = JSON.parse(cb.listCbed);
  else if (props.typeInSpetifications === 'det' && cb.listDetal)
    parsList = JSON.parse(cb.listDetal);
  else return 0;

  for (const izd of parsList) {
    if (izd[props.typeInSpetifications]?.id == props.childId) return izd.kol;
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
