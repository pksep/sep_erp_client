<template>
  <Creator
    title="Создание изделия"
    :is="ActionObjectTypes.product"
    :action="ActionsEnum.create"
    :store="productStore"
    @save="saveProduct"
  />
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router';
import { useProductStore } from '@/stores/product';
import {
  ActionObjectTypes
} from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import Creator from '@/layouts/Creator.vue';

const productStore = useProductStore();
const router = useRouter();

const saveProduct = async (formData: FormData): Promise<void> => {
  const res = await productStore.createNewProduct(formData);

  setTimeout(() => {
    router.push({
      path: `/product/edit/false/${res.id}`
    });
  }, 1000);
};
</script>