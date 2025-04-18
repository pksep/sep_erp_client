<template>
  <Loader v-if="state.loader" />

  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="short-information__modal right-menu-modal modal-yui-kit"
  >
    <div>
      <div>
        <h3>Комплектация заказа {{ props.shipment.number_order }}</h3>

        <p v-if="isEmptySpecification">Компектациа отсутсвует</p>
        <template v-else>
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
              :type="ActionEntityTypes.cbed"
            />
          </div>
          <YButton class="print-btn small" @click="printComplit">
            <template #left-icon>
              <YIcon width="16" height="16" name="printer" />
            </template>
            Печать
          </YButton>
        </template>
      </div>
    </div>
    <ModalComplect
      v-if="state.showComplectModal"
      :type="ActionEntityTypes.product"
      :id="props.shipment.productId"
      @unmount="state.showComplectModal = false"
    />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка далее модальное окно ShipmentsModal
 * [DiscoveryConditions]:
 * Кликнул на ячейку "иконка крестик" в колонке Комплектация/особенности заказа
 */

import { random } from 'lodash';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalComplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import TableSpecification from '@/components/Specification/TableSpecification.vue';
import { useAssembleStore } from '@/stores/assemble';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import print from 'print-js';

const authStore = useAuthStore();
const emits = defineEmits(['close']);
const props = withDefaults(defineProps<IModalComplectProps>(), {});

const isEmptySpecification = computed(() => {
  if (!state.tableSpecification?.length) {
    return true;
  }
  return state.tableSpecification.every(item => {
    return item.entities.length === 0;
  });
});
const state = reactive({
  openModal: false,
  parametrs_cbed: null,
  cbedModalKey: random(1, 999),
  parametrs_detal: null,
  detalModalKey: random(1, 999),
  tableSpecification: [],
  showComplectModal: false,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  ),
  loader: false
});

const assembleStore = useAssembleStore();

onMounted(async () => {
  state.loader = true;
  const assembly = await assembleStore.fetchAsseblyByIzdId({
    id: props.shipment?.productId,
    type_izd: ActionEntityTypes.product
  });

  if (!assembly) {
    state.loader = false;
    state.openModal = true;
    return;
  }

  const result = await assembleStore.fetchAssembleWaybil(assembly.id);
  state.openModal = true;
  if (!result) {
    state.loader = false;
    return;
  }

  const getQuantity = (data: any[]) => {
    const result = data
      .map(item => {
        return {
          ...item,
          quantity: item.kolForIzd * props.shipment.kol
        };
      })
      .filter(item => item.quantity);

    return result;
  };

  state.tableSpecification = useSpecificationItems({
    entity: {
      cbed: getQuantity(result.cbeds),
      detal: getQuantity(result.detal),
      pokDet: getQuantity(result.materialPok),
      material: getQuantity(result.material)
    }
  });

  state.loader = false;
});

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
</script>

<style scoped>
.right-menu-modal.modal-yui-kit {
  min-height: 100vh;
  width: 758px;
  padding: 30px;

  h3 {
    font-weight: 700;
    font-size: 20px;
    line-height: 24.2px;
    margin: 0;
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
}

:deep(.table-yui-kit thead.table-yui-kit__thead) {
  position: static;
}
</style>
