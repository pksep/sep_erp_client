<template>
  <ModalRight
    v-bind="props"
    class="modal-provider-order-supply"
    width="950px"
    display-close-btn
    :is-error="isFetchError"
    :loader="loader"
    @unmount-close="emit('unmount-close')"
    @unmount-refresh="loadDelivery"
  >
    <template #title>Заказ поставщику {{ delivery?.number_order }}</template>

    <div v-if="delivery" class="modal-provider-order-supply__content">
      <dl class="modal-provider-order-supply__details">
        <dt>Поставщик</dt>
        <dd>{{ delivery.company?.name || '—' }}</dd>
        <dt>№ счета</dt>
        <dd>{{ delivery.number_check || '—' }}</dd>
        <dt>Дата создания</dt>
        <dd>{{ getLocalDate(delivery.createdAt, '-') }}</dd>
        <dt>Планируемая дата прихода</dt>
        <dd>{{ getLocalDate(delivery.date_shipments, '-') }}</dd>
        <dt>Сумма, руб</dt>
        <dd>{{ delivery.count }}</dd>
      </dl>

      <section class="modal-provider-order-supply__block">
        <h3>Описание/Примечание</h3>
        <YTextarea
          placeholder="Отсутствует"
          readonly
          :data-testid="`${props.dataTestid}-Description`"
          :model-value="delivery.description || ''"
        />
      </section>

      <section class="modal-provider-order-supply__block">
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
      <YButton type="outline" @click="emit('unmount-close')">Закрыть</YButton>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { PermissionResource } from '@pksep/zod-shared';
import useDelivery from '@/api/delivery';
import type { IModelDeliveriesExtended } from '@/api/interface/delivery.interface';
import type { IModalProviderOrderSupplyProps } from './interfaces/interfaces';
import type { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { isAbortError } from '@/utils';

const props = withDefaults(defineProps<IModalProviderOrderSupplyProps>(), {
  dataTestid: 'ModalProviderOrderSupply'
});
const emit = defineEmits<IYModalEmit>();
const { getOneDelivery } = useDelivery();
const delivery = ref<IModelDeliveriesExtended | null>(null);
const loader = ref(false);
const isFetchError = ref(false);
let requestVersion = 0;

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
.modal-provider-order-supply__content,
.modal-provider-order-supply__block {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-provider-order-supply__content {
  gap: 25px;
}

.modal-provider-order-supply__details {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 10px 20px;
  margin: 0;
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

.modal-provider-order-supply__block :deep(textarea) {
  min-height: 120px;
}
</style>
