<template>
  <div>
    <h3>Комплектация Изделий на план</h3>
    <div class="table_block">
      <TableComplect type="product" :modelsInclude="[IzdType.product]" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { IzdType } from '@/components/BaseDetal/interfaces/interfaces';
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
