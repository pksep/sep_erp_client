<template>
  <div>
    <select class="select-small" v-model="state.selectEnumShipments">
      <option v-for="item of state.enumShipments" :key="item" :value="item">
        {{ item }}
      </option>
    </select>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { ISortStatusProps } from '@/components/IssueShipment/interfaces/interfaces';
import { statusShipment } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ISortStatusProps>(), {});
const emit = defineEmits(['unmount']);

const state = reactive({
  enumShipments: [
    statusShipment.all,
    statusShipment.lateDone,
    statusShipment.done,
    statusShipment.ban
  ],
  selectEnumShipments: statusShipment.lateDone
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
