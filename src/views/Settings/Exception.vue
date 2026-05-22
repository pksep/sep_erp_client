<template>
  <BasePage
    class="exception"
    data-testid="Exception"
    data-tour-id="Exception-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Исключения </template>

    <template #default>
      <div class="exception__bodies" data-testid="Exception-Bodies">
        <ExceptionBody
          class="exception__body"
          data-testid="Exception-Bodies-DetalBody"
          data-tour-id="Exception-DetalBody"
          data-tour-prefix="Exception-Detal"
          :type="IzdType.detal"
        />

        <ExceptionBody
          class="exception__body"
          data-testid="Exception-Bodies-CbedBody"
          data-tour-id="Exception-CbedBody"
          data-tour-prefix="Exception-Cbed"
          :type="IzdType.cbed"
        />

        <ExceptionBody
          class="exception__body"
          data-testid="Exception-Bodies-ProductBody"
          data-tour-id="Exception-ProductBody"
          data-tour-prefix="Exception-Product"
          :type="IzdType.product"
        />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import ExceptionBody from '@/components/Exception/ExceptionBody.vue';
import { useTour } from '@/extensions/use-tour';
import { exceptionTour } from '@/views/Settings/exception.tour';
import { IzdType } from '@pksep/zod-shared';

defineOptions({
  name: 'Exception'
});

const { startThisTour } = useTour('exception-tour', exceptionTour);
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
