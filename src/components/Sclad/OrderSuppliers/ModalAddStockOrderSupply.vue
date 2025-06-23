<template>
  <TemplateModalOrderSuppliers
    v-bind="props"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-close="unmountClose"
  >
    <template #title>{{ titleLabel }}</template>

    <template #default> тут контент </template>
  </TemplateModalOrderSuppliers>
</template>

<script setup lang="ts">
import { EnumOrderSuppliersItem } from '@/components/Sclad/OrderSuppliers/enum';
import { IModalAddStockOrderSupplyProps } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import TemplateModalOrderSuppliers from '@/components/Sclad/OrderSuppliers/TemplateModalOrderSuppliers.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import { computed } from 'vue';

defineOptions({
  name: 'ModalAddStockOrderSupply'
});

const props = defineProps<IModalAddStockOrderSupplyProps>();
const emit = defineEmits<IYModalEmit>();

const titleLabel = computed(() => {
  switch (props.typeItem) {
    case EnumOrderSuppliersItem.detal:
      return 'Создание заказа на металлообработку';

    case EnumOrderSuppliersItem.product:
      return 'Создание заказа на сборку';

    case EnumOrderSuppliersItem.assemble:
      return 'Создание заказа на сборку';

    default:
      return 'Создание заказа на сборку';
  }
});

const unmountClose = (): void => emit('unmount-close');
const unmountEndAnimation = (): void => emit('unmount-end-animation');
</script>

<style scoped></style>
