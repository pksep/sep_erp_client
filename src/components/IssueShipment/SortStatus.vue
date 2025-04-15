<template>
  <div data-testid="SortStatus-root">
    <select
      class="select-small"
      v-model="state.selectEnumShipments"
      data-testid="SortStatus-Select"
    >
      <option
        v-for="item of state.enumShipments"
        :key="item"
        :value="item"
        :data-testid="`SortStatus-Option-${item}`"
      >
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
    [statusShipment.order, statusShipment.overbue].join(','),
    statusShipment.done,
    statusShipment.ban
  ],
  selectEnumShipments: [statusShipment.order, statusShipment.overbue].join(',')
});

watch(
  () => state.selectEnumShipments,
  val => {
    emit('unmount', val.split(','));
  }
);

onMounted(() => {
  if (props.status_on) state.selectEnumShipments = props.status_on.join(',');
});
</script>
