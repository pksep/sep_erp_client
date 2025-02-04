<template>
  <div
    class="right-menu-modal"
    data-testid="ModalEditTreatment-right-menu-modal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalEditTreatment-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalEditTreatment-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalEditTreatment-hiddens">
        <h3 data-testid="ModalEditTreatment-title">
          Редактирование заказа склада
        </h3>

        <div
          class="block two_header"
          data-testid="ModalEditTreatment-block-two_header"
        >
          <div>
            <p data-testid="ModalEditTreatment-order-number">
              <span>№ Заказа: </span>
              <span>{{ props.treatment?.id || '-' }}</span>
            </p>

            <p data-testid="ModalEditTreatment-item-name">
              <span>{{
                type_treatment === 'detal' ? 'Деталь:' : 'Сборка:'
              }}</span>
              <span npo-copy v-if="props.treatment?.detal?.name">{{
                props.treatment.detal?.name
              }}</span>
              <span npo-copy v-else-if="props.treatment?.cbed?.name">{{
                props.treatment.cbed?.name
              }}</span>
              <span npo-copy v-else-if="props.treatment?.product?.name">{{
                props.treatment.product?.name
              }}</span>
            </p>
          </div>
          <div>
            <p data-testid="ModalEditTreatment-count-create">
              <span>Количество готовых:</span>
              <span>{{ props.treatment?.count_create }}</span>
            </p>
            <p class="tooltip" data-testid="ModalEditTreatment-count-shipments">
              <span>Количество заказанных:</span>
              <input
                type="number"
                v-model="state.count_shipments"
                :min="props.treatment?.count_create"
                data-testid="ModalEditTreatment-count-shipments-input"
              />
              <span class="tooltiptext" style="top: 10px; right: 100px"
                >Количество не может быть меньще количества изделий
                задейственных в Технологических операциях</span
              >
            </p>
          </div>
        </div>

        <h3 data-testid="ModalEditTreatment-note-title">Примечание:</h3>
        <textarea
          maxlength="250"
          v-model="state.description"
          data-testid="ModalEditTreatment-note-textarea"
        ></textarea>

        <div
          class="btn-control out-btn-control"
          v-if="state.hasAcess"
          data-testid="ModalEditTreatment-btn-control"
        >
          <button
            class="btn-status"
            @click="
              () => {
                destroyModalF();
              }
            "
            data-testid="ModalEditTreatment-cancel-button"
          >
            Отменить
          </button>
          <button
            class="btn-status btn-black"
            @click="save"
            data-testid="ModalEditTreatment-save-button"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /metalloworkingsclad  Металлообработка склад
 * [DiscoveryConditions]:
 * Кликнул на "Заказы" - "Заказы склада Планируемая дата отгрузки" - два раза клинкуть на "Кол-во в задании"
 */

import { showMessage } from '@/utils/';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useStockOrderStore } from '@/stores/stock-order';
import { IModalEditTreatmentProps } from '@/components/Sclad/interfaces/interfaces';

const stockOrderStore = useStockOrderStore();
const authStore = useAuthStore();
const emit = defineEmits(['unmount_treatment', 'unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalEditTreatmentProps>(), {});

const state = reactive({
  count_shipments: 0,
  description: '',
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'stockOrderAssembly',
      true
    )
  )
});

const save = async () => {
  if (state.count_shipments <= props.treatment?.count_create) {
    return showMessage(
      '',
      'Кол-во заказанных не может быть меньше кол-ва сделанных',
      'w'
    );
  }

  const data = {
    count_shipments: state.count_shipments,
    description: state.description,
    id: props.treatment.id
  };

  const res = await stockOrderStore.fetchUpdateStockOrderItem(data);
  res
    ? showMessage('', 'Успешно', 's')
    : showMessage('', 'Произошла ошибка при изменении', 'e');

  emit('unmount_treatment', res);
  return destroyModalF();
};
onMounted(async () => {
  if (!props.treatment) return destroyModalF();
  if (!props.type_treatment) return destroyModalF();

  state.count_shipments = props.treatment.count_shipments;
  state.description = props.treatment.description;
});
</script>

<style scoped>
.out-btn-control {
  bottom: 10px;
}
textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.btn-file {
  color: black;
  background: #d3d3d3;
  padding: 6px;
  font-weight: normal;
  font-size: 16px;
  cursor: pointer;
}
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
}
.two_header * {
  margin: 4px;
}
.two_header input {
  width: 23%;
}
.two_header div {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.two_header div > p {
  width: 50%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40vw;
}
.left-block-modal {
  width: 60vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 40vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 60vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 60vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
