<template>
  <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />

  <ModalRight
    class="short-information__modal right-menu-modal modal-yui-kit shipment-short-information"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    :open="state.openModal"
    @unmount-close="closeModal"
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
            :data-testid="`${props.dataTestid}-TableSpecification`"
            :selected-columns="selectedExcelColumns"
            :table-specification="state.tableSpecification"
            :type="ActionEntityTypes.cbed"
          />
        </div>
      </div>
    </div>
    <template #bottom>
      <div class="shipment-short-information__buttons">
        <TableExcelExportControl
          button-size="medium"
          class="shipment-short-information__excel-button"
          disabled-reason="Сначала загрузите сохранённый заказ"
          right-modal
          :column-definitions="
            ShipmentSpecificationExcelExportColumnDefinitions
          "
          :create-request="createExcelRequest"
          :data-testid="`${props.dataTestid}-ExcelExport`"
          :disabled="state.loader || state.isFetchError || !props.shipment?.id"
          @selection-change="selectedExcelColumns = $event"
        />
      </div>
    </template>
    <ModalComplect
      v-if="state.showComplectModal"
      :id="props.shipment.productId"
      :data-testid="`${props.dataTestid}-ModalComplect`"
      :type="ActionEntityTypes.product"
      @unmount="state.showComplectModal = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /assembly Сборка далее модальное окно ShipmentsModal
 * [DiscoveryConditions]:
 * Кликнул на ячейку "иконка крестик" в колонке Комплектация/особенности заказа
 */

import { random } from 'lodash';
import { computed, onMounted, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalComplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import TableSpecification from '@/components/Specification/TableSpecification.vue';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  CreateShipmentSpecificationExcelExportSchema,
  ExcelExportReportType,
  ShipmentSpecificationExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import { useProductStore } from '@/stores/product';
import ModalRight from '@/UI/ModalRight.vue';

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
  loader: false,
  isFetchError: false
});

onMounted(async () => {
  state.loader = true;
  state.openModal = true;
  try {
    const product = await producStore.getAllProductById({
      id: props.shipment?.productId,
      modelsInclude: []
    });
    if (!product) {
      state.isFetchError = true;
      return;
    }
    state.tableSpecification = useSpecificationItems({
      entity: {
        cbed: product.listCbed,
        detal: product.listDetal,
        pokDet: product.listPokDet,
        material: product.materialList
      },
      kol: props.shipment?.kol || 1
    }).map(group => ({
      ...group,
      entities: group.entities.filter(item => item.quantity)
    }));
  } catch {
    state.isFetchError = true;
  } finally {
    state.loader = false;
  }
});

const selectedExcelColumns = ref<Set<string>>(new Set());
const createExcelRequest = (columns: string[]) =>
  CreateShipmentSpecificationExcelExportSchema.parse({
    reportType: ExcelExportReportType.shipmentSpecification,
    columns,
    filters: { shipmentId: props.shipment.id }
  });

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

  .shipment-short-information__buttons {
    display: flex;
    justify-content: flex-end;
  }
}

:deep(.table-yui-kit thead.table-yui-kit__thead) {
  position: static;
}
</style>
