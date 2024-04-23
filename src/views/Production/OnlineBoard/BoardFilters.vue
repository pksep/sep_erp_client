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
          :key="new Date().getTime()"
        />

        <h4>Сортировка по родителям:</h4>
        <SelectObject :selectIsMany="true" @unmount="unmountSelectObjects" />
      </div>
      <div>
        <h4>Сортировка по операции или сотруднику</h4>
        <MiniNavigation
          @unmount="unmountNavSort"
          :arrData="['По сотруднику', 'По операции']"
          :default_item="false"
          :key="new Date().getTime() * 5"
        />
      </div>
    </div>
    <div>
      <h4>Сортировка по МО/Сборке</h4>
      <MiniNavigation
        @unmount="unmountByProductionType"
        :arrData="['Металлообработка', 'Сборка']"
        :default_item="false"
        :key="new Date().getTime() * 1"
      />
    </div>
  </div>
</template>

<script setup>
import MiniNavigation from '@/UI/MiniNavigation';
import SelectObject from '@/UI/SelectObject';

const emit = defineEmits(['unmount']);

const filterObject = {
  productionWorkType: 'metall' // 'ass'
};

const unmountNavOrder = result => {
  console.log('unmountNavOrder: ', result);
};
const unmountNavSort = result => {
  console.log('unmountNavSort: ', result);
};

const unmountByProductionType = result => {
  filterObject.productionWorkType = ['metall', 'ass'][--result];
  emit('unmount', filterObject);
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
