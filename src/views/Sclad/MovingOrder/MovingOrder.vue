<template>
  <div>
    <h3>Перемещение склад / производство / офис</h3>
    <div>
      <div class="block header_block">
        <DatePicterRange @unmount="changeDatePicterRange" />
      </div>
    </div>

    <div style="width: fit-content">
      <div class="scroll-table" style="width: 99%">
        <table>
          <thead>
            <tr>
              <th><unicon name="check" fill="royalblue" /></th>
              <th>№ Перемещения</th>
              <th>Дата перемещения</th>
              <th>отправитель</th>
              <th>Получатель</th>
              <th>Примечание</th>
              <th>Подробности</th>
            </tr>
          </thead>
          <tbody>
            <tr
              class="td-row"
              v-for="order of state.getAllDeliveries"
              @click="
                e => selectOrder(order, (e.target as HTMLElement).parentElement)
              "
              :key="order"
            >
              <td>{{ order.name }}</td>
              <td>{{ order.date_create }}</td>
              <td>{{ order.provider.name }}</td>
              <td>{{ order.number_check }}</td>
              <td>{{ order.count }}</td>
              <td>{{ order.date_shipments }}</td>
              <td>Заказано</td>
              <td class="center tooltip" @mousemove="getDetals(order)">
                <div class="tooltiptext">
                  <table>
                    <thead>
                      <tr>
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
                        :key="material"
                        class="td-row"
                      >
                        <td>{{ material.designation }}</td>
                        <td>{{ material.name }}</td>
                        <td v-html="material.ez"></td>
                        <td>{{ material.kol }}</td>
                        <td class="tooltip">
                          {{ material.sum }}
                          <span class="tooltiptext"
                            >Общая сумма:
                            {{
                              Number(material.kol) * Number(material.sum)
                            }}</span
                          >
                        </td>
                        <td>{{ material.description }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="btn-control">
        <button class="btn-small" @click="editOrder">Печать</button>
        <button
          v-if="state.hasAcess"
          class="btn-small btn-add"
          @click="newMoving"
        >
          Создать перемещение
        </button>
      </div>
    </div>
    <ModalAddMoving v-if="state.showAddMoving" :key="state.keyAddMovind" />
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
