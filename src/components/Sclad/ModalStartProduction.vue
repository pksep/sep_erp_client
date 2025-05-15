<template>
  <ModalRight
    v-bind="props"
    class="modal-start-production"
    width="760px"
    @unmount-close="unmountCloseModal"
  >
    <template #title>{{ $t('startProduction.title') }}</template>

    <template #default>
      <section
        class="modal-start-production__section"
        data-testid="ModalStartProduction-ModalContent"
      >
        <div
          class="modal-start-production__block"
          data-testid="ModalStartProduction-OrderInfoBlock"
        >
          <p
            class="modal-start-production__info"
            data-testid="ModalStartProduction-OrderDateTitle"
          >
            Дата заказа:
            <span data-testid="ModalStartProduction-OrderDateValue">
              {{ state.date_order }}
            </span>
          </p>

          <p
            class="modal-start-production__info"
            data-testid="ModalStartProduction-OrderNumberTitle"
          >
            № Заказа:
            <span data-testid="ModalStartProduction-OrderNumberValue">
              {{ state.number_order }}
            </span>
          </p>
        </div>

        <div
          class="modal-start-production__block"
          data-testid="ModalStartProduction-ComplectationSection"
        >
          <h3
            class="modal-start-production__block-title"
            data-testid="ModalStartProduction-ComplectationTitle"
          >
            {{ $t('startProduction.blockTitle.complectation') }}
          </h3>

          <YTableNew
            class="modal-start-production__table"
            data-testid="ModalStartProduction-ComplectationTable"
          >
            <template #head>
              <YHeadTableRowNew
                data-testid="ModalStartProduction-ComplectationTableHeader-Row"
              >
                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Type"
                >
                  {{ $t('startProduction.table.headers.type') }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Designation"
                >
                  {{ $t('startProduction.table.headers.designation') }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Name"
                >
                  {{ $t('startProduction.table.headers.name') }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-OrderQuantity"
                >
                  {{
                    $t('startProduction.table.headers.quantityByCustomerOrders')
                  }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Recommendation"
                >
                  {{
                    $t(
                      'startProduction.table.headers.recommendationForOrdering'
                    )
                  }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th"
                  data-testid="ModalStartProduction-ComplectationTableHeader-MyQuantity"
                >
                  {{ $t('startProduction.table.headers.myQuantity') }}
                </YTableTh>
              </YHeadTableRowNew>
            </template>

            <template #body>
              <YTableRowNew
                v-for="(izd, idx) of state.komplect"
                :key="idx"
                :data-testid="`ModalStartProduction-ComplectationTableRow${izd.id}`"
              >
                <YTableTd
                  class="modal-start-production__td"
                  data-testid="ModalStartProduction-ComplectationTable-TypeCbed"
                >
                  {{
                    $t(`startProduction.table.types.${props.parametrs.type}`)
                  }}
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td"
                  data-testid="ModalStartProduction-ComplectationTable-TypeDesignation"
                >
                  {{ izd.designation }}
                </YTableTd>

                <YTableTd
                  data-testid="ModalStartProduction-ComplectationTable-TypeName"
                >
                  {{ izd.name }}
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td"
                  data-testid="ModalStartProduction-ComplectationTable-ShipmentsKolvo"
                >
                  {{ izd.shipments_kolvo }}
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td"
                  data-testid="ModalStartProduction-ComplectationTable-ShipmentsKolvo"
                >
                  {{ izd.min_remaining * 3 + izd.shipments_kolvo }}
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td modal-start-production__td_input"
                  data-testid="ModalStartProduction-ComplectationTable-ShipmentsCenter"
                >
                  <YInputNumber
                    size="small"
                    class="modal-start-production__input minor"
                    v-model="izd.myQuantity"
                    data-testid="ModalStartProduction-ComplectationTable-ShipmentsCenterInput"
                    @change="
                      e =>
                        changeKolvo(idx, (e.target as HTMLInputElement).value)
                    "
                  />
                </YTableTd>
              </YTableRowNew>
            </template>
          </YTableNew>
        </div>

        <div
          class="modal-start-production__block"
          data-testid="ModalStartProduction-NoteSection"
        >
          <h3
            class="modal-start-production__block-title"
            data-testid="ModalStartProduction-NoteTitle"
          >
            {{ $t('startProduction.blockTitle.description') }}
          </h3>

          <YTextarea
            class="modal-start-production__textarea minor"
            v-model="state.description"
            data-testid="ModalStartProduction-NoteTextarea"
          />
        </div>
      </section>
      <Loader
        v-if="state.loader"
        :key="state.description_loader"
        :description="state.description_loader"
        data-testid="ModalStartProduction-Loader"
      />
    </template>

    <template #bottom>
      <div
        class="modal-start-production__buttons"
        data-testid="ModalStartProduction-ComplectationTable-ButtonControl"
      >
        <YButton
          class="modal-start-production__button"
          type="outline"
          autofocus
          data-testid="ModalStartProduction-ComplectationTable-CancelButton"
          @click="unmountCloseModal"
        >
          {{ $t('startProduction.buttons.cancel') }}
        </YButton>

        <YButton
          class="modal-start-production__button"
          @click="start"
          :disabled="state.loader"
          data-testid="ModalStartProduction-ComplectationTable-CancelButton"
        >
          {{ $t('startProduction.buttons.intoProduction') }}
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных единиц => Запустить в производство
 * [DiscoveryConditions]:
 * Кликнул на "чекбокс выбрать сборку" => "Запустить в производство" => Запустить в производство
 */

import { reactive, watch } from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import {
  IModalStartProductionEmit,
  IModalStartProductionProps
} from '@/components/Sclad/interfaces/interfaces';
import { showMessage } from '@/utils';
import { dateToTimestampFormat } from '@sep-erp-server/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';

const stockOrderStore = useStockOrderStore();
const emit = defineEmits<IModalStartProductionEmit>();

const props = withDefaults(defineProps<IModalStartProductionProps>(), {});

const state = reactive({
  date_order: new Date().toLocaleDateString('ru-RU'),
  number_order: '',
  description: 'Отсутствует',

  komplect: [],
  loader: false,
  description_loader: ''
});

const unmountCloseModal = (): void => {
  emit('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (!props.parametrs) return unmountCloseModal();

    state.komplect = props.parametrs.izd.map(parametr => ({
      /**
       * @todo Упразднить my_kolvo как будет переработана последняя сущность использующая my_kolvo
       * my_kolvo -> myQuantity
       * @date 15.05.2025
       */
      myQuantity: parametr.myQuantity || parametr.my_kolvo,
      ...parametr
    }));
    for (const item of state.komplect) {
      if (!item.myQuantity || item.myQuantity < 1) {
        item.myQuantity = item.min_remaining * 3;
      }
    }
    const count =
      (await stockOrderStore.fetchStockOrdersCount()) || new Date().getTime();
    state.number_order =
      state.date_order.slice(state.date_order.length - 2) + '-' + (count + 1);
  }
);

const changeKolvo = (idx, value) => {
  if (Number(value) > 0)
    return showMessage(
      '',
      '',
      'Указанное количество неверно, для запуска в производство',
      'w'
    );
  state.komplect[idx].myQuantity = value;
};

const start = async () => {
  if (!props.parametrs || !props.parametrs.izd)
    return showMessage('', 'Сначала выберите изделие', 'w');

  const workers_data = {
    date_order: dateToTimestampFormat(state.date_order),
    number_order: state.number_order,
    description: state.description,
    type: props.parametrs.type
  };
  const data = {};
  const working = [];

  for (const komplect of state.komplect) {
    if (komplect.myQuantity === 0) continue;
    data['my_kolvo'] = komplect.myQuantity;
    data['shipments_kolvo'] = komplect.shipments_kolvo;

    working.push({
      ...data,
      object_id: komplect.id
    });
  }

  if (!working.length)
    return showMessage('', 'Комплектация не определена', 'w');

  state.loader = true;
  const res = await stockOrderStore.fetchCreateStockOrder({
    workers_complect: working,
    workers_data
  });
  state.loader = false;
  endResult(res);
};

const endResult = async res => {
  if (!res) return showMessage('', 'Произошла ошибка...', 'e');
  showMessage('', `Заказ №${state.number_order} отправлен в производство`, 's');

  emit('unmount-save', res);
  unmountCloseModal();
};
</script>

<style scoped>
.modal-start-production__section,
.modal-start-production__block {
  display: flex;
  flex-direction: column;
}

.modal-start-production__section {
  gap: 20px;
}

.modal-start-production__info {
  margin: 0;
  color: var(--blue1);
  font-size: 18px;
}

.modal-start-production__info span {
  color: var(--black3);
}

.modal-start-production__block {
  gap: 10px;
}

.modal-start-production__block:has(.modal-start-production__info) {
  gap: 15px;
}

.modal-start-production__block-title {
  color: var(--black3);
  margin: 0;
  font-size: 18px;
}

.modal-start-production__textarea {
}

.modal-start-production__table {
  color: var(--black3);
}

th.modal-start-production__th {
  --th-horizontal-padding: 8px;

  line-height: 100%;
  height: 66px;
  hyphens: auto;
  overflow-wrap: break-word;
}
.modal-start-production__th:nth-child(1) {
  width: 70px;
}

.modal-start-production__th:nth-child(2) {
  width: 100px;
}

.modal-start-production__th:nth-child(3) {
  width: 238px;
}

.modal-start-production__th:nth-child(4) {
  --th-horizontal-padding: 3px;
  width: 95px;
}

th.modal-start-production__th:nth-child(5) {
  --th-horizontal-padding: 3px;

  width: 115px;
}

.modal-start-production__th:nth-child(6) {
  width: 80px;
}

td.modal-start-production__td {
  hyphens: auto;
}

fieldset.modal-start-production__input.minor {
  background-color: var(--blue9);
  width: 100%;
}

.modal-start-production__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.modal-start-production__textarea textarea {
  height: 140px;
}
</style>
