<template>
  <BasePage @unmount-support="host?.onHelp">
    <template #title>{{ route.meta.title }}</template>
    <RouterView />
  </BasePage>
</template>

<script setup lang="ts">
import { provide } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  CRM_WORKSPACE_HOST,
  type CrmWorkspaceProps
} from '../interface/crm-workspace';
import { configureCrmApi } from '../api/crm-api';

const props = defineProps<CrmWorkspaceProps>();
const route = useRoute();

if (props.host) provide(CRM_WORKSPACE_HOST, props.host);

configureCrmApi(props.host?.onUnauthorized);
</script>
