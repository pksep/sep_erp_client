<template>
  <ModalRight
    class="short-information__modal right-menu-modal modal-yui-kit shipment-short-information"
    data-tour-id="ModalShipmentComplect-Main"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    :loader="state.loader"
    :open="props.open"
    @unmount-close="closeModal"
    @unmount-refresh="init"
  >
    <div
      v-if="props.open && props.shipment"
      :data-testid="`${props.dataTestid}-WrapperComplect1`"
    >
      <div :data-testid="`${props.dataTestid}-WrapperComplect2`">
        <BaseTitle
          class="shipment-short-information__title"
          :data-testid="`${props.dataTestid}-Complectation-Title`"
          @unmount-support="startThisTour"
        >
          Комплектация заказа {{ props.shipment?.number_order }}
        </BaseTitle>

        <YButton
          v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
          class="specification__btns-full"
          data-tour-id="ModalShipmentComplect-Button-PolnayaSpecifikaciya-1"
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-Complectation-FullSpecification`"
          @click="openModalComplect"
        >
          Полная спецификация
        </YButton>
        <div
          id="table"
          data-tour-id="ModalShipmentComplect-Specification"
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
      <div
        v-if="props.open && props.shipment"
        class="shipment-short-information__buttons"
      >
        <HtmlTablePrintControl
          button-size="medium"
          data-tour-id="ModalShipmentComplect-Button-Pechat-2"
          print-target="#table"
          selection-key="components/IssueShipment/ModalShipmentComplect:print"
          right-modal
          :column-definitions="
            ShipmentSpecificationExcelExportColumnDefinitions
          "
          :data-testid="`${props.dataTestid}-PrintComplit`"
          :disabled="state.loader || state.isFetchError || !props.shipment?.id"
          :print-action="printComplit"
        />

        <TableExcelExportControl
          button-size="medium"
          button-type="outline"
          class="shipment-short-information__excel-button"
          data-tour-id="ModalShipmentComplect-Excel"
          disabled-reason="Сначала загрузите сохранённый заказ"
          selection-key="components/IssueShipment/ModalShipmentComplect:excel"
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
      v-if="props.open && state.showComplectModal"
      :id="props.shipment?.productId"
      :data-testid="`${props.dataTestid}-ModalComplect`"
      :type="ActionEntityTypes.product"
      @unmount="state.showComplectModal = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { useTour } from '@/extensions/use-tour';
import { modalShipmentComplectTour } from './modal-shipment-complect.tour';
/**
 * [TemplateDiscovery]:
 * /assembly Сборка далее модальное окно ShipmentsModal
 * [DiscoveryConditions]:
 * Кликнул на ячейку "иконка крестик" в колонке Комплектация/особенности заказа
 */

import { reactive, ref, watch } from 'vue';
import type { IModalShipmentComplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import TableSpecification from '@/components/Specification/TableSpecification.vue';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  CreateShipmentSpecificationExcelExportSchema,
  ExcelExportReportType,
  ShipmentSpecificationExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import useShipments from '@/api/shipments';
import { usePermissionsStore } from '@/stores/permissions';
import {
  PRODUCTS_VIEW_PERMISSION,
  SHIPMENT_COMPLECTATION_VIEW_POLICY
} from '@/utils/permissions/permission-policies';
import ModalRight from '@/UI/ModalRight.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';

const { fetchShipmentComplectation } = useShipments();
const permissionsStore = usePermissionsStore();
const emits = defineEmits(['close']);
const props = withDefaults(defineProps<IModalShipmentComplectProps>(), {
  dataTestid: 'ModalShipmentComplect'
});

const state = reactive({
  tableSpecification: [],
  showComplectModal: false,
  loader: false,
  isFetchError: false
});
let loadRequestId = 0;

/** Загружает состав конкретного заказа, не запрашивая полную карточку изделия. */
const init = async (): Promise<void> => {
  const shipmentId = props.shipment?.id;

  // Скрытое окно не загружает заказ и не обращается к серверу без его ID.
  if (!props.open || !shipmentId) return;

  if (!permissionsStore.canRequirement(SHIPMENT_COMPLECTATION_VIEW_POLICY)) {
    closeModal();
    return;
  }

  const requestId = ++loadRequestId;

  state.isFetchError = false;
  state.loader = true;
  state.tableSpecification = [];

  try {
    const shipment = await fetchShipmentComplectation(shipmentId);

    // Ответ закрытого окна или ранее выбранного заказа больше не актуален.
    if (requestId !== loadRequestId) return;

    const product = shipment?.product;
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
    // Глобальный перехватчик сообщает об ошибке; окно остаётся для повторной загрузки.
    if (requestId === loadRequestId) state.isFetchError = true;
  } finally {
    if (requestId === loadRequestId) state.loader = false;
  }
};

const printComplit = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  await printTableSafely({
    columnSelection,
    printable: 'table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: `Комплектация заказа ${props.shipment?.product?.articl ?? ''}`,
    font_size: '10pt'
  });
};

const selectedExcelColumns = ref<Set<string>>(new Set());
const createExcelRequest = (columns: string[]) =>
  CreateShipmentSpecificationExcelExportSchema.parse({
    reportType: ExcelExportReportType.shipmentSpecification,
    columns,
    filters: { shipmentId: props.shipment?.id }
  });

/** Полная спецификация по-прежнему требует просмотра базы изделий. */
const openModalComplect = (): void => {
  if (!permissionsStore.canRequirement(PRODUCTS_VIEW_PERMISSION)) return;
  state.showComplectModal = true;
};

/** Сообщает родителю о закрытии, оставляя управление open у него. */
const closeModal = (): void => {
  emits('close');
};

/** Открытие и смена заказа запускают новую загрузку; закрытие сбрасывает данные окна. */
watch(
  [() => props.open, () => props.shipment?.id],
  ([isOpen, shipmentId]): void => {
    if (isOpen && shipmentId) {
      // Новый заказ не наследует вложенное окно и подсветку столбцов предыдущего.
      state.showComplectModal = false;
      selectedExcelColumns.value = new Set();
      void init();
      return;
    }

    // Сбрасываем результат и отменяем применение ответа предыдущего запроса.
    loadRequestId += 1;
    state.loader = false;
    state.isFetchError = false;
    state.tableSpecification = [];
    state.showComplectModal = false;
    selectedExcelColumns.value = new Set();

    if (isOpen) closeModal();
  },
  { immediate: true }
);

const { startThisTour } = useTour(
  'modal-shipment-complect-tour',
  modalShipmentComplectTour
);
</script>

<style scoped>
.right-menu-modal.modal-yui-kit.shipment-short-information {
  min-height: 100vh;
  width: 758px;

  .shipment-short-information__title {
    --base-title-font-size: 20px;

    :deep(.base-title__title) {
      font-weight: 700;
      line-height: 24.2px;
    }
  }

  .specification__btns-full {
    width: 100%;
    margin-block: 15px;
    justify-content: center;
  }

  .shipment-short-information__buttons {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
}

:deep(.table-yui-kit thead.table-yui-kit__thead) {
  position: static;
}
</style>
