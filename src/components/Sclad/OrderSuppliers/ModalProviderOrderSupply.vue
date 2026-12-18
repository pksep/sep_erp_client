<template>
  <ModalRight
    v-bind="props"
    class="modal-provider-order-supply"
    width="660px"
    display-close-btn
    :data-tour-id="props.open ? 'ModalProviderOrderSupply-Main' : undefined"
    :is-error="isFetchError"
    :loader="loader"
    @unmount-close="emit('unmount-close')"
    @unmount-refresh="loadDelivery"
    @unmount-support="startThisTour"
  >
    <template #title>Заказ поставщику №{{ delivery?.number_order }}</template>

    <div v-if="delivery" class="modal-provider-order-supply__content">
      <dl
        class="modal-provider-order-supply__details"
        data-tour-id="ModalProviderOrderSupply-Details"
      >
        <div>
          <dt>Поставщик:</dt>
          <dd>{{ delivery.company?.name || '—' }}</dd>
        </div>
        <div>
          <dt>№ счета:</dt>
          <dd>{{ delivery.number_check || '—' }}</dd>
        </div>
        <div>
          <dt>Дата создания:</dt>
          <dd>{{ getLocalDate(delivery.createdAt, '-') }}</dd>
        </div>
        <div>
          <dt>Планируемая дата прихода:</dt>
          <dd>{{ getLocalDate(delivery.date_shipments, '-') }}</dd>
        </div>
        <div>
          <dt>Сумма, руб:</dt>
          <dd>{{ delivery.count }}</dd>
        </div>
      </dl>

      <section
        class="modal-provider-order-supply__block"
        data-tour-id="ModalProviderOrderSupply-Positions"
      >
        <h3>Список заказанных материалов</h3>
        <YTable
          class="modal-provider-order-supply__positions"
          :data-testid="`${props.dataTestid}-Positions`"
        >
          <template #head>
            <YHeadTableRow>
              <YTableTh class="modal-provider-order-supply__name"
                >Наименование</YTableTh
              >
              <YTableTh>ЕИ</YTableTh>
              <YTableTh>Тип</YTableTh>
              <YTableTh>Кол-во</YTableTh>
              <YTableTh>Примечание</YTableTh>
              <YTableTh>Сумма</YTableTh>
            </YHeadTableRow>
          </template>
          <template #body>
            <YTableRow v-for="(item, index) in positions" :key="index">
              <YTableTd>{{ item.name || '—' }}</YTableTd>
              <YTableTd class="center">{{ item.edShortName || 'шт' }}</YTableTd>
              <YTableTd class="center">
                <YBadges type="contrast-blue" disabled :text="item.typeLabel" />
              </YTableTd>
              <YTableTd class="center">{{ item.quantity }}</YTableTd>
              <YTableTd>{{ item.note || '—' }}</YTableTd>
              <YTableTd class="center">{{ item.sum }}</YTableTd>
            </YTableRow>
            <YTableRow v-if="!positions.length">
              <YTableTd colspan="6">Позиции отсутствуют</YTableTd>
            </YTableRow>
            <YTableRow class="modal-provider-order-supply__total">
              <YTableTd colspan="6">Общая сумма: {{ totalSum }}</YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </section>

      <section
        class="modal-provider-order-supply__block"
        data-tour-id="ModalProviderOrderSupply-Description"
      >
        <h3>Описание/Примечание</h3>
        <YTextarea
          class="modal-provider-order-supply__description"
          placeholder="Отсутствует"
          readonly
          :data-testid="`${props.dataTestid}-Description`"
          :model-value="delivery.description || ''"
        />
      </section>

      <section
        class="modal-provider-order-supply__block modal-provider-order-supply__media"
        data-tour-id="ModalProviderOrderSupply-Documents"
      >
        <h3>Медиа файлы</h3>
        <AttachFileComponent
          v-if="delivery.documents?.some(document => !document.ban)"
          :data-testid="`${props.dataTestid}-Documents`"
          :editable="false"
          :model-value="delivery.documents"
          :permission-resource="PermissionResource.WarehouseSupplierOrders"
        />
        <p v-else>Файлы отсутствуют</p>
      </section>
    </div>

    <template #bottom>
      <YButton size="small" type="outline" @click="emit('unmount-close')"
        >Закрыть</YButton
      >
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { PermissionResource } from '@pksep/zod-shared';
import useDelivery from '@/api/delivery';
import type { IModelDeliveriesExtended } from '@/api/interface/delivery.interface';
import type { IModalProviderOrderSupplyProps } from './interfaces/interfaces';
import type { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { isAbortError } from '@/utils';
import useOrderTooltip from '@/components/Sclad/Order/extension/use-order-tooltip';
import type { IOrderTooltip } from '@/components/Sclad/Order/interface';
import { useTour } from '@/extensions/use-tour';
import { modalProviderOrderSupplyTour } from './modal-provider-order-supply.tour';

const props = withDefaults(defineProps<IModalProviderOrderSupplyProps>(), {
  dataTestid: 'ModalProviderOrderSupply'
});
const emit = defineEmits<IYModalEmit>();
const { getOneDelivery } = useDelivery();
const { getTooltipItemsByDelivery, getTooltipTotalSumByDelivery } =
  useOrderTooltip();
const { startThisTour } = useTour(
  'modal-provider-order-supply-tour',
  modalProviderOrderSupplyTour
);
const delivery = ref<IModelDeliveriesExtended | null>(null);
const loader = ref(false);
const isFetchError = ref(false);
let requestVersion = 0;

/** Показывает исходный состав заказа, включая уже полученные позиции. */
const positions = computed<IOrderTooltip[]>(() => {
  // Используем ту же проекцию наименований, единиц и примечаний, что и в списке заказов.
  return delivery.value
    ? getTooltipItemsByDelivery(delivery.value, {
        isShowCompletedPositions: true
      }) || []
    : [];
});

/** Считает итог по сохранённым суммам позиций штатным преобразователем заказа. */
const totalSum = computed<number>(() => {
  // Цена и количество повторно не перемножаются: sum уже содержит сумму позиции.
  return delivery.value ? getTooltipTotalSumByDelivery(delivery.value) : 0;
});

/** Загружает сохранённое примечание и вложения через существующий API заказа. */
const loadDelivery = async (): Promise<void> => {
  // Новое открытие или закрытие отменяет применение предыдущего ответа.
  const version = ++requestVersion;
  delivery.value = null;
  isFetchError.value = false;
  loader.value = false;

  if (!props.open || !props.deliveryId) return;

  loader.value = true;

  try {
    const result = await getOneDelivery(props.deliveryId);

    if (version !== requestVersion) return;

    delivery.value = result;
    isFetchError.value = !result;
  } catch (error) {
    // Ошибка доступна для повторной загрузки, отменённый запрос не показываем.
    if (version === requestVersion && !isAbortError(error)) {
      isFetchError.value = true;
    }
  } finally {
    if (version === requestVersion) loader.value = false;
  }
};

watch([() => props.open, () => props.deliveryId], loadDelivery, {
  immediate: true
});
</script>

<style scoped>
.modal-provider-order-supply {
  max-width: 100vw;
}

.modal-provider-order-supply :deep(.modal-yui-kit__modal-content) {
  max-width: 100vw;
}

.modal-provider-order-supply :deep(.base-title__title) {
  font-weight: 700;
}

.modal-provider-order-supply :deep(.modal-right__bottom) {
  display: flex;
  justify-content: center;
}

.modal-provider-order-supply__content,
.modal-provider-order-supply__block {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-provider-order-supply__content {
  gap: 20px;
  min-width: 0;
}

.modal-provider-order-supply__details {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  font-size: 18px;
  line-height: 20px;
}

.modal-provider-order-supply__details > div {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 5px 10px;
}

.modal-provider-order-supply__details dt {
  color: var(--text-brand);
}

.modal-provider-order-supply__details dd,
.modal-provider-order-supply__block h3,
.modal-provider-order-supply__block p {
  margin: 0;
  overflow-wrap: anywhere;
}

.modal-provider-order-supply__block h3 {
  font-size: 18px;
  font-weight: 400;
}

.modal-provider-order-supply__description {
  box-sizing: border-box;
  flex: 0 0 120px;
  height: 120px;
  min-height: 120px;
  max-height: 120px;
  min-width: 0;
  overflow: hidden;
}

.modal-provider-order-supply__description :deep(textarea.input-yui-kit__input) {
  box-sizing: border-box;
  display: block;
  width: 100%;
  height: 120px;
  min-height: 0;
  max-height: 120px;
  margin: 0;
  overflow-y: auto;
  resize: none;
}

.modal-provider-order-supply__positions :deep(th),
.modal-provider-order-supply__positions :deep(td) {
  height: 40px;
  padding: 8px 5px;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.modal-provider-order-supply__name {
  width: 36%;
}

.modal-provider-order-supply__positions :deep(th) {
  white-space: nowrap;
}

.modal-provider-order-supply__positions :deep(th:nth-child(2)) {
  width: 7%;
}

.modal-provider-order-supply__positions :deep(th:nth-child(3)) {
  width: 18%;
}

.modal-provider-order-supply__positions :deep(th:nth-child(4)) {
  width: 10%;
}

.modal-provider-order-supply__positions :deep(th:nth-child(5)) {
  width: 18%;
}

.modal-provider-order-supply__positions :deep(th:nth-child(6)) {
  width: 11%;
}

.modal-provider-order-supply__total :deep(td) {
  height: 30px;
}

.modal-provider-order-supply__media {
  padding: 15px;
  border-radius: 5px;
  background: var(--surface-input-secondary);
}

.modal-provider-order-supply__media :deep(.attach-file-component) {
  margin-top: 0;
}

@media (max-width: 660px) {
  .modal-provider-order-supply {
    --modal-right-horizontal-padding: 15px;
  }

  .modal-provider-order-supply__positions {
    overflow-x: auto;
  }

  .modal-provider-order-supply__positions :deep(table) {
    min-width: 600px;
  }
}
</style>
