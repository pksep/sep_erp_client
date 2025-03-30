<template>
  <div data-testid="ComplectIzd-Container">
    <h3 data-testid="ComplectIzd-Title">Комплектация Изделий на план</h3>
    <div class="table_block" data-testid="ComplectIzd-TableBlock">
      <TableComplect
        data-testid="ComplectIzd-TableComplect"
        :type="IzdType.product"
        :modelsInclude="[IzdType.product]"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { IzdType } from '@sep-erp-server/zod-shared';
import TableComplect from '@/components/Sclad/Complect/TableComplect';
</script>

<style scoped>
.block {
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}
</style>
