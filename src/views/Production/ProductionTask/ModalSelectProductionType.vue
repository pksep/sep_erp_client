<template>
  <BaseModal
    class="select-production-type-dialog"
    data-tour-id="ModalSelectProductionType-Main"
    open
    :data-testid="props.dataTestid"
    @close="emits('close')"
    @unmount-support="startThisTour"
  >
    <div class="select-production-type-dialog__content">
      <YCard
        class="select-production-type-dialog__card"
        :data-testid="`BaseDetals-CreatLink-Card-Metall`"
        @click="emits('click', StockOrderType.metall)"
      >
        <span :data-testid="`BaseDetals-CreatLink-Title-Metall`"
          >Металлообработка</span
        >
      </YCard>
      <YCard
        class="select-production-type-dialog__card"
        :data-testid="`BaseDetals-CreatLink-Card-Assembly`"
        @click="emits('click', StockOrderType.ass)"
      >
        <span :data-testid="`BaseDetals-CreatLink-Title-Assembly`">Сборка</span>
      </YCard>
    </div>
  </BaseModal>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalSelectProductionTypeTour } from './modal-select-production-type.tour';
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 * Кликнул на "создать приход"
 */
import BaseModal from '@/UI/Modal/BaseModal.vue';
import { StockOrderType } from '@pksep/zod-shared';

interface IModalSelectProductProps {
  dataTestid: string;
}

const emits = defineEmits(['click', 'close']);
const props = defineProps<IModalSelectProductProps>();

const { startThisTour } = useTour(
  'modal-select-production-type-tour',
  modalSelectProductionTypeTour
);
</script>

<style scoped>
.select-production-type-dialog {
  padding: 60px 40px;

  background-color: var(--table-surface-header);
}

.select-production-type-dialog__content {
  height: 100%;
  display: flex;
  gap: 20px;
  justify-content: center;
  align-items: center;
}

.select-production-type-dialog__card {
  width: 270px;
  height: 140px;
  &:first-child {
    margin-right: 10px;
  }
}
</style>
