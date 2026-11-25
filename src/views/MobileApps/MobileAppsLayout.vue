<template>
  <NotificationPortal />
  <RouterView :key="$route.path" />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import NotificationPortal from '@/UI/NotificationPortal.vue';

const manifest = document.createElement('link');
const appleIcon = document.createElement('link');

onMounted(() => {
  manifest.rel = 'manifest';
  manifest.href = '/mobile-apps.webmanifest';
  appleIcon.rel = 'apple-touch-icon';
  appleIcon.href = '/icon/favicon-180x180.png';
  document.head.append(manifest, appleIcon);
});

onUnmounted(() => {
  manifest.remove();
  appleIcon.remove();
});
</script>

<style src="./mobile-apps.css"></style>
