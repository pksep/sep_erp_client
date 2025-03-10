<template>
  <div>
    <div>
      <h3 v-if="props.inEditor" class="in-editor">Комплектация</h3>
      <h3 v-else>Комплектация заказа {{ props.shipment.product.articl }}</h3>

      <YButton
        class="specification__btns-full"
        size="small"
        type="outline"
        @click="openModalComplect"
      >
        Полная спецификация
      </YButton>
      <div id="table">
        <TableSpecification
          ref="refTableSpecification"
          :table-specification="state.tableSpecification"
          :type="IzdType.cbed"
        />
      </div>
      <YButton
        class="print-btn small"
        @click="printComplit"
        v-if="!props.inEditor"
      >
        <template #left-icon>
          <YIcon width="16" height="16" name="printer" />
        </template>
        Печать
      </YButton>
    </div>
  </div>
  <ModalComplect
    v-if="state.showComplectModal"
    :type="IzdType.cbed"
    :id="state.shipmentId"
    @unmount="state.showComplectModal = false"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка далее модальное окно ShipmentsModal
 * [DiscoveryConditions]:
 * Кликнул на ячейку "иконка крестик" в колонке Комплектация/особенности заказа
 */

import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalComplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { IzdType } from '@sep-erp-server/zod-shared';
import TableSpecification from '@/components/Specification/TableSpecification.vue';
import { showMessage } from '@/utils';
import { useAssembleStore } from '@/stores/assemble';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import print from 'print-js';

const authStore = useAuthStore();
const emits = defineEmits(['close']);
const props = withDefaults(defineProps<IModalComplectProps>(), {
  inEditor: false
});

const state = reactive({
  openModal: false,
  parametrs_cbed: null,
  cbedModalKey: random(1, 999),
  parametrs_detal: null,
  detalModalKey: random(1, 999),
  tableSpecification: [
    {
      entities: [],
      title: 'Сборочная единица (Тип Сб)'
    },
    {
      entities: [],
      title: 'Детали (Тип Д)'
    },
    {
      entities: [],
      title: 'Стандартные или покупные детали (Тип ПД)'
    },
    {
      entities: [],
      title: 'Расходные материалы (Тип РМ)'
    }
  ],
  showComplectModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  loader: false,
  shipmentId: null
});

const assembleStore = useAssembleStore();

const updateData = async () => {
  state.shipmentId =
    typeof props.shipment === 'number'
      ? props.shipment
      : props.shipment?.productId;
  state.loader = true;
  const assembly = await assembleStore.fetchAsseblyByIzdId({
    id: state.shipmentId,
    type_izd: IzdType.product
  });

  if (!state.shipmentId) return;

  if (!assembly) {
    closeModal();
    state.tableSpecification = useSpecificationItems({
      entity: {
        cbed: [],
        detal: [],
        pokDet: [],
        material: []
      }
    });
    return;
  }

  const result = await assembleStore.fetchAssembleWaybil(assembly.id);

  if (!result) {
    closeModal();
    return showMessage(
      '',
      'Не удалось получить комплектацию задачи на отгрузку',
      'w'
    );
  }

  state.tableSpecification = useSpecificationItems({
    entity: {
      cbed: result.cbeds,
      detal: result.detal,
      pokDet: result.materialPok,
      material: result.material
    }
  });

  state.loader = false;
  state.openModal = true;
};

onMounted(updateData);

const printComplit = () => {
  print({
    printable: 'table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: `Комплектация заказа ${props.shipment.product.articl}`,
    font_size: '10pt'
  });
};

const openModalComplect = (): void => {
  state.showComplectModal = true;
};

const closeModal = () => {
  state.openModal = false;

  setTimeout(() => {
    emits('close');
  }, 100);
};

watch(
  () => props.shipment,
  async () => {
    await updateData();
  }
);
</script>

<style scoped>
h3 {
  font-weight: 700;
  font-size: 20px;
  line-height: 24.2px;
  margin: 0;

  &.in-editor {
    font-weight: 400;
    font-size: 18px;
    line-height: 21.78px;
    color: #181818;
  }
}

.specification__btns-full {
  width: 100%;
  margin-block: 15px;
  justify-content: center;
}

.print-btn {
  margin-left: auto;
  margin-top: 10px;
  padding-block: 5px;
}

:deep(.table-yui-kit thead.table-yui-kit__thead) {
  position: static;
}
</style>
