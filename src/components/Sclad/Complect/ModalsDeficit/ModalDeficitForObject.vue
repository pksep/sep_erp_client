<template>
  <ModalRight
    v-bind="props"
    class="modal-deficit-for-object"
    width="1536px"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-unmounted="unmountUnmounted"
  >
    <template #title> Краткий дефицит на комплектацию [[тип]] </template>

    <template #default>
      <div class="modal-deficit-for-object__button">
        Сформировать полный дефицит
      </div>

      <div class="modal-deficit-for-object__content">
        <DeficitObjectTable
          :item="state.izd"
          class="modal-deficit-for-object__table"
        />

        <Accordion
          title="Комплектация"
          class="modal-deficit-for-object__accordion"
        >
          1
        </Accordion>
      </div>
    </template>

    <template #bottom>
      <div class="modal-deficit-for-object__buttons">
        <YButton class="modal-deficit-for-object__button"> Обновить </YButton>

        <YButton class="modal-deficit-for-object__button">
          <template #left-icon>
            <YIcon width="16" height="16" name="printer" />
          </template>

          <template #default> Печать </template>
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import DeficitObjectTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue';
import {
  IDeficitObjectItem,
  IModalDeficitForObjectProps
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import { useAssembleStore } from '@/stores/assemble';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import {
  dateToFormat,
  IzdType,
  ModelAssemble,
  ModelCbed,
  moreMinusNum
} from '@sep-erp-server/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalDeficitForObject'
});

const assebleStore = useAssembleStore();

const props = defineProps<IModalDeficitForObjectProps>();
const emit = defineEmits<IYModalEmit>();

const state = reactive<{
  loader: boolean;
  assembly: ModelAssemble | null;
  izd: IDeficitObjectItem | null;
}>({
  loader: false,
  assembly: null,
  izd: null
});

const unmountClose = () => emit('unmount-close');
const unmountEndAnimation = () => emit('unmount-end-animation');
const unmountUnmounted = () => emit('unmount-unmounted');

/**
 * Получает, форматирует и устанавливает изделие
 */
const setIzd = (): void => {
  if (!state.assembly) return;

  const assembly = state.assembly;
  const cbed = assembly.cbed;

  const dateShipment = assembly?.shipment?.date_shipments
    ? dateToFormat(assembly.shipment.date_shipments)
    : '-';
  const dateUrgency = assembly?.shipment?.date_by_urgency
    ? dateToFormat(assembly.shipment.date_by_urgency)
    : '-';

  const type: IzdType = assembly.product ? IzdType.product : IzdType.cbed;

  state.izd = {
    assemblyId: assembly.id,
    completedKits: assembly.collected,
    dateShipment,
    dateUrgency,
    designation: cbed.designation,
    id: cbed.id,
    name: cbed.name,
    image: cbed.ava_path,
    ordered: moreMinusNum(assembly.kolvo_shipments - assembly.kolvo_create),
    requiredKits: 0,
    type,
    attention: cbed.attention,
    discontinued: cbed.discontinued
  };
};

const init = async (): Promise<void> => {
  if (!props.assembleId) return;
  state.loader = true;

  const assembly = await assebleStore.fetchAssembleById(props.assembleId);

  if (!assembly) {
    showMessage('', 'Сборка не найдена', 'i');
    return unmountClose();
  }

  state.assembly = assembly;
  setIzd();

  console.log(state.assembly);

  state.loader = false;
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await init();
    } else {
      state.loader = false;
    }
  }
);
</script>

<style scoped></style>
