<template>
  <div data-testid="MovingOrder">
    <h3 data-testid="MovingOrder-Title-Relocation">
      Перемещение склад / производство / офис
    </h3>
    <div data-testid="MovingOrder-HeaderBlock">
      <div
        class="block header_block"
        data-testid="MovingOrder-HeaderBlock-Wrapper"
      >
        <DatePicterRange
          data-testid="MovingOrder-DatePicterRange-DateRange"
          @unmount="changeDatePicterRange"
        />
      </div>
    </div>

    <div style="width: fit-content" data-testid="MovingOrder-ScrollTable-Root">
      <div
        class="scroll-table"
        style="width: 99%"
        data-testid="MovingOrder-ScrollTable-Deliveries"
      >
        <table data-testid="MovingOrder-Table-Deliveries">
          <thead>
            <tr data-testid="MovingOrder-TableHeader-TableHeader">
              <th data-testid="MovingOrder-MovementTable-SelectColumn">
                <unicon name="check" fill="royalblue" />
              </th>
              <th data-testid="MovingOrder-MovementTable-MovementNumberColumn">
                № Перемещения
              </th>
              <th data-testid="MovingOrder-MovementTable-MovementDateColumn">
                Дата перемещения
              </th>
              <th data-testid="MovingOrder-MovementTable-SenderColumn">
                отправитель
              </th>
              <th data-testid="MovingOrder-MovementTable-RecipientColumn">
                Получатель
              </th>
              <th data-testid="MovingOrder-MovementTable-NoteColumn">
                Примечание
              </th>
              <th data-testid="MovingOrder-MovementTable-DetailsColumn">
                Подробности
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              class="td-row"
              v-for="order of state.getAllDeliveries"
              @click="
                e => selectOrder(order, (e.target as HTMLElement).parentElement)
              "
              :key="order.id"
              :data-testid="`MovingOrder-TableRow-Delivery${order.id}`"
            >
              <td data-testid="MovingOrder-TableCell-Check">
                <unicon name="check" fill="royalblue" />
              </td>
              <td data-testid="MovingOrder-TableCell-OrderNumber">
                {{ order.name }}
              </td>
              <td data-testid="MovingOrder-TableCell-OrderDate">
                {{ order.date_create }}
              </td>
              <td data-testid="MovingOrder-TableCell-Sender">
                {{ order.provider.name }}
              </td>
              <td data-testid="MovingOrder-TableCell-Recipient">
                {{ order.number_check }}
              </td>
              <td data-testid="MovingOrder-TableCell-Note">
                {{ order.count }}
              </td>
              <td data-testid="MovingOrder-TableCell-DateShipments">
                {{ order.date_shipments }}
              </td>
              <td data-testid="MovingOrder-TableCell-Status">Заказано</td>
              <td
                class="center tooltip"
                @mousemove="getDetals(order)"
                data-testid="MovingOrder-TableCell-Details"
              >
                <div class="tooltiptext">
                  <table data-testid="MovingOrder-Table-DeliveryDetails">
                    <thead>
                      <tr data-testid="MovingOrder-TableHeader-DeliveryDetails">
                        <th>Обозначение</th>
                        <th>Наименование</th>
                        <th>ЕИ</th>
                        <th>Кол-во</th>
                        <th>Сумма, руб (за шт.)</th>
                        <th>Примечание</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="material of state.detals_order"
                        :key="material.id"
                        class="td-row"
                        :data-testid="`MovingOrder-TableRow-DeliveryDetail${material.id}`"
                      >
                        <td
                          data-testid="MovingOrder-TableCell-DetailDesignation"
                        >
                          {{ material.designation }}
                        </td>
                        <td data-testid="MovingOrder-TableCell-DetailName">
                          {{ material.name }}
                        </td>
                        <td
                          v-html="material.ez"
                          data-testid="MovingOrder-TableCell-DetailUnit"
                        ></td>
                        <td data-testid="MovingOrder-TableCell-DetailQuantity">
                          {{ material.kol }}
                        </td>
                        <td
                          class="tooltip"
                          data-testid="MovingOrder-TableCell-DetailSum"
                        >
                          {{ material.sum }}
                          <span class="tooltiptext"
                            >Общая сумма:
                            {{
                              Number(material.kol) * Number(material.sum)
                            }}</span
                          >
                        </td>
                        <td
                          data-testid="MovingOrder-TableCell-DetailDescription"
                        >
                          {{ material.description }}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  data-testid="MovingOrder-Image-ShowDetails"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control">
        <button
          data-testid="MovingOrder-Button-Print"
          class="btn-small"
          @click="editOrder"
        >
          Печать
        </button>
        <button
          v-if="state.hasAcess"
          data-testid="MovingOrder-Button-CreateMovement"
          class="btn-small btn-add"
          @click="newMoving"
        >
          Создать перемещение
        </button>
      </div>
    </div>
    <ModalAddMoving
      v-if="state.showAddMoving"
      :key="state.keyAddMovind"
      :data-testid="`MovingOrder-ModalAddMoving-AddMovementModal${state.keyAddMovind}`"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalAddMoving from '@/components/Sclad/MovingOrder/ModalAddMoving';
import DatePicterRange from '@/UI/DatePicterRange';
import { reactive, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDeliveriesStore } from '@/stores/deliveries';

const deliveriesStore = useDeliveriesStore();
const authStore = useAuthStore();
const state = reactive({
  detals_order: [],
  span: null,
  order: null,
  order_parametr: null,

  showAddMoving: false,
  keyAddMovind: random(1, 999),
  getAllDeliveries: computed(() => deliveriesStore.getAllDeliveries),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'relocation', true)
  )
});

const newMoving = () => {
  state.showAddMoving = true;
  state.keyAddMovind = random(1, 999);
};
/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const changeDatePicterRange = val => {
  console.log(val);
};
/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const editOrder = val => {
  console.log(val);
};

/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const getDetals = val => {
  console.log(val);
};

/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const selectOrder = (...val) => {
  console.log(val);
};

onMounted(async () => {});
</script>

<style scoped>
.tooltiptext {
  margin-top: 40px;
}
</style>
