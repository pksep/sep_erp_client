<template>
  <Creator
    title="Создание сборочной единицы"
    :is="EditorsEnum.cbed"
    :action="ActionsEnum.create"
  />
</template>

<script setup lang="ts">
import Creator from '@/layouts/Creator';
import { ActionsEnum, EditorsEnum } from '@/layouts/enums/enums';
</script>
