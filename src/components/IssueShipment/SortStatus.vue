<template>
  <div>
    <select class="select-small" v-model="state.selectEnumShipments">
      <option v-for="item of state.enumShipments" :key="item" :value="item">
        {{ item }}
      </option>
    </select>
  </div>
</template>

<script setup>
import { onMounted, reactive, watch } from 'vue';

const props = defineProps({
  status_on: {}
});
const emit = defineEmits(['unmount']);

const state = reactive({
  enumShipments: ['Все', 'Просрочено,Заказано', 'Отгружено', 'Удалено'],
  selectEnumShipments: 'Просрочено,Заказано'
});

watch(
  () => state.selectEnumShipments,
  val => {
    emit('unmount', val);
  }
);

onMounted(() => {
  if (props.status_on) state.selectEnumShipments = props.status_on;
});
</script>
