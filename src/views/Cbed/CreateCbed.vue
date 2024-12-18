<template>
  <Creator
    title="Создание сборочной единицы"
    v-model="state.obj"
    :is="EditorsEnum.cbed"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import Creator from '@/layouts/Creator';
import { EditorsEnum } from '@/layouts/enums/enums';

const state = reactive({
  obj: {}
});
</script>
