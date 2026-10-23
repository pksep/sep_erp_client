<template>
  <YFilterTag
    v-if="editable"
    class="crm-stage-select"
    disallow-null
    :multiply="false"
    :options="options"
    :selected-values="selectedValues"
    :show-clear-button="false"
    @change="change"
    @click.stop
  />
  <YBadges
    v-else
    readonly
    :text="selected?.label || '—'"
    :type="selected?.type"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  Badges as YBadges,
  BadgesTypeEnum,
  FilterTag as YFilterTag
} from '@pksep/yui';
import { CRM_STAGES } from '@pksep/crm-contracts';
import type { CrmStageSelectProps } from '../interface/crm-workspace';

const props = defineProps<CrmStageSelectProps>();
const emit = defineEmits<{ change: [value: string] }>();
const options = CRM_STAGES.map(stage => ({
  value: stage.value,
  label: stage.label,
  type:
    stage.value === 'Closed Won'
      ? BadgesTypeEnum.green
      : stage.value === 'Closed Lost'
        ? BadgesTypeEnum.red
        : BadgesTypeEnum.blue
}));
const selected = computed(() =>
  options.find(option => option.value === props.stage)
);
const selectedValues = computed(() =>
  selected.value ? [selected.value.value] : []
);

/** Штатный одиночный FilterTag передаёт стадию в существующую операцию CRM. */
function change(values: string[]): void {
  if (values.length === 1) emit('change', values[0]);
}
</script>

<style scoped>
.crm-stage-select {
  width: max-content;
  max-width: 100%;
}
</style>
