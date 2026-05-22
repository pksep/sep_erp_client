<template>
  <BasePage class="exception" data-testid="Exception">
    <template #title> Исключения </template>

    <template #default>
      <div class="exception__bodies" data-testid="Exception-Bodies">
        <ExceptionBody
          class="exception__body"
          data-testid="Exception-Bodies-DetalBody"
          :type="IzdType.detal"
        />

        <ExceptionBody
          class="exception__body"
          data-testid="Exception-Bodies-CbedBody"
          :type="IzdType.cbed"
        />

        <ExceptionBody
          class="exception__body"
          data-testid="Exception-Bodies-ProductBody"
          :type="IzdType.product"
        />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import ExceptionBody from '@/components/Exception/ExceptionBody.vue';
import { IzdType } from '@pksep/zod-shared';

defineOptions({
  name: 'Exception'
});
</script>

<style scoped>
.exception {
}
.exception__bodies {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.exception__body {
  flex: 1 1 0;
}
</style>
