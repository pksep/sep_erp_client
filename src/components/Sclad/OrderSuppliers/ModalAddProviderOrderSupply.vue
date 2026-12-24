<template>
  <TemplateItemModal
    class="modal-add-provider-order-supply"
    v-bind="props"
    data-tour-id="ModalAddProviderOrderSupply-Main"
    position="right"
    width="min(1255px, 100vw)"
    is-edit
    is-print
    :action-permission="props.actionPermission"
    :data-testid="`${props.dataTestid}`"
    :description="stateForm.description"
    :display-close-btn="!state.loader"
    :documents="stateForm.documents"
    :is-action-disabled="!isCanSave"
    :loader="state.loader && !distributionEnabled"
    :no-close="state.loader"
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
            :disabled="state.loader"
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
            {{
              distributionEnabled
                ? 'Сумма счёта, руб:'
                : 'Сумма счёта с НДС, руб:'
            }}
          </div>

          <output
            aria-label="Сумма счёта с НДС, руб"
            class="modal-add-provider-order-supply__total"
            data-tour-id="ModalAddProviderOrderSupply-Sum"
            :class="{
              'modal-add-provider-order-supply__total_material':
                distributionEnabled
            }"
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
          v-if="!distributionEnabled"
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

    <SupplierOrderAttachedRequests
      v-if="canAttachRequests"
      :busy="state.loader || savedOrders.size > 0 || uncertainSave"
      :has-pending="!!pendingRequestIds.length"
      :loading="isAttachingRequests"
      :requests="attachedRequests"
      @detach="detachRequest"
      @pick="openRequestPicker"
      @retry="attachRequests(pendingRequestIds)"
    />

    <p
      v-if="saveError"
      class="modal-add-provider-order-supply__save-error"
      role="alert"
    >
      {{ saveError }}
    </p>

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
            :disable-entity-type-switch="materialDraftLocked || state.loader"
            :hide-entity-type-switch="catalogTypes?.length === 1"
            :hiden-ids="selectedItem"
            :switches-type="catalogTypes"
            @unmount-change-entity-type="changeCatalogType"
            @unmount-select="unmountSelectItem"
          />

          <div class="modal-add-provider-order-supply__catalog-actions">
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
        </div>

        <SupplierOrderDistribution
          v-if="props.open && distributionEnabled"
          :busy="state.loader || isAttachingRequests || uncertainSave"
          :date="date"
          :error="comparisonError"
          :groups="groups"
          :items="unassignedItems"
          :loading="loadingSuppliers"
          :offers="offersByMaterial"
          :saved-orders="savedOrders"
          @assign="assignMaterial"
          @change-item="handleChangeDistributionItem"
          @choose-supplier="openSupplierForMaterial"
          @delete-item="
            unmountDeleteDeliver([$event, EnumEntityDeliveryItem.material])
          "
          @reload="reloadSupplierComparison += 1"
          @set-account="(id, value) => groupAccounts.set(id, value)"
          @set-nds="(id, value) => groupTaxes.set(id, value)"
          @unassign="assignments.delete($event)"
        />

        <div
          v-else-if="stateDilveryTable.items.length"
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
      :lock-company-type="distributionEnabled"
      :type-company="EnumCompanyType.provider"
      @change="handleProviderSelected"
      @unmount="unmountCloseModal"
    />

    <MaterialPurchaseRequestPicker
      :attached-ids="attachedIds"
      :attachment-error="attachmentError"
      :busy="isAttachingRequests"
      :open="showRequestPicker"
      @archived="emit('unmount-archive-purchase-request', $event)"
      @attach="attachRequests"
      @cancel="showRequestPicker = false"
    />
  </TemplateItemModal>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import {
  getMaterialPurchaseAttachment,
  getMaterialPurchaseRequest
} from '@/api/material-purchase-requests';
import type { IDeliveryItem } from '@/components/Delivery/interface';
import MaterialPurchaseRequestPicker from '@/components/Sclad/MaterialPurchaseRequests/MaterialPurchaseRequestPicker.vue';
import { modalAddProviderOrderSupplyTour } from './modal-add-provider-order-supply.tour';
import SupplierOrderAttachedRequests from './SupplierOrderAttachedRequests.vue';
import SupplierOrderDistribution from './SupplierOrderDistribution.vue';
import type {
  IAttachedSupplierOrderRequest,
  ISupplierOrderGroup
} from './interfaces/supplier-order-distribution';
import { useSupplierOrderDistribution } from './extensions/use-supplier-order-distribution';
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
import TemplateItemModal from '@/UI/Modal/TemplateItemModal.vue';
import { useEdizmStore } from '@/stores/edizm';
import { usePermissionsStore } from '@/stores/permissions';
import {
  COMPANIES_VIEW_PERMISSION,
  WAREHOUSE_MATERIAL_DEFICIT_PERMISSIONS,
  WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import { showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import {
  calculateByMeasurementRate,
  EnumCompanyType,
  EnumEntityDeliveryItem,
  type ModelCompany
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
const attachedRequests = ref<IAttachedSupplierOrderRequest[]>([]);
const attachedIds = computed(() => attachedRequests.value.map(item => item.id));
const importedRequestIds = new Set<number>();
const dismissedInitialIds = reactive(new Set<number>());
const pendingRequestIds = computed(() =>
  (props.purchaseRequestIds ?? []).filter(
    id => !attachedIds.value.includes(id) && !dismissedInitialIds.has(id)
  )
);
const showRequestPicker = ref(false);
const isAttachingRequests = ref(false);
const attachmentError = ref('');
const saveError = ref('');
const savedOrders = reactive(new Map<number, string>());
const savedMaterialIds = reactive(new Set<number>());
const uncertainSave = ref(false);
const materialTypes = [EnumEntityDeliveryItem.material];
const nonMaterialTypes = [
  EnumEntityDeliveryItem.instrument,
  EnumEntityDeliveryItem.equipment,
  EnumEntityDeliveryItem.inventary
];
const catalogType = ref(
  props.switchesType?.[0] ?? EnumEntityDeliveryItem.material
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
  getSupplierItemSum,
  getTotalAmount,
  buildDeliveryOrder,
  submitDelivery,
  isLoadingPrices,
  totalAmount
} = useDeliverySupplyForm({
  isMaterialDeficitOrder: props.isMaterialDeficitOrder,
  getMaterialPurchaseRequestIds: () =>
    attachedIds.value.length ? attachedIds.value : undefined
});

const distributionEnabled = computed(
  () => catalogType.value === EnumEntityDeliveryItem.material
);
const canCompareSuppliers = computed(() =>
  permissionsStore.canRequirement(
    props.isMaterialDeficitOrder
      ? WAREHOUSE_MATERIAL_DEFICIT_PERMISSIONS.update
      : WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.create
  )
);
const {
  error: comparisonError,
  loading: loadingSuppliers,
  reload: reloadSupplierComparison,
  offersByMaterial,
  assignments,
  accounts: groupAccounts,
  taxes: groupTaxes,
  groups,
  unassignedItems,
  assign: assignMaterial,
  reset: resetDistribution
} = useSupplierOrderDistribution(
  () => props.open && distributionEnabled.value && canCompareSuppliers.value,
  () => stateDilveryTable.items,
  () => stateForm.numberAccount,
  () => stateForm.nds,
  getSupplierItemSum
);
const hasOnlyMaterialItems = computed(() =>
  stateDilveryTable.items.every(
    item => item.type === EnumEntityDeliveryItem.material
  )
);
const materialDraftLocked = computed(
  () =>
    distributionEnabled.value &&
    (stateDilveryTable.items.length > 0 ||
      attachedIds.value.length > 0 ||
      pendingRequestIds.value.length > 0 ||
      isAttachingRequests.value ||
      savedOrders.size > 0 ||
      uncertainSave.value)
);
const catalogTypes = computed(() => {
  if (props.isMaterialDeficitOrder) return materialTypes;
  if (hasOnlyMaterialItems.value) return props.switchesType;

  // Инструмент, оборудование и инвентарь можно добавить в один обычный заказ.
  return (props.switchesType ?? nonMaterialTypes).filter(
    type => type !== EnumEntityDeliveryItem.material
  );
});
const canAttachRequests = computed(
  () =>
    !props.isMaterialDeficitOrder &&
    distributionEnabled.value &&
    hasOnlyMaterialItems.value &&
    canCompareSuppliers.value
);

const isCanChoose = computed(
  () =>
    state.selectedItem !== null &&
    'units_measurement' in state.selectedItem === distributionEnabled.value &&
    !state.loader &&
    !isAttachingRequests.value &&
    !savedOrders.size &&
    !uncertainSave.value
);

const isCanSave = computed(
  () =>
    stateDilveryTable.items.length &&
    !state.loader &&
    !isAttachingRequests.value &&
    !pendingRequestIds.value.length &&
    !isLoadingPrices.value &&
    !uncertainSave.value &&
    (distributionEnabled.value
      ? canCompareSuppliers.value &&
        hasOnlyMaterialItems.value &&
        !unassignedItems.value.length &&
        !loadingSuppliers.value &&
        !comparisonError.value
      : Boolean(stateForm.company))
);

const formattedTotalAmount = computed(() =>
  (distributionEnabled.value
    ? groups.value.reduce(
        (sum, group) =>
          sum + getTotalAmount(group.items, group.nds, group.getItemSum),
        0
      )
    : totalAmount.value
  ).toFixed(2)
);

const selectedItem = computed<number[]>(previous => {
  const ids = [
    ...stateDilveryTable.items.map(item => item.entityId),
    ...savedMaterialIds
  ];

  // Изменение количества не меняет состав исключённых позиций каталога.
  return previous?.length === ids.length &&
    ids.every((id, index) => id === previous[index])
    ? previous
    : ids;
});

const state = reactive<{
  isShowProvidersModal: boolean;
  supplierMaterialId: number | null;
  selectedItem: TRecourceEntity | null;
  loader: boolean;
}>({
  isShowProvidersModal: false,
  supplierMaterialId: null,
  selectedItem: null,
  loader: false
});

const unmountClose = (): void => {
  if (state.loader) return;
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
  state.supplierMaterialId = null;
};

/**
 * Обрабатывает выбор элемента
 * @param item
 */
const unmountSelectItem = (item: TRecourceEntity | null): void => {
  state.selectedItem = item;
};

/** Сбрасывает выбор строки при переходе в другую категорию каталога. */
function changeCatalogType(type: EnumEntityDeliveryItem): void {
  if (type === catalogType.value || state.loader) return;

  const material = type === EnumEntityDeliveryItem.material;
  if (material ? !hasOnlyMaterialItems.value : materialDraftLocked.value)
    return;
  if (material !== distributionEnabled.value) {
    resetDistribution();
    unmountClearProvider();
  }

  catalogType.value = type;
  state.selectedItem = null;
}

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
  if (
    state.loader ||
    savedOrders.size ||
    uncertainSave.value ||
    !permissionsStore.canRequirement(COMPANIES_VIEW_PERMISSION)
  )
    return;

  // Разрешённый пользователь продолжает штатный сценарий выбора поставщика.
  state.isShowProvidersModal = true;
};

/** Открывает выбор поставщика для материала без предложений. */
function openSupplierForMaterial(materialId: number): void {
  if (
    !distributionEnabled.value ||
    !unassignedItems.value.some(item => item.entityId === materialId)
  )
    return;

  handleClickProviders();
  if (state.isShowProvidersModal) state.supplierMaterialId = materialId;
}

/** Назначает компанию выбранной позиции или обычному заказу целиком. */
function handleProviderSelected(company: ModelCompany | null): void {
  if (
    !company ||
    (distributionEnabled.value &&
      !company.type?.includes(EnumCompanyType.provider))
  )
    return;

  if (distributionEnabled.value) {
    const materialId = state.supplierMaterialId;
    if (
      materialId !== null &&
      unassignedItems.value.some(item => item.entityId === materialId)
    )
      assignMaterial(materialId, company);
    return;
  }
  unmountChangeProvider(company);
}

/** Приводит значение числового поля к формату позиции заказа. */
function handleChangeDistributionItem(item: IDeliveryItem): void {
  unmountReplacementDeliveryItem({ ...item, quantity: Number(item.quantity) });
}

/** Убирает связь с заявкой, сохраняя уже заполненные строки черновика. */
function detachRequest(id: number): void {
  if (state.loader || savedOrders.size || uncertainSave.value) return;
  dismissedInitialIds.add(id);
  attachedRequests.value = attachedRequests.value.filter(
    request => request.id !== id
  );
}

const handleCreateSupply = async (): Promise<void> => {
  if (!isCanSave.value) return;

  state.loader = true;
  saveError.value = '';
  try {
    if (distributionEnabled.value) {
      if (!(await saveSupplierOrders())) return;
      emit('unmount-close');
      return;
    }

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

/** Проверяет все группы до создания первого заказа. */
function validateGroup(group: ISupplierOrderGroup): string {
  if (!group.numberAccount.trim()) return 'укажите номер счёта.';
  if (
    group.items.some(
      item => !Number.isFinite(item.quantity) || item.quantity <= 0
    )
  )
    return 'укажите количество больше нуля для каждой позиции.';

  const money = [group.nds, ...group.items.map(group.getItemSum)];
  if (
    money.some(
      value =>
        !Number.isFinite(value) ||
        value < 0 ||
        Math.round(value * 100) / 100 !== value
    )
  )
    return 'проверьте суммы позиций и ставку НДС.';
  if (
    getTotalAmount(group.items, group.nds, group.getItemSum) >
    999_999_999_999.99
  )
    return 'сумма заказа с НДС превышает допустимую.';

  return '';
}

/** Создаёт отдельный заказ на каждую группу, исключая сохранённые при повторе. */
async function saveSupplierOrders(): Promise<boolean> {
  const pending = groups.value.filter(group => group.items.length > 0);
  const requestIdsByMaterial = new Map<number, number[]>();
  for (const request of attachedRequests.value) {
    for (const id of request.materialIds) {
      const requestIds = requestIdsByMaterial.get(id) ?? [];
      requestIds.push(request.id);
      requestIdsByMaterial.set(id, requestIds);
    }
  }

  for (const group of pending) {
    const error = validateGroup(group);
    if (error) {
      saveError.value = `${group.company.name} — ${error}`;
      showMessage('', saveError.value, 'w');
      return false;
    }
  }

  // Снимаем копии черновиков до первого запроса, чтобы сохранить один набор реквизитов.
  const orders = pending.map(group => ({
    company: group.company,
    materialIds: group.items.map(item => item.entityId),
    payload: buildDeliveryOrder(
      { ...group, numberAccount: group.numberAccount.trim() },
      [
        ...new Set(
          group.items.flatMap(
            item => requestIdsByMaterial.get(item.entityId) ?? []
          )
        )
      ]
    )
  }));
  for (const group of orders) {
    try {
      const order = await submitDelivery(group.payload);
      if (!order?.id) throw new Error('В ответе отсутствует созданный заказ');

      savedOrders.set(group.company.id, order.number_order);
      for (const id of group.materialIds) {
        savedMaterialIds.add(id);
        assignments.delete(id);
      }
      stateDilveryTable.items = stateDilveryTable.items.filter(
        item => !savedMaterialIds.has(item.entityId)
      );
      emit('unmount-create', order);
    } catch (error) {
      const rejected =
        isClientError(error) &&
        error.status >= 400 &&
        error.status < 500 &&
        error.status !== 408;
      uncertainSave.value = !rejected;
      saveError.value = rejected
        ? `${group.company.name} — ${error.message}. Сохранение можно продолжить после исправления.`
        : `Не удалось подтвердить создание заказа для ${group.company.name}. Проверьте список заказов перед повторным созданием.`;
      showMessage('', saveError.value, 'w');
      return false;
    }
  }

  showMessage(
    '',
    orders.length === 1
      ? 'Заказ поставщика создан'
      : 'Заказы поставщиков созданы',
    's'
  );
  return true;
}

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
  if (!canAttachRequests.value) return;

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

  const revision = openingRevision;
  attachmentError.value = '';
  isAttachingRequests.value = true;

  try {
    // Открепление сохраняет позиции. Повторное прикрепление восстанавливает только связь.
    const newIds = requestIds.filter(id => !importedRequestIds.has(id));
    const previousIds = requestIds.filter(id => importedRequestIds.has(id));
    const [attachment, previous] = await Promise.all([
      newIds.length ? getMaterialPurchaseAttachment(newIds) : null,
      previousIds.length ? getMaterialPurchaseAttachment(previousIds) : null
    ]);
    // При поэтапном обновлении старая версия API не возвращает состав заявки.
    const requests = await Promise.all(
      [...(attachment?.requests ?? []), ...(previous?.requests ?? [])].map(
        async request => ({
          ...request,
          materialIds:
            request.materialIds ??
            (await getMaterialPurchaseRequest(request.id)).materialIds
        })
      )
    );
    if (!edizmStore.allTypeEdizm.length) await edizmStore.getAllTypeEdizm();
    if (revision !== openingRevision || !props.open || !canAttachRequests.value)
      return;

    const existing = new Map(
      stateDilveryTable.items.map(item => [item.entityId, item])
    );
    const lines = (attachment?.materials ?? []).map(material => {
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
    for (const request of requests) importedRequestIds.add(request.id);
    attachedRequests.value.push(...requests);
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
    catalogType.value =
      (props.isMaterialDeficitOrder ? undefined : props.switchesType?.[0]) ??
      EnumEntityDeliveryItem.material;
    state.isShowProvidersModal = false;
    state.supplierMaterialId = null;
    state.selectedItem = null;
    state.loader = false;
    isAttachingRequests.value = false;
    showRequestPicker.value = false;
    attachedRequests.value = [];
    importedRequestIds.clear();
    dismissedInitialIds.clear();
    savedOrders.clear();
    savedMaterialIds.clear();
    uncertainSave.value = false;
    saveError.value = '';
    resetDistribution();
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
.modal-add-provider-order-supply__catalog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.modal-add-provider-order-supply__save-error {
  margin: 0;
  color: var(--status-error);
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
.modal-add-provider-order-supply__total_material {
  min-height: 44px;
  border-color: transparent;
  background: var(--surface-input-primary);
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
