<template>
  <TaskComments
    data-testid="CrmActivity"
    :active="true"
    :entity-type="
      kind === 'lead' ? ActionEntityTypes.crm_lead : ActionEntityTypes.crm_deal
    "
    :read-only="!editable"
    :record-label="kind === 'lead' ? 'обращения' : 'сделки'"
    :show-time="false"
    :task-id="recordId"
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
