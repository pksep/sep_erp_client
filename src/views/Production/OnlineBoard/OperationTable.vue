<template>
  <div>
    <table id="tablebody">
      <thead class="fixed_table_10">
        <tr>
          <th>№</th>
          <th>Артикул</th>
          <th>Наименование</th>
          <th v-if="props.workingType === 'ass'">Тип</th>
          <th>Заказано</th>
          <th :colspan="getMaxLengthOperation">Операции</th>
          <th>Время выполнения</th>
        </tr>
      </thead>
      <tbody
        v-for="(item, inx) of items"
        :key="inx"
        @click.once="e => selectItem(item, e.target)"
      >
        <tr class="td-row" @dblclick="openModal(item)">
          <td class="center">{{ inx + 1 }}</td>
          <td class="center">{{ item.entity?.articl }}</td>
          <td class="center">{{ item.entity?.name }}</td>
          <td class="center" v-if="props.workingType === 'ass'">
            <strong> {{ item?.type_izd === 'cbed' ? 'СБ' : 'Изд.' }}</strong>
          </td>
          <td class="center">{{ item.actualCount }}</td>
          <td
            v-for="(operation, operInx) of drawOperations(item)"
            :key="`oper_${operInx}`"
            class="center"
            :style="{
              background: !operation && 'rgb(227 227 227',
              border: operation?.selected && '6px solid rgb(0 85 255 / 75%)'
            }"
            :class="
              'center ' +
              (operation.markCreated >= item.actualCount
                ? 'success_operation'
                : 'work_operation')
            "
          >
            <p v-if="!operation"></p>
            <div v-else>
              <p>
                <strong>
                  {{ operation.full_name }}
                </strong>
              </p>
              <span>{{ operation.markCreated }} из {{ item.actualCount }}</span>
            </div>
          </td>
          <td class="center">-</td>
        </tr>
      </tbody>
    </table>

    <CbedModalInfo
      :id="state.selectCbed?.id"
      :key="state.cbedModalKey"
      v-if="state.selectCbed?.id"
    />
    <ProductModalInfo
      :id="state.selectProduct?.id"
      :key="state.productModalKey"
      v-if="state.selectProduct?.id"
    />
    <DetalModal
      :id="state.selectDetal?.id"
      :key="state.detalModalKey"
      v-if="state.selectDetal?.id"
    />
  </div>
</template>

<script setup>
import { computed, reactive } from 'vue';
import { eSelectSpan } from '@/js/methods';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import DetalModal from '@/components/BaseDetal/DetalModal';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import { random } from 'lodash';

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  workingType: {
    type: String,
    default: ''
  }
});

const state = reactive({
  selectCbed: null,
  cbedModalKey: null,
  selectProduct: null,
  productModalKey: null,
  selectDetal: null,
  detalModalKey: null,

  tdSelect: null
});

const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    const size = item.operations.length;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const drawOperations = ({ operations }) => {
  const differenseSize = getMaxLengthOperation.value - operations.length;
  if (differenseSize) {
    const generateEmptyOperation = new Array(differenseSize).fill(0);
    return operations.concat(generateEmptyOperation);
  }

  return operations;
};

const selectItem = (item, e) => {
  state.tdSelect = eSelectSpan(state.tdSelect, e);
};

const openModal = item => {
  if (props.workingType === 'metall') {
    state.selectDetal = item?.entity;
    state.detalModalKey = random(1, 999);
    return;
  }

  if (item?.type_izd === 'cbed') {
    state.selectCbed = item?.entity;
    state.cbedModalKey = random(1, 999);
  }

  if (item?.type_izd === 'prod') {
    state.selectProduct = item?.entity;
    state.productModalKey = random(1, 999);
  }
};
</script>

<style scoped>
table {
  width: 100%;
}
</style>
