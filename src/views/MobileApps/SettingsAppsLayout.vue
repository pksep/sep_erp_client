<template>
  <BasePage
    class="mobile-apps-content mobile-apps-content--settings"
    data-testid="SettingsAppsPage"
  >
    <template #title>{{ getAppsPageTitle(route) }}</template>
    <RouterView :key="route.fullPath" />
  </BasePage>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import { getAppsPageTitle } from './revision-types';

const route = useRoute();
</script>

<style src="./mobile-apps.css"></style>
