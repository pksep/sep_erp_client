<template>
  <TemplateRightModal
    v-bind="props"
    class="modal-one-product-task"
    width="1536px"
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
  >
    <template #title>
      Производтственное задание № {{ state.task?.id }}
    </template>

    <template #default>
      <div class="modal-one-product-task__content">
        <div class="modal-one-product-task__label">
          <div class="modal-one-product-task__label-title">
            Дата выполнения:
          </div>

          <YCalendar class="modal-one-product-task__calendar" />
        </div>

        <div class="modal-one-product-task__row">
          <div
            class="modal-one-product-task__block modal-one-product-task__block_customer"
          >
            <div class="modal-one-product-task__block-title">
              Заказы покупателя
            </div>

            <CustomerOrderTable
              class="modal-one-product-task__table"
              :orders="state.orders"
            />
          </div>

          <div
            class="modal-one-product-task__block modal-one-product-task__block_description"
          >
            <div class="modal-one-product-task__block-title">
              Описание/Примечание
            </div>

            <YTextarea
              v-if="state.task"
              class="modal-one-product-task__description minor"
              readonly
              v-model="state.task.description"
            />
          </div>
        </div>

        <ContrastBlock class="modal-one-product-task__block">
          <ProductionTaskPositionTable class="modal-one-product-task__table" />
        </ContrastBlock>

        <div class="modal-one-product-task__row">
          <Accordion
            class="modal-one-product-task__accordion modal-one-product-task__accordion_operations"
            title="Операции"
          >
            <div class="modal-one-product-task__cards">
              <router-link
                v-for="type in state.typeOperations"
                class="modal-one-product-task__link"
                :key="type.tOperationId"
                :to="{
                  name: 'Производственные задания по операции',
                  query: {
                    productionTaskIds: state.task.id,
                    tOperationId: type.tOperationId,
                    productionOperationType: state.task.working_type
                  }
                }"
              >
                <YCard class="modal-one-product-task__card">
                  {{ type.tOperationName }} ({{ type.count }})
                </YCard>
              </router-link>
            </div>
          </Accordion>

          <Accordion
            class="modal-one-product-task__accordion modal-one-product-task__accordion_workers"
            title="Сотрудники"
          >
            <div class="modal-one-product-task__table"></div>
          </Accordion>
        </div>
      </div>
    </template>

    <template #center-buttons>{{}}</template>

    <template #right-buttons>
      <div class="modal-one-product-task__buttons">
        <YButton class="modal-one-product-task__button" type="outline">
          Обновить
        </YButton>

        <YButton class="modal-one-product-task__button" type="outline">
          <template #left-icon>
            <YIcon
              class="modal-one-product-task__icon"
              name="printer"
              width="16"
              height="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>

        <YButton class="modal-one-product-task__button" type="outline">
          Добавить позиции
        </YButton>
      </div>
    </template>
  </TemplateRightModal>
</template>

<script setup lang="ts">
import { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import { useProductionTaskStore } from '@/stores/production-task';
import { useShipmentStore } from '@/stores/shipments';
import { useUsersStore } from '@/stores/users';
import Accordion from '@/UI/Accordion/Accordion.vue';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import TemplateRightModal from '@/UI/Modal/TemplateRightModal.vue';
import CustomerOrderTable from '@/views/Production/ProductionTask/CustomerOrderTable.vue';
import {
  IModalProductionTaskOneEmit,
  IModalProductionTaskOneNewProps,
  IProductionTaskConsumerOrder
} from '@/views/Production/ProductionTask/interfaces/production-task';
import ProductionTaskPositionTable from '@/views/Production/ProductionTask/ProductionTaskPositionTable.vue';
import { dateToFormat, ModelProductionTask } from '@sep-erp-server/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalOneProductionTaskNew'
});

const productionTaskStore = useProductionTaskStore();
const userStore = useUsersStore();
const shipmentsStore = useShipmentStore();

const props = withDefaults(defineProps<IModalProductionTaskOneNewProps>(), {
  dataTestid: 'ModalOneProductionTask'
});
const emit = defineEmits<IModalProductionTaskOneEmit>();

const state = reactive<{
  loader: boolean;
  task: ModelProductionTask | null;
  typeOperations: IGetOperarationListResponse[];
  orders: IProductionTaskConsumerOrder[];
}>({
  loader: false,
  task: null,
  typeOperations: [],
  orders: []
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

const setTypeOperation = async (): Promise<void> => {
  if (!state.task) return;

  state.typeOperations = await productionTaskStore.fetchTOpeartionList({
    productionOperationType: state.task.working_type,
    productionTaskIds: [state.task.id]
  });
};

const setOrders = async (): Promise<void> => {
  if (!state.task) return;

  const shipmentIds = Array.isArray(state.task.details_filters.byOrder.orderId)
    ? state.task.details_filters.byOrder.orderId
    : [state.task.details_filters.byOrder.orderId];

  const shipments = await shipmentsStore.fetchAttributes({
    shipmentIds,
    attributes: ['id', 'number_order', 'date_by_urgency', 'date_shipments']
  });

  if (!shipments) return;
  state.orders = shipments.map(shipment => ({
    name: shipment.number_order,
    dateShipment: dateToFormat(shipment.date_by_urgency),
    dateUrgency: dateToFormat(shipment.date_shipments)
  }));
};

const init = async (): Promise<void> => {
  if (!props.id) return;

  state.loader = true;
  const promises = [];

  const getProductionTaskFunc = async () => {
    state.task = await productionTaskStore.fetchProductionTaskById(props.id);
  };

  promises.push(getProductionTaskFunc());
  promises.push(userStore.getAllUsers({ light: true, checkedCache: false }));

  await Promise.all(promises);

  await Promise.all([setOrders(), setTypeOperation()]);

  state.loader = false;
};

const reset = (): void => {
  state.task = null;
  state.typeOperations = [];
  state.orders = [];
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    } else {
      reset();
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-one-product-task {
}
.modal-one-product-task__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-one-product-task__label {
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-one-product-task__label-title {
  font-size: 18px;
}

.modal-one-product-task__calendar {
}

.modal-one-product-task__row {
  display: flex;
  gap: 20px;
}

.modal-one-product-task__block {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.modal-one-product-task__block_description {
  width: 100%;
  max-width: 510px;
}
.modal-one-product-task__block_customer {
  max-width: 566px;
}

.modal-one-product-task__block-title {
  color: var(--black3);
  font-size: 18px;
}

.modal-one-product-task__table {
}

.modal-one-product-task
  :deep(.modal-one-product-task__description textarea.input-yui-kit__input) {
  height: 111px;
}

.modal-one-product-task__accordion_operations {
  flex: 1 1 52.7%;
}

.modal-one-product-task__accordion_workers {
  flex: 1 1 42%;
}

.modal-one-product-task__cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px 10px;
  flex-wrap: wrap;
}

.modal-one-product-task__card {
  height: 75px;
  text-align: center;
}

button.modal-one-product-task__button {
  gap: 10px;
}

:deep(button.modal-one-product-task__button span) {
  display: flex;
}
</style>
