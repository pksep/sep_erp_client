<template>
  <TemplateItemModal
    class="modal-add-provider-order-supply"
    v-bind="props"
    data-tour-id="ModalAddProviderOrderSupply-Main"
    width="1255px"
    is-edit
    :action-permission="props.actionPermission"
    :data-testid="`${props.dataTestid}`"
    :description="stateForm.description"
    :documents="stateForm.documents"
    :is-action-disabled="!isCanSave"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-description="unmountDescription"
    @unmount-documents="unmountDocuments"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-save="handleCreateSupply"
    @unmount-support="startThisTour"
    @unmount-unmounted="unmountUnmounted"
  >
    <template #title>Создание заказа поставщика</template>

    <div
      class="modal-add-provider-order-supply__header"
      :data-testid="`${props.dataTestid}-Header`"
    >
      <div
        class="modal-add-provider-order-supply__header-row"
        :data-testid="`${props.dataTestid}-Header-Row`"
      >
        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
          :data-testid="`${props.dataTestid}-Header-Row-LabelCheck`"
        >
          <div
            class="modal-add-provider-order-supply__label-title"
            :data-testid="`${props.dataTestid}-Header-Row-LabelCheck-Title`"
          >
            № счёта:
          </div>

          <YInput
            v-model="stateForm.numberAccount"
            class="modal-add-provider-order-supply__input initial"
            data-tour-id="ModalAddProviderOrderSupply-Field-Pole1-1"
            :data-testid="`${props.dataTestid}-Header-Row-LabelCheck-Input`"
          />
        </div>

        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
          :data-testid="`${props.dataTestid}-Header-Row-LabelSum`"
        >
          <div
            class="modal-add-provider-order-supply__label-title"
            :data-testid="`${props.dataTestid}-Header-Row-LabelSum-Title`"
          >
            Сумма счёта с НДС, руб:
          </div>

          <output
            aria-label="Сумма счёта с НДС, руб"
            class="modal-add-provider-order-supply__total"
            data-tour-id="ModalAddProviderOrderSupply-Sum"
            :data-testid="`${props.dataTestid}-Header-Row-LabelSum-Input`"
            >{{ formattedTotalAmount }}</output
          >
        </div>

        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_vertical"
          :data-testid="`${props.dataTestid}-Header-Row-LabelNds`"
        >
          <div
            class="modal-add-provider-order-supply__label-title"
            :data-testid="`${props.dataTestid}-Header-Row-LabelNds-Title`"
          >
            НДС %:
          </div>

          <YInputNumber
            class="modal-add-provider-order-supply__input-number"
            data-tour-id="ModalAddProviderOrderSupply-Nds"
            :data-testid="`${props.dataTestid}-Header-Row-LabelNds-Input`"
            :min="0"
            :model-value="stateForm.nds"
            @update:model-value="stateForm.nds = Number($event)"
          />
        </div>
      </div>

      <div
        class="modal-add-provider-order-supply__header-row"
        :data-testid="`${props.dataTestid}-Header-Row2`"
      >
        <div
          class="modal-add-provider-order-supply__label modal-add-provider-order-supply__label_horizontal"
          :data-testid="`${props.dataTestid}-Header-Row2-LabelDate`"
        >
          <div
            class="modal-add-provider-order-supply__label-title"
            :data-testid="`${props.dataTestid}-Header-Row2-LabelDate-Title`"
          >
            Планируемая дата прихода:
          </div>

          <YCalendar
            class="modal-add-provider-order-supply__calendar"
            data-tour-id="ModalAddProviderOrderSupply-PlannedDate"
            :data-testid="`${props.dataTestid}-Header-Row2-LabelDate-Calendar`"
            :set-date="date"
            @change="handleCalendar"
          />
        </div>

        <FilterSelect
          v-permission-disabled="COMPANIES_VIEW_PERMISSION"
          class="modal-add-provider-order-supply__provider-filter"
          data-tour-id="ModalAddProviderOrderSupply-Filter-Postavschik-1"
          default-value="Не выбрано"
          title="Поставщик:"
          :data-testid="`${props.dataTestid}-Header-Row2-LabelProvider`"
          :is-open-modal="state.isShowProvidersModal"
          :selected-label="stateForm.company?.name"
          @clear="unmountClearProvider"
          @click="handleClickProviders"
        />
      </div>
    </div>

    <div
      v-if="canAttachRequests"
      class="modal-add-provider-order-supply__requests-bar"
    >
      <div class="modal-add-provider-order-supply__request-actions">
        <YButton
          size="small"
          type="outline"
          :disabled="state.loader || isAttachingRequests"
          @click="openRequestPicker"
        >
          Прикрепить заявку
        </YButton>
        <YButton
          v-if="pendingRequestIds.length"
          size="small"
          type="outline"
          :disabled="state.loader || isAttachingRequests"
          @click="attachRequests(pendingRequestIds)"
        >
          Повторить загрузку выбранных заявок
        </YButton>
      </div>
      <div v-if="attachedRequests.length">
        <h3 class="modal-add-provider-order-supply__requests-title">
          Прикреплённые заявки
        </h3>
        <ul
          class="modal-add-provider-order-supply__requests"
          data-testid="SupplierOrder-AttachedRequests"
        >
          <li v-for="request in attachedRequests" :key="request.id">
            №{{ request.id }} · {{ request.name }}
          </li>
        </ul>
      </div>
    </div>

    <div
      class="modal-add-provider-order-supply__block"
      :data-testid="`${props.dataTestid}-BaseEntity`"
    >
      <div
        class="modal-add-provider-order-supply__block-title"
        :data-testid="`${props.dataTestid}-BaseEntity-BlockTitle`"
      >
        База сущностей
      </div>

      <ContrastBlock
        class="modal-add-provider-order-supply__base-entity"
        :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock`"
      >
        <div
          class="modal-add-provider-order-supply__block"
          :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block`"
        >
          <RecourcesRepresintation
            class="modal-add-provider-order-supply__recources"
            show-material-stock
            :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block-Recources`"
            :hiden-ids="selectedItem"
            :switches-type="attachedIds.length ? materialTypes : switchesType"
            @unmount-select="unmountSelectItem"
          />

          <YButton
            class="modal-add-provider-order-supply__button"
            data-tour-id="ModalAddProviderOrderSupply-Button-Vybrat-1"
            size="small"
            :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block-ButtonChoose`"
            :disabled="!isCanChoose"
            @click="handleChoose"
          >
            Выбрать
          </YButton>
        </div>

        <div
          v-if="stateDilveryTable.items.length"
          class="modal-add-provider-order-supply__block"
          :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block2`"
        >
          <div
            class="modal-add-provider-order-supply__block-title"
            :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block2-BlockTitle`"
          >
            Выбранные позиции
          </div>

          <DeliveryChoosedTable
            :data-testid="`${props.dataTestid}-BaseEntity-ContrastBlock-Block2-DeliveryChoosedTable`"
            :default-planned-date="date"
            :get-item-sum="getItemSum"
            :items="stateDilveryTable.items"
            @unmount-change-item="unmountReplacementDeliveryItem"
            @unmount-delete-item="unmountDeleteDeliver"
          />
        </div>
      </ContrastBlock>
    </div>

    <ModalListBuyer
      v-if="state.isShowProvidersModal"
      :data-testid="`${props.dataTestid}-ModalListBuyer`"
      :default-buyer="stateForm.company"
      :type-company="EnumCompanyType.provider"
      @change="unmountChangeProvider"
      @unmount="unmountCloseModal"
    />

    <ModalRight
      data-testid="SupplierOrder-PurchaseRequestPicker"
      position="right"
      width="min(560px, 100vw)"
      :no-close="isAttachingRequests"
      :open="showRequestPicker"
      @unmount-close="showRequestPicker = false"
    >
      <template #title>Прикрепить заявку</template>
      <MaterialPurchaseRequestPicker
        v-if="showRequestPicker"
        :attached-ids="attachedIds"
        :attachment-error="attachmentError"
        :busy="isAttachingRequests"
        @attach="attachRequests"
        @cancel="showRequestPicker = false"
      />
    </ModalRight>
  </TemplateItemModal>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { getMaterialPurchaseAttachment } from '@/api/material-purchase-requests';
import type { IMaterialPurchaseRequestSummary } from '@/api/interface/material-purchase-request.interface';
import MaterialPurchaseRequestPicker from '@/components/Sclad/MaterialPurchaseRequests/MaterialPurchaseRequestPicker.vue';
import { modalAddProviderOrderSupplyTour } from './modal-add-provider-order-supply.tour';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';
import DeliveryChoosedTable from '@/components/Delivery/DeliveryChoosedTable.vue';
import { TRecourceEntity } from '@/components/Recources/interface/interface';
import RecourcesRepresintation from '@/components/Recources/RecourcesRepresintation.vue';
import useDeliverySupplyForm from '@/components/Sclad/OrderSuppliers/extensions/use-delivery-supply-form';
import {
  IModalAddProviderOrderSupplyProps,
  IModelAddProviderOrderSupplyEmit
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import FilterSelect from '@/UI/FilterSelect.vue';
import ModalRight from '@/UI/ModalRight.vue';
import TemplateItemModal from '@/UI/Modal/TemplateItemModal.vue';
import { useEdizmStore } from '@/stores/edizm';
import { usePermissionsStore } from '@/stores/permissions';
import {
  COMPANIES_VIEW_PERMISSION,
  WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import { showMessage } from '@/utils';
import {
  calculateByMeasurementRate,
  EnumCompanyType,
  EnumEntityDeliveryItem
} from '@pksep/zod-shared';
import { computed, reactive, ref, watch } from 'vue';

defineOptions({
  name: 'ModalAddProviderOrderSupply'
});

const props = withDefaults(defineProps<IModalAddProviderOrderSupplyProps>(), {
  dataTestid: 'ModalAddProviderOrderSupply',
  isMaterialDeficitOrder: false
});
const emit = defineEmits<IModelAddProviderOrderSupplyEmit>();
const permissionsStore = usePermissionsStore();
const edizmStore = useEdizmStore();
const attachedRequests = ref<IMaterialPurchaseRequestSummary[]>([]);
const attachedIds = computed(() => attachedRequests.value.map(item => item.id));
const pendingRequestIds = computed(() =>
  (props.purchaseRequestIds ?? []).filter(id => !attachedIds.value.includes(id))
);
const showRequestPicker = ref(false);
const isAttachingRequests = ref(false);
const attachmentError = ref('');
const materialTypes = [EnumEntityDeliveryItem.material];
const canAttachRequests = computed(
  () =>
    !props.isMaterialDeficitOrder &&
    permissionsStore.canRequirement(
      WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.create
    )
);
let openingRevision = 0;

const {
  state: stateForm,
  stateDilveryTable,
  date,
  handleCalendar,
  unmountDescription,
  unmountDocuments,
  unmountClearProvider,
  unmountChangeProvider,
  addDeliveryItem,
  getDeliveryItem,
  deleteDeliveryItem: unmountDeleteDeliver,
  resetForm,
  replacementDeliveryItem: unmountReplacementDeliveryItem,
  createDelivery,
  getItemSum,
  isLoadingPrices,
  totalAmount
} = useDeliverySupplyForm({
  isMaterialDeficitOrder: props.isMaterialDeficitOrder,
  getMaterialPurchaseRequestIds: () =>
    attachedIds.value.length ? attachedIds.value : undefined
});

const isCanChoose = computed(
  () =>
    Boolean(state.selectedItem) && !state.loader && !isAttachingRequests.value
);

const isCanSave = computed(
  () =>
    stateForm.company &&
    stateDilveryTable.items.length &&
    !state.loader &&
    !isAttachingRequests.value &&
    !pendingRequestIds.value.length &&
    !isLoadingPrices.value
);

const formattedTotalAmount = computed(() => totalAmount.value.toFixed(2));

const selectedItem = computed<number[]>(previous => {
  const ids = stateDilveryTable.items.map(item => item.entityId);

  // Изменение количества не меняет состав исключённых позиций каталога.
  return previous?.length === ids.length &&
    ids.every((id, index) => id === previous[index])
    ? previous
    : ids;
});

const state = reactive<{
  isShowProvidersModal: boolean;
  selectedItem: TRecourceEntity | null;
  loader: boolean;
}>({
  isShowProvidersModal: false,
  selectedItem: null,
  loader: false
});

const unmountClose = (): void => {
  emit('unmount-close');
};
const unmountUnmounted = (): void => {
  emit('unmount-unmounted');
};
const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

const unmountCloseModal = (): void => {
  state.isShowProvidersModal = false;
};

/**
 * Обрабатывает выбор элемента
 * @param item
 */
const unmountSelectItem = (item: TRecourceEntity): void => {
  state.selectedItem = item;
};

watch(
  () => props.selectedItems,
  () => {
    initParentSelectedItems();
  },
  { deep: true }
);

const handleChoose = (): void => {
  if (!isCanChoose.value) return;

  if (state.selectedItem) addDeliveryItem(state.selectedItem);
  state.selectedItem = null;
};

/** Открывает список поставщиков только при доступе к базе компаний. */
const handleClickProviders = (): void => {
  // Защитная проверка не позволяет смонтировать модалку и отправить запрос.
  if (!permissionsStore.canRequirement(COMPANIES_VIEW_PERMISSION)) return;

  // Разрешённый пользователь продолжает штатный сценарий выбора поставщика.
  state.isShowProvidersModal = true;
};

const handleCreateSupply = async (): Promise<void> => {
  if (!isCanSave.value) return;

  state.loader = true;
  try {
    const res = await createDelivery();

    if (!res) {
      return;
    }

    emit('unmount-create', res);
    emit('unmount-close');
  } finally {
    state.loader = false;
  }
};

/**
 * Инициализирует выбранные позиции в родительском компоненте
 *
 * Стирает уже выбранные позиции и добавляет новый из родителя
 */
const initParentSelectedItems = (): void => {
  if (props?.selectedItems?.length) {
    stateDilveryTable.items = [];
    props.selectedItems.forEach(item => addDeliveryItem(item));
  }
};

/** Открывает выбор заявок для новой попытки прикрепления. */
function openRequestPicker(): void {
  attachmentError.value = '';
  showRequestPicker.value = true;
}

/** Показывает ошибку в том окне, из которого началось прикрепление. */
function reportAttachmentError(message: string): void {
  if (showRequestPicker.value) {
    attachmentError.value = message;
    return;
  }

  showMessage('', message, 'w');
}

/** Добавляет заявки одной операцией и суммирует материалы в единицах строки заказа. */
async function attachRequests(ids: number[]): Promise<void> {
  const requestIds = ids.filter(id => !attachedIds.value.includes(id));
  if (
    !requestIds.length ||
    state.loader ||
    isAttachingRequests.value ||
    !props.open ||
    !canAttachRequests.value
  )
    return;

  if (attachedIds.value.length + requestIds.length > 200) {
    reportAttachmentError('К заказу можно прикрепить до 200 заявок');
    return;
  }

  if (
    stateDilveryTable.items.some(
      item => item.type !== EnumEntityDeliveryItem.material
    )
  ) {
    reportAttachmentError(
      'Перед прикреплением заявки уберите из заказа позиции, которые не относятся к материалам'
    );
    return;
  }

  const revision = openingRevision;
  attachmentError.value = '';
  isAttachingRequests.value = true;

  try {
    const attachment = await getMaterialPurchaseAttachment(requestIds);
    if (!edizmStore.allTypeEdizm.length) await edizmStore.getAllTypeEdizm();
    if (revision !== openingRevision || !props.open) return;

    const existing = new Map(
      stateDilveryTable.items.map(item => [item.entityId, item])
    );
    const lines = attachment.materials.map(material => {
      const proposed = getDeliveryItem({
        ...material,
        myQuantity: material.quantity
      });
      const current = existing.get(material.id);
      if (!current) return proposed;

      const units = current.unitsMeasurement ?? [];
      const quantity =
        current.unitId === proposed.unitId
          ? material.quantity
          : (material.quantity *
              calculateByMeasurementRate(units, current.unitId)) /
            calculateByMeasurementRate(units, proposed.unitId);
      const total = Number(current.quantity) + quantity;
      if (!Number.isInteger(total) || total < 1 || total > 2147483647) {
        throw new Error(
          `Не удалось сложить количество материала «${material.name}» в выбранной единице измерения`
        );
      }

      return { ...current, quantity: total };
    });

    for (const line of lines) existing.set(line.entityId, line);
    stateDilveryTable.items = [...existing.values()];
    if (
      state.selectedItem &&
      (!('units_measurement' in state.selectedItem) ||
        existing.has(state.selectedItem.id))
    ) {
      state.selectedItem = null;
    }
    attachedRequests.value.push(...attachment.requests);
    showRequestPicker.value = false;
  } catch (error) {
    if (revision === openingRevision && props.open) {
      reportAttachmentError(
        error instanceof Error ? error.message : 'Не удалось прикрепить заявки'
      );
    }
  } finally {
    if (revision === openingRevision) isAttachingRequests.value = false;
  }
}

watch(
  () => props.open,
  (open): void => {
    openingRevision += 1;
    state.isShowProvidersModal = false;
    state.selectedItem = null;
    state.loader = false;
    isAttachingRequests.value = false;
    showRequestPicker.value = false;
    attachedRequests.value = [];
    resetForm();

    if (open && !props.selectedItems?.length) stateDilveryTable.items = [];

    if (props.selectedItems?.length) {
      stateDilveryTable.items = stateDilveryTable.items.filter(item =>
        props.selectedItems.find(i => i.id === item.entityId)
      );
    }

    if (open && props.purchaseRequestIds?.length) {
      void attachRequests(props.purchaseRequestIds);
    }
  },
  { immediate: true }
);

const { startThisTour } = useTour(
  'modal-add-provider-order-supply-tour',
  modalAddProviderOrderSupplyTour
);
</script>

<style scoped>
.modal-add-provider-order-supply__request-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.modal-add-provider-order-supply__requests-bar {
  min-height: 64px;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 15px;
}

.modal-add-provider-order-supply__requests-title {
  margin: 0;
  color: var(--text-primary);
  font-size: 16px;
}

.modal-add-provider-order-supply__requests {
  display: grid;
  gap: 4px;
  max-height: 40px;
  margin: 4px 0 0;
  padding: 0;
  line-height: 18px;
  overflow: auto;
  list-style: none;
  overflow-wrap: anywhere;
}

.modal-add-provider-order-supply__block,
.modal-add-provider-order-supply__base-entity,
.modal-add-provider-order-supply__header {
  display: flex;
  flex-direction: column;
}

.modal-add-provider-order-supply__header {
  padding: 20px;
  background-color: var(--table-surface-search);
  border-radius: 5px;
}

.modal-add-provider-order-supply__header-row {
  display: flex;
  flex-wrap: wrap;
  gap: 15px 20px;
}
.modal-add-provider-order-supply__header-row:first-child
  .modal-add-provider-order-supply__label:first-child {
  flex: 0 1 400px;
}

.modal-add-provider-order-supply__header-row:last-child {
  gap: 15px 15px;
}

.modal-add-provider-order-supply__label {
  display: flex;
  gap: 10px;
}
.modal-add-provider-order-supply__label_vertical {
  flex-direction: column;
}

.modal-add-provider-order-supply__label_horizontal {
  align-items: center;
}

.modal-add-provider-order-supply__input {
  width: 100%;
}

.modal-add-provider-order-supply__input-number {
  width: 144px;
}

.modal-add-provider-order-supply__total {
  display: flex;
  min-width: 144px;
  min-height: 40px;
  align-items: center;
  padding-inline: 12px;
  border: 1px solid var(--border-table);
  border-radius: 6px;
  background: var(--surface-input-secondary);
  font-variant-numeric: tabular-nums;
}

:deep(.modal-add-provider-order-supply__calendar button) {
  padding-left: 10px;
}
:deep(.modal-add-provider-order-supply__calendar button button) {
  min-height: auto;
  padding: 0;
}

.modal-add-provider-order-supply__block {
  gap: 10px;
}

.modal-add-provider-order-supply__block-title {
  color: var(--text-primary);
  font-size: 18px;
}
.modal-add-provider-order-supply__base-entity {
  --max-width-subtype: 300px;
  --max-width-type: 300px;
  --height-table: 480px;
}

.modal-add-provider-order-supply__base-entity,
.modal-add-provider-order-supply__header {
  gap: 15px;
}

.modal-add-provider-order-supply__base-entity:has(
    .table:last-child .scroll-wrapper__track_vertical
  ) {
  padding: 15px 6px 15px 15px;
}

.modal-add-provider-order-supply
  .modal-add-provider-order-supply__base-entity:has(
    .table:last-child .scroll-wrapper__track_vertical
  )
  .modal-add-provider-order-supply__button {
  margin-right: 9px;
}

.modal-add-provider-order-supply__base-entity
  .modal-add-provider-order-supply__button {
  align-self: flex-end;
  transition:
    margin-right 0s linear,
    background-color 0.3s ease-in-out;
}

:deep(.switch-yui-kit-list) {
  gap: 6px;
}
</style>
