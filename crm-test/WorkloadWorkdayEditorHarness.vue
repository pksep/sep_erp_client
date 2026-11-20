<template>
  <WorkloadWorkdayEditor ref="editor" @saved="emit('saved')" />
  <WorkloadWorkdayButton
    v-bind="props"
    :active-trigger="editor?.activeTrigger"
    @open="editor?.open($event)"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import WorkloadWorkdayEditor from '@/components/ProductionTask/Workload/WorkloadWorkdayEditor.vue';
import WorkloadWorkdayButton from '@/components/ProductionTask/Workload/WorkloadWorkdayButton.vue';
import type {
  IWorkloadWorkdayButtonProps,
  IWorkloadWorkdayEditorEmit,
  IWorkloadWorkdayEditorExpose
} from '@/components/ProductionTask/Workload/interface';

const props = defineProps<IWorkloadWorkdayButtonProps>();
const emit = defineEmits<IWorkloadWorkdayEditorEmit>();
const editor = ref<IWorkloadWorkdayEditorExpose | null>(null);
</script>
