<template>
  <AssemblyTemplate :type="AssemblyTableType.assemblySclad" />
</template>

<script setup lang="ts">
import AssemblyTemplate from '@/views/Assembly/AssemblyTemplate.vue';
import { AssemblyTableType } from '@/views/Assembly/interfaces/interfaces';
</script>
