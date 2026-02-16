<template>
  <ModalRight
    class="modal-operation-by-pt"
    :open
    @unmount-close="$emit('unmount-close')"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title>ПЗ по операциям</template>

    <template #default>
      <div class="modal-operation-by-pt__main">
        <div class="modal-operation-by-pt__info">
          <div class="modal-operation-by-pt__label-wrapper">
            <div class="modal-operation-by-pt__label">Для {{}}:</div>

            <div class="modal-operation-by-pt__value"></div>

            <CopyIcon class="modal-operation-by-pt__copy" content="" />
          </div>

          <div class="modal-operation-by-pt__label-wrapper">
            <div class="modal-operation-by-pt__label">Обозначение:</div>

            <div class="modal-operation-by-pt__value"></div>

            <CopyIcon class="modal-operation-by-pt__copy" content="" />
          </div>

          <div class="modal-operation-by-pt__label-wrapper">
            <div class="modal-operation-by-pt__label">Заказано:</div>

            <div class="modal-operation-by-pt__value"></div>

            <CopyIcon class="modal-operation-by-pt__copy" content="" />
          </div>

          <div class="modal-operation-by-pt__label-wrapper">
            <div class="modal-operation-by-pt__label">Заказано по ПЗ:</div>

            <div class="modal-operation-by-pt__value"></div>

            <CopyIcon class="modal-operation-by-pt__copy" content="" />
          </div>
        </div>

        <OperationByPTTable class="modal-operation-by-pt__table" :items="[]" />
      </div>
    </template>

    <template #bottom>
      <div class="modal-operation-by-pt__bottom">
        <YButton
          class="modal-operation-by-pt__button"
          @click="$emit('unmount-close')"
        >
          Закрыть
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { IModalOperationByPt } from '@/components/ProductionTask/interface';
import OperationByPTTable from '@/components/ProductionTask/OperationByPTTable.vue';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';

defineProps<IModalOperationByPt>();

defineEmits<IYModalEmit>();
</script>

<style scoped>
.modal-operation-by-pt {
  max-width: 953px;
  width: 100%;
}
.modal-operation-by-pt__main {
}

.modal-operation-by-pt__info {
}

.modal-operation-by-pt__label-wrapper {
}

.modal-operation-by-pt__label {
}

.modal-operation-by-pt__value {
}

.modal-operation-by-pt__copy {
}

.modal-operation-by-pt__table {
}

.modal-operation-by-pt__bottom {
}

.modal-operation-by-pt__button {
}
</style>
