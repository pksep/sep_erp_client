<template>
  <Creator
    :is="ActionEntityTypes.product"
    route-name="product-edit"
    title="Создание изделия"
    :action="ActionsEnum.create"
    :store="productStore"
    @save="saveProduct"
    data-tour-id="CreateProduct-Main"
    @unmount-support="startThisTour"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { createProductTour } from './create-product.tour';
import { useRouter } from 'vue-router';
import { useProductStore } from '@/stores/product';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import Creator from '@/layouts/Creator';

const productStore = useProductStore();
const router = useRouter();

const saveProduct = async (
  formData: FormData,
  done: () => void
): Promise<void> => {
  const res = await productStore.createNewProduct(formData);

  if (res) {
    done();
    setTimeout(() => {
      router.push({
        name: 'product-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    }, 1000);
  } else {
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }
};

const { startThisTour } = useTour('create-product-tour', createProductTour);
</script>
