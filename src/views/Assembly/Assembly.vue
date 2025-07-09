<template>
  <AssemblyTemplate :type="AssemblyTableType.assembly" />
</template>

<script setup lang="ts">
import AssemblyTemplate from './AssemblyTemplate.vue';
import { AssemblyTableType } from './interfaces/interfaces';
</script>
