<template>
  <div>
    <h3>Создание производственного задания</h3>

    <CommonTable :items="[]" :typeWorking="'ass'" />
    <CommonTable :items="[]" :typeWorking="'metal'" />
  </div>
</template>

<script setup>
import CommonTable from './CommonTable';
import { onMounted } from 'vue';

onMounted(() => {});
</script>
