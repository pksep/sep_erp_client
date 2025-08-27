<template>
  <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />

  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="short-information__modal right-menu-modal modal-yui-kit shipment-short-information"
    :data-testid="props.dataTestid"
  >
    <div :data-testid="`${props.dataTestid}-WrapperComplect1`">
      <div :data-testid="`${props.dataTestid}-WrapperComplect2`">
        <h3 :data-testid="`${props.dataTestid}-Complectation-Title`">
          Комплектация заказа {{ props.shipment.number_order }}
        </h3>

        <YButton
          class="specification__btns-full"
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-Complectation-FullSpecification`"
          @click="openModalComplect"
        >
          Полная спецификация
        </YButton>
        <div
          id="table"
          :data-testid="`${props.dataTestid}-Complectation-TableModal`"
        >
          <TableSpecification
            ref="refTableSpecification"
            :table-specification="state.tableSpecification"
            :type="ActionEntityTypes.cbed"
            :data-testid="`${props.dataTestid}-TableSpecification`"
          />
        </div>
        <YButton
          class="print-btn"
          size="small"
          @click="printComplit"
          :data-testid="`${props.dataTestid}-PrintComplit`"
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
      :type="ActionEntityTypes.product"
      :id="props.shipment.productId"
      @unmount="state.showComplectModal = false"
      :data-testid="`${props.dataTestid}-ModalComplect`"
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
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import print from 'print-js';
import { useProductStore } from '@/stores/product';

const authStore = useAuthStore();
const producStore = useProductStore();
const emits = defineEmits(['close']);
const props = withDefaults(defineProps<IModalComplectProps>(), {
  dataTestid: 'ModalShipmentComplect'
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

onMounted(async () => {
  state.loader = true;

  const product = await producStore.getAllProductById({
    id: props.shipment?.productId
  });
  state.openModal = true;

  const getQuantity = (data: any[]) => {
    const result = data
      .map(item => {
        return {
          ...item,
          quantity: item.quantity * (props.shipment?.kol || 1)
        };
      })
      .filter(item => item.quantity);

    return result;
  };

  state.tableSpecification = useSpecificationItems({
    entity: {
      cbed: getQuantity(product.listCbed),
      detal: getQuantity(product.listDetal),
      pokDet: getQuantity(product.listPokDet),
      material: getQuantity(product.materialList)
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

  emits('close');
};
</script>

<style scoped>
.right-menu-modal.modal-yui-kit.shipment-short-information {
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
    height: 40px;
    margin-left: auto;
    margin-top: 10px;
    padding-block: 5px;
  }
}

:deep(.table-yui-kit thead.table-yui-kit__thead) {
  position: static;
}
</style>
