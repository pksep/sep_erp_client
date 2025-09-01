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
    <template #title> Краткий дефицит на комплектацию </template>

    <template #default>
      <YButton class="modal-deficit-for-object__button" type="outline">
        Сформировать полный дефицит
      </YButton>

      <div class="modal-deficit-for-object__content">
        <DeficitObjectTable
          :item="state.izd"
          class="modal-deficit-for-object__table"
        />

        <Accordion
          title="Комплектация"
          class="modal-deficit-for-object__accordion"
          type="minor"
          open
        >
          <DeficitComplectationTable :items="state.complectationItems" />
        </Accordion>
      </div>
    </template>

    <template #bottom>
      <div class="modal-deficit-for-object__buttons">
        <YButton class="modal-deficit-for-object__button" type="outline">
          Обновить
        </YButton>

        <YButton
          class="modal-deficit-for-object__button"
          disabled
          type="outline"
        >
          <template #left-icon>
            <YIcon
              class="modal-deficit-for-object__icon"
              width="16"
              height="16"
              name="printer"
            />
          </template>

          <template #default> Печать </template>
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import DeficitComplectationTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitComplectationTable.vue';
import DeficitObjectTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue';
import {
  IDeficitCompectationItem,
  IDeficitComplectationArrItems,
  IDeficitObjectItem,
  IModalDeficitForObjectProps
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import { useAssembleStore } from '@/stores/assemble';
import { useDetalStore } from '@/stores/detal';
import { useScladStore } from '@/stores/sclad';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import {
  dateToFormat,
  IzdType,
  ModelAssemble,
  ModuleInclude,
  moreMinusNum,
  SpetificationEntityKeys
} from '@sep-erp-server/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalDeficitForObject'
});

const assebleStore = useAssembleStore();
const detalStore = useDetalStore();
const scladStore = useScladStore();

const props = defineProps<IModalDeficitForObjectProps>();
const emit = defineEmits<IYModalEmit>();

const state = reactive<{
  loader: boolean;
  assembly: ModelAssemble | null;
  izd: IDeficitObjectItem | null;
  complectationItems: IDeficitComplectationArrItems<IDeficitCompectationItem>[];
}>({
  loader: false,
  assembly: null,
  izd: null,
  complectationItems: []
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

/**
 * Устанавливает список деталей
 */
const setDetals = async (): Promise<void> => {
  // провекра на наличие детали в комплектации

  if (
    !state.assembly ||
    !state.assembly.cbed ||
    !state.assembly.cbed.listDetal ||
    !state.assembly.cbed.listDetal.length
  )
    return;

  const items: IDeficitCompectationItem[] = [];
  const promises = [];

  // оборачиаем в промис функцию для того, чтобы не блокировать поток
  const getDetalItemPromise = async (id: number): Promise<void> => {
    const detal = await detalStore.getOneDetal({
      id: id,
      modelsInclude: ['metaloworking']
    });
    if (!detal) return;

    // const metalloworking = JSON.parse(JSON.stringify(detal.metaloworking));
    // detal.metaloworking = null;

    const demandByParents = await scladStore.fetchNeedsByParent({
      type: IzdType.detal,
      id: id,
      parentId: state.izd.id,
      parentType: state.izd.type
    });

    items.push({
      type: SpetificationEntityKeys.listDetal,
      count: 0,
      countPerUnit: 0,
      deficitByComplectation: 0,
      demand: 0,
      designation: detal.designation,
      ei: 'f',
      freeCount: 0,
      id: detal.id,
      inKits: detal.in_kit,
      name: detal.name,
      orderedOnProduction: 0,
      pleace: 0,
      reandess: 10,
      status: '',
      totalDeficit: 0,
      totalDemand: demandByParents.needs_by_parent_scald_orders,
      attention: detal.attention,
      description: detal.description,
      discontinued: detal.discontinued
    });
  };

  for (const detal of state.assembly.cbed.listDetal) {
    promises.push(getDetalItemPromise(detal.id));
  }

  await Promise.all(promises);

  if (items.length)
    state.complectationItems.push({
      label: 'Детали',
      items: items
    });
};

const init = async (): Promise<void> => {
  if (!props.assembleId) return;
  state.loader = true;

  // Получаем Комплектацию
  const assembly = await assebleStore.fetchAssembleById(props.assembleId);

  // Проверяем существуют ли
  if (!assembly) {
    showMessage('', 'Сборка не найдена', 'i');
    return unmountClose();
  }

  // Устанавливаем сборку в state
  state.assembly = assembly;
  // Устанавливаем изделие из сборки
  setIzd();

  // инициалзируем массив промисов
  const promises = [];

  // инициализурем сборку всех сущностей в комплектации
  promises.push(setDetals());
  await Promise.all(promises);

  console.log(assembly);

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

<style scoped>
.modal-deficit-for-object {
}
.modal-deficit-for-object__button {
}

.modal-deficit-for-object__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-deficit-for-object__table {
}

.modal-deficit-for-object__accordion {
}

.modal-deficit-for-object__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

button.modal-deficit-for-object__button {
  gap: 10px;
}

:deep(button.modal-deficit-for-object__button span) {
  display: flex;
}
</style>
