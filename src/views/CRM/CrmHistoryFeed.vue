<template>
  <TaskHistory
    data-testid="CrmHistory-Feed"
    :events="events"
    :format-event="formatEvent"
    :task-id="recordId"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import TaskHistory from '@/views/TaskBoard/TaskHistory.vue';
import type { CrmHistoryFeedProps } from './interface/crm-host';
import type {
  ITaskHistoryEvent,
  ITaskHistoryLine
} from '@/views/TaskBoard/interface/task-history';

const props = defineProps<CrmHistoryFeedProps>();

const events = computed((): ITaskHistoryEvent[] =>
  props.entries.map(entry => ({
    id: entry.id,
    createdAt: entry.createdAt,
    actor: {
      id: 0,
      image: null,
      initial: entry.actorLabel,
      login: entry.actorLabel
    },
    actorUserId: null,
    actionType: 'updated',
    entityId: String(props.recordId),
    entityType: props.kind === 'lead' ? 'crm_lead' : 'crm_deal',
    projectId: 0,
    metadata: {},
    changes: []
  }))
);

/** Лента Проектов показывает события CRM без запроса справочников задач. */
function formatEvent(event: ITaskHistoryEvent): ITaskHistoryLine[] {
  return (props.entries.find(entry => entry.id === event.id)?.lines || []).map(
    (text, index) => ({
      id: `${event.id}-${index}`,
      parts: [{ kind: 'text', text }]
    })
  );
}
</script>
