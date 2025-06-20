<template>
  <BaseModal
    v-bind="props"
    class="modal-create-order-supliers"
    @unmount-close="unmountClose"
  >
    <DefaultTransition>
      <div v-if="state.isShowCard" class="modal-create-order-supliers__content">
        <YCard
          class="modal-create-order-supliers__card"
          @click="handleClickCard(EnumOrderSuppliersItem.provider)"
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              name="supplier-database"
              width="40"
              height="40"
            />
          </template>

          <template #default>Поставщик</template>
        </YCard>

        <YCard
          class="modal-create-order-supliers__card"
          @click="handleClickCard(EnumOrderSuppliersItem.assemble)"
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              name="base-of-assembly-units"
              width="40"
              height="40"
            />
          </template>

          <template #default>Сборка</template>
        </YCard>

        <YCard
          class="modal-create-order-supliers__card"
          @click="handleClickCard(EnumOrderSuppliersItem.product)"
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              name="the-base-of-the-tool"
              width="40"
              height="40"
            />
          </template>

          <template #default>Изделие</template>
        </YCard>

        <YCard
          class="modal-create-order-supliers__card"
          @click="handleClickCard(EnumOrderSuppliersItem.detal)"
        >
          <template #left>
            <YIcon
              class="modal-create-order-supliers__icon"
              name="base-detail"
              width="40"
              height="40"
            />
          </template>

          <template #default>Детали</template>
        </YCard>
      </div>
    </DefaultTransition>
  </BaseModal>
</template>

<script setup lang="ts">
import { EnumOrderSuppliersItem } from '@/components/Sclad/OrderSuppliers/enum';
import { IModalCreateOrderSuppliersEmit } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import { IYModal } from '@/UI/interfaces/interfaces';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import DefaultTransition from '@/UI/Transitions/DefaultTransition.vue';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalCreateOrderSuppliers'
});

const props = defineProps<IYModal>();
const emit = defineEmits<IModalCreateOrderSuppliersEmit>();

const state = reactive<{
  typeModal: EnumOrderSuppliersItem;
  isShowCard: boolean;
  isShowDetalModal: boolean;
  isShowProviderModal: boolean;
  isShowProductModal: boolean;
}>({
  typeModal: EnumOrderSuppliersItem.product,
  isShowCard: true,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowProviderModal: false
});

const unmountClose = (): void => emit('unmount-close');

const handleClickCard = (type: EnumOrderSuppliersItem): void => {
  state.typeModal = type;

  state.isShowCard = false;

  setTimeout(() => {
    state.isShowCard = true;
  }, 2000);
};

const init = (): void => {
  if (props.open) {
    state.isShowCard = true;
    state.isShowDetalModal = false;
    state.isShowProductModal = false;
    state.isShowProviderModal = false;
  }
};

watch(
  () => props.open,
  () => {
    init();
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-create-order-supliers__content {
  width: Min(100%, 540px);

  padding: 60px 40px;

  display: flex;
  flex-wrap: wrap;
  gap: 20px;

  border-radius: 15px;

  background-color: var(--blue9);
}

.modal-create-order-supliers__card {
  max-width: 50%;
  height: 140px;

  flex: 1 1 45%;
}
</style>
