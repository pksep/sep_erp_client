<template>
  <EquipmentMachine :kind="kind" />
</template>

<script setup lang="ts">
import EquipmentMachine from '@/components/Equipment/EquipmentMachine.vue';
import type { StationMachineProps } from '../interface';

defineProps<StationMachineProps>();
</script>
