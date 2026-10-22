<template>
  <TaskComments
    :task-id="recordId"
    :entity-type="
      kind === 'lead' ? ActionEntityTypes.crm_lead : ActionEntityTypes.crm_deal
    "
    :read-only="!editable"
    :active="true"
    :show-time="false"
    :record-label="kind === 'lead' ? 'обращения' : 'сделки'"
    data-testid="CrmActivity"
  >
    <template #history><slot name="history" /></template>
  </TaskComments>
</template>

<script setup lang="ts">
import { ActionEntityTypes } from '@pksep/zod-shared';
import TaskComments from '@/views/TaskBoard/TaskComments.vue';
import type { CrmCommentsProps } from './interface/crm-host';

withDefaults(defineProps<CrmCommentsProps>(), { kind: 'deal' });
</script>
