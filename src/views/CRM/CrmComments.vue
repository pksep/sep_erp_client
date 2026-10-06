<template>
  <CommentsPanel
    :entity-id="recordId"
    :entity-type="ActionEntityTypes.crm_deal"
    :read-only="!editable"
  />
</template>

<script setup lang="ts">
import { ActionEntityTypes } from '@pksep/zod-shared';
import CommentsPanel from '@/components/Comments/CommentsPanel.vue';
import type { CrmCommentsProps } from './interface/crm-host';

defineProps<CrmCommentsProps>();
</script>
