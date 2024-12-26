<template>
  <Creator
    title="Создание сборочной единицы"
    :is="ActionObjectTypes.cbed"
    :action="ActionsEnum.create"
  />
</template>

<script setup lang="ts">
import Creator from '@/layouts/Creator';
import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';
</script>
