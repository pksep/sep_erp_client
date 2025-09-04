<template>
  <ModalRight
    v-bind="props"
    class="modal-deep-deficit-for-object"
    width="1723px"
    :loader="state.loader"
    @unmount-close="$emit('unmount-close')"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title> Полный дефицит на комплектацию </template>

    <template #default>
      <div class="modal-deep-deficit-for-object__content">
        <div class="modal-deep-deficit-for-object__row">
          <DeficitObjectTable
            class="modal-deep-deficit-for-object__table"
            :item="state.izd"
            :data-testid="`${props.dataTestid}-Content-DeficitObjectTable`"
          />

          <TableAssemblyOrdes
            class="modal-deep-deficit-for-object__info"
            :shipemnt-orders="stateOrders.shipmentOrders"
            :storage-orders="stateOrders.storageOrders"
            :total-shipment-count="stateOrders.allKolvoLeftToDo"
            :total-storage-count="stateOrders.allKolvoSclad"
          />
        </div>

        <div class="modal-deep-deficit-for-object__complectation-content">
          <div class="modal-deep-deficit-for-object__complectation-info">
            <div class="modal-deep-deficit-for-object__label">
              <span class="modal-deep-deficit-for-object__attention">*</span
              >Дефицит сборок=(Свободное кол-во+Собранные наборы)-Потребность
            </div>

            <div class="modal-deep-deficit-for-object__label">
              <span class="modal-deep-deficit-for-object__attention">*</span
              >Дефицит деталей и материалов=(Свободное кол-во+Собранные
              наборы*кол-во на ед.)-Потребность
            </div>
          </div>

          <Accordion
            class="modal-deep-deficit-for-object__accordion"
            title="Комплектация"
            type="minor"
            open
          >
            <DeficitComplectationTable
              is-full
              is-select
              class="modal-deep-deficit-for-object__table"
              :items="stateComplectation.complectations"
            />
          </Accordion>
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="modal-deep-deficit-for-object__buttons">
        <YButton
          class="modal-deep-deficit-for-object__button"
          type="outline"
          @click="handleRefresh"
        >
          Обновить
        </YButton>

        <YButton class="modal-deep-deficit-for-object__button" type="outline">
          <template #left-icon>
            <YIcon
              class="modal-deep-deficit-for-object__icon"
              name="printer"
              width="16"
              height="16"
            />
          </template>

          <template #default> Печать комплектации </template>
        </YButton>

        <YButton class="modal-deep-deficit-for-object__button" type="outline">
          <template #left-icon>
            <YIcon
              class="modal-deep-deficit-for-object__icon"
              name="printer"
              width="16"
              height="16"
            />
          </template>

          <template #default> Печать страницы </template>
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import useAssemblyOrders from '@/components/Assembly/extenstions/use-assembly-orders';
import TableAssemblyOrdes from '@/components/Assembly/TableAssemblyOrders.vue';
import DeficitComplectationTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitComplectationTable.vue';
import DeficitObjectTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue';
import useDeficitComplectation from '@/components/Sclad/Complect/ModalsDeficit/extensions/use-deficit-complectation';
import {
  IDeepDeficitForObjectProps,
  IDeficitObjectItem
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import {
  dateToFormat,
  IzdType,
  ModelAssemble,
  moreMinusNum
} from '@sep-erp-server/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalDeepDeficitForObject'
});

const { setOrders, state: stateOrders, resetOrders } = useAssemblyOrders();
const {
  setDeepComplectations,
  state: stateComplectation,
  resetComplectations
} = useDeficitComplectation();

const props = withDefaults(defineProps<IDeepDeficitForObjectProps>(), {
  dataTestid: 'ModalDeepDeficitForObject'
});

defineEmits<IYModalEmit>();

const state = reactive<{
  assembly: ModelAssemble | null;
  loader: boolean;
  izd: IDeficitObjectItem | null;
}>({
  assembly: null,
  loader: false,
  izd: null
});

const handleRefresh = (): void => {
  reset();
  init();
};

/**
 * Получает, форматирует и устанавливает изделие
 */
const setIzd = (): void => {
  if (!state.assembly) return;

  const assembly = state.assembly;
  const cbed = assembly.cbed;

  // получаем даты
  const dateShipment = assembly?.shipment?.date_shipments
    ? dateToFormat(assembly.shipment.date_shipments)
    : '-';
  const dateUrgency = assembly?.shipment?.date_by_urgency
    ? dateToFormat(assembly.shipment.date_by_urgency)
    : '-';

  // получаем тип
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
    requiredKits: moreMinusNum(
      state.assembly?.kolvo_shipments -
        state.assembly?.kolvo_create -
        state.assembly?.collected
    ),
    type,
    attention: cbed.attention,
    discontinued: cbed.discontinued,
    description: cbed.description
  };
};

const init = async (): Promise<void> => {
  if (!props.assembly) {
    showMessage('', 'Ошибка получение сборки', 'e');
    return;
  }

  state.assembly = props.assembly;
  setIzd();

  state.loader = true;

  const promises = [
    setOrders(state.assembly),
    setDeepComplectations(props.assembly)
  ];

  await Promise.all(promises);

  state.loader = false;
};

const reset = (): void => {
  resetComplectations();
  resetOrders();
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await init();
    } else {
      reset();
    }
  }
);
</script>

<style scoped>
.modal-deep-deficit-for-object {
}
.modal-deep-deficit-for-object__content,
.modal-deep-deficit-for-object__complectation-content,
.modal-deep-deficit-for-object__complectation-info {
  display: flex;
  flex-direction: column;
}

.modal-deep-deficit-for-object__content {
  gap: 20px;
}

.modal-deep-deficit-for-object__row {
  display: flex;
  gap: 15px;
  align-items: flex-start;
}

.modal-deep-deficit-for-object__complectation-content,
.modal-deep-deficit-for-object__complectation-info {
  gap: 10px;
}

.modal-deep-deficit-for-object__info {
  width: 552px;
}

.modal-deep-deficit-for-object__complectation-content {
}

.modal-deep-deficit-for-object__complectation-info {
  font-size: 14px;
}

.modal-deep-deficit-for-object__label {
}

.modal-deep-deficit-for-object__accordion {
}

.modal-deep-deficit-for-object__table {
}

.modal-deep-deficit-for-object__attention {
  color: var(--red6);
}
</style>
