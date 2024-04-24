<template>
  <div>
    <div class="filter">
      <div>
        <h4>Формируем список сборок/Деталей</h4>
        <MiniNavigation
          @unmount="unmountNavOrder"
          :arrData="[
            'По плану',
            'По заказу покупателя',
            'По производственному заданию'
          ]"
          :default_item="false"
          :key="randomUUID"
        />

        <h4>Сортировка по родителям:</h4>
        <SelectObject :selectIsMany="true" @unmount="unmountSelectObjects" />
      </div>
      <div>
        <h4>Сортировка по операции или сотруднику</h4>
        <MiniNavigation
          @unmount="unmounEmployeOrOperation"
          :arrData="['По сотруднику', 'По операции']"
          :default_item="false"
          :key="randomUUID"
        />
      </div>
    </div>
    <div>
      <h4>Сортировка по МО/Сборке</h4>
      <MiniNavigation
        @unmount="unmountByProductionType"
        :arrData="['Металлообработка', 'Сборка']"
        :default_item="false"
        :key="randomUUID"
      />
    </div>

    <OperationModal
      :key="state.operationModalKey"
      v-if="state.operationModalKey"
      :is_type="state.filterObject.productionWorkType"
    />
  </div>
</template>

<script setup>
import { reactive, watch } from 'vue';
import SelectObject from '@/UI/SelectObject';
import MiniNavigation from '@/UI/MiniNavigation';
import OperationModal from '@/components/Sclad/WorkingsOperations';

const emit = defineEmits(['unmount']);
const state = reactive({
  operationModalKey: null,

  filterObject: {
    productionWorkType: 'metall', // 'ass',
    operationId: null,
    employeId: null
  }
});

watch(
  () => state.filterObject,
  newVal => {
    console.log(newVal);
    emit('unmount', newVal);
  },
  { deep: true }
);

const randomUUID = () => crypto.randomUUID();

const unmountNavOrder = result => {
  console.log('unmountNavOrder: ', result);
};
const unmounEmployeOrOperation = result => {
  if (result === 2) state.operationModalKey = randomUUID();
  console.log('unmounEmployeOrOperation: ', result);
};

const unmountByProductionType = result => {
  state.filterObject.productionWorkType = ['metall', 'ass'][--result];
};

const unmountSelectObjects = result => {
  console.log('unmountSelectObjects: ', result);
};
</script>

<style scoped>
.filter {
  display: flex;
  width: 100%;
  justify-content: space-between;
}
</style>
