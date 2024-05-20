<template>
  <div>
    <h3>Заказано у поставщиков</h3>
    <div>
      <div class="block header_block">
        <DatePicterRange @unmount="changeDatePicterRange" />
      </div>
    </div>

    <MiniNavigation
      @unmount="filterType"
      :key="state.update_mini_nav"
      :arrData="[
        'От Поставщика',
        'Только Сборки',
        'Только Металлообработка',
        !state.arhives ? 'Архив' : 'Не Архив'
      ]"
    />

    <div style="width: fit-content">
      <div class="scroll-table" style="width: 99%; height: 550px">
        <table>
          <tr class="fixed_table_10">
            <th>№ Заказа</th>
            <th>Дата создания</th>
            <th>Наименование поставщика</th>
            <th>№ счета и Дата</th>
            <th>Сумма, руб.</th>
            <th>Дата прихода</th>
            <th>Статус</th>
            <th>Подробнее</th>
          </tr>
          <tr>
            <td colspan="4">
              <Search
                :placeholder="'Поиск по Наименованию или Артиклу'"
                @unmount="keySearch"
              />
            </td>
          </tr>
          <tbody v-for="order of state.getAllDeliveries" :key="order">
            <tr
              class="td-row"
              v-if="state.show_dev"
              @click="e => selectOrder(order, e.target.parentElement)"
            >
              <td class="center">П{{ order.name }}</td>
              <td class="center">
                {{ new Date(order.createdAt).toLocaleDateString('ru-RU') }}
              </td>
              <td>
                {{ order.provider ? order.provider.name : 'Нет поставщика' }}
              </td>
              <td class="center">{{ order.number_check }}</td>
              <td class="center">{{ order.count }}</td>
              <td class="center">
                {{ new Date(order.date_shipments).toLocaleDateString('ru-RU') }}
              </td>
              <td>{{ order.status }}</td>
              <td class="center tooltip" @mousemove="getDetals(order)">
                <div class="tooltiptext">
                  <table>
                    <tr>
                      <th>Артикул</th>
                      <th>Наименование</th>
                      <th>ЕИ</th>
                      <th>Кол-во</th>
                      <th>Сумма, руб (за шт.)</th>
                      <th>Примечание</th>
                    </tr>
                    <tr
                      v-for="pos of state.detals_order"
                      :key="pos?.id"
                      class="td-row"
                    >
                      <td class="center">{{ pos.art }}</td>
                      <td class="center">{{ pos.name }}</td>
                      <td class="center">
                        <span v-if="pos.units_type == 1">шт</span>
                        <span v-if="pos.units_type == 2">л</span>
                        <span v-if="pos.units_type == 3">кг</span>
                        <span v-if="pos.units_type == 4">м</span>
                        <span v-if="pos.units_type == 5">м.куб</span>
                      </td>
                      <td class="center">{{ pos.kol }}</td>
                      <td class="tooltip center">
                        {{ pos.sum }}
                        <span class="tooltiptext"
                          >Общая сумма:
                          {{ Number(pos.kol) * Number(pos.sum) }}</span
                        >
                      </td>
                      <td>{{ pos.description }}</td>
                    </tr>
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

          <!-- Workers-->
          <tbody v-for="work of state.getWorkings" :key="work">
            <tr class="td-row" v-if="state.show_all" @click="openWorkers(work)">
              <td class="center">
                {{ work.type == 'ass' ? 'C' : 'M' }}{{ work.number_order }}
              </td>
              <!-- Номер заказа -->
              <td class="center">{{ work.date_order }}</td>
              <!-- Дата заказа -->
              <td class="center">
                {{ work.type == 'ass' ? 'Сборка' : 'Металлообработка' }}
              </td>
              <!-- Поставщик -->
              <td class="center">{{ work.date_order }}</td>
              <!-- Номер счета и дата -->
              <td class="center">-</td>
              <!-- Сумма -->
              <td class="center">-</td>
              <!-- Дата прихода -->
              <td>В работе</td>
              <!-- Статус -->
              <td class="center tooltip">
                <!-- Подробнее -->
                <div class="tooltiptext">
                  <table>
                    <tr>
                      <th>Артикул</th>
                      <th>Наименование</th>
                      <th>Кол-во</th>
                      <th>Примечание</th>
                    </tr>
                    <tbody v-for="item of work.items" :key="item">
                      <tr>
                        <td>
                          {{
                            item.detal?.articl ||
                            item.cbed?.articl ||
                            item.product?.articl
                          }}
                        </td>
                        <td>
                          {{
                            item.detal?.name ||
                            item.cbed?.name ||
                            item.product?.name
                          }}
                        </td>
                        <td>{{ item.count_shipments }}</td>
                        <td>{{ item.description }}</td>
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

          <!-- Assembly-->
          <tbody v-for="ass of state.assembles" :key="ass">
            <tr class="td-row" v-if="state.show_ass" @click="openWorkers(ass)">
              <td class="center">C{{ ass.number_order }}</td>
              <!-- Номер заказа -->
              <td class="center">{{ ass.date_order }}</td>
              <!-- Дата заказа -->
              <td class="center">Сборка</td>
              <!-- Поставщик -->
              <td class="center">{{ ass.date_order }}</td>
              <!-- Номер счета и дата -->
              <td class="center">-</td>
              <!-- Сумма -->
              <td class="center">-</td>
              <!-- Дата прихода -->
              <td>В работе</td>
              <!-- Статус -->
              <td class="center tooltip">
                <!-- Подробнее -->
                <div class="tooltiptext">
                  <table>
                    <tr>
                      <th>Артикул</th>
                      <th>Наименование</th>
                      <th>Кол-во</th>
                      <th>Примечание</th>
                    </tr>
                    <tbody>
                      <tr v-for="item of ass.items" :key="item.id">
                        <td>{{ item.cbed?.articl || item.product?.articl }}</td>
                        <td>{{ item.cbed?.name || item.product?.name }}</td>
                        <td>{{ item.count_shipments }}</td>
                        <td>{{ item.description }}</td>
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
          <!-- Metalloworking-->
          <tbody v-for="metal of state.metalloworkings" :key="metal">
            <tr
              class="td-row"
              v-if="state.show_metall"
              @click="openWorkers(metal)"
            >
              <td class="center">М{{ metal.number_order }}</td>
              <!-- Номер заказа -->
              <td class="center">{{ metal.date_order }}</td>
              <!-- Дата заказа -->
              <td class="center">Металлообработка</td>
              <!-- Поставщик -->
              <td class="center">{{ metal.date_order }}</td>
              <!-- Номер счета и дата -->
              <td class="center">-</td>
              <!-- Сумма -->
              <td class="center">-</td>
              <!-- Дата прихода -->
              <td>В работе</td>
              <!-- Статус -->
              <td class="center tooltip">
                <!-- Подробнее -->
                <div class="tooltiptext">
                  <table>
                    <tbody>
                      <tr>
                        <th>Артикул</th>
                        <th>Наименование</th>
                        <th>Кол-во</th>
                        <th>Примечание</th>
                      </tr>
                    </tbody>
                    <tbody v-for="item of metal.items" :key="item">
                      <tr>
                        <td>{{ item.detal?.articl }}</td>
                        <td>{{ item.detal?.name }}</td>
                        <td>{{ item.count_shipments }}</td>
                        <td>{{ item.description }}</td>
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
      <div class="btn-control" v-if="state.hasAcess">
        <button class="btn-small btn-add" @click="addOrder">
          Создать заказ
        </button>
      </div>
    </div>
    <AddOrder
      v-if="state.showAddOrder"
      :key="state.AddOrderKey"
      @unmount="unmount_order"
      :order_parametr="state.order_parametr"
    />
    <WorkerModal
      :select_worker_id="state.select_worker_id"
      v-if="state.show_worker && state.select_worker_id"
      :acess="state.hasAcess"
      :key="state.key_worker"
      @unmount_working="unmount_working"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import AddOrder from './AddOrder';
import WorkerModal from '../WorkerModal';
import { eSelectSpan } from '@/js/methods';
import DatePicterRange from '@/UI/DatePicterRange';
import { useProvidersStore } from '@/stores/providers.ts';
import { useAuthStore } from '@/stores/auth.ts';
import { reactive, onMounted, computed, nextTick } from 'vue';
import { useStore } from 'vuex';
import { useMetalworkingStore } from '@/stores/metaloworking.ts';
import { useWorkingStore } from '@/stores/working';

const workingsStore = useWorkingStore();
const store = useStore();
const authStore = useAuthStore();
const providerStore = useProvidersStore();
const metalWorkingStore = useMetalworkingStore();
const state = reactive({
  showAddOrder: false,
  AddOrderKey: random(1, 999),

  detals_order: [],
  span: null,
  order: null,
  order_parametr: null,

  loader: false,

  assembles: [],
  metalloworkings: [],

  show_dev: true,
  show_ass: true,
  show_all: true,
  show_metall: true,

  select_worker_id: null,
  show_worker: false,
  key_worker: random(1, 999),
  arhives: false,
  select_nav: 1,

  middleware_ass: [],
  middleware_metal: [],
  middleware_delivery: [],

  update_mini_nav: 0,
  getAllDeliveries: computed(() => providerStore.getAllDeliveries),
  getMetaloworkings: computed(() => metalWorkingStore.getMetaloworkings),
  getWorkings: computed(() => workingsStore.getWorkings),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'orderingSuppliers',
      true
    )
  )
});

const unmount_order = () => {
  store.dispatch('fetchGetDeliveries');
  state.order_parametr = null;
};

const unmount_working = async _id => {
  if (!_id) return false;
  workingsStore.deleteOneWorkign(_id);
  const works = await workingsStore.fetchOneWorking(_id);
  openWorkers(works);

  sortWorkers();
};

const addOrder = () => {
  state.showAddOrder = true;
  state.AddOrderKey = random(1, 999);

  state.order_parametr = null;
};

const getDetals = order => {
  if (order.delivery_position_list)
    state.detals_order = order.delivery_position_list;
};

const selectOrder = (order, span) => {
  console.log('order material: ', order);
  state.order = order;
  state.span = eSelectSpan(state.span, span);
};

const changeDatePicterRange = val => {
  console.log(val);
};

const filterType = number => {
  state.show_all = false;
  state.show_ass = false;
  state.show_metall = false;
  state.show_dev = false;
  state.select_nav = number;

  // Очищаем временныйе массивы
  workingsStore.filterToSearchWorkings('');
  filterStrAss('');
  filterStrMetall('');

  switch (number) {
    case 1: // Показать все
      state.show_dev = true;
      state.show_all = true;
      break;
    case 2: // Показать от поставщика
      state.show_dev = true;
      break;
    case 3: // Показать от Сборки
      state.show_ass = true;
      break;
    case 4: // Показать от Металлообработки
      state.show_metall = true;
      break;
    case 5: // Получаем архив и заменяем все на Архив
      state.arhives = !state.arhives;

      if (!state.arhives) {
        state.update_mini_nav = 1;
        nextTick(() => (state.update_mini_nav = 0));
        filterType(1);
      } else getArchives();

      break;
  }
};

const getArchives = async () => {
  state.loader = true;
  await workingsStore.fetchAllWorkings(state.arhives);
  sortWorkers();
  state.loader = false;
};

const openWorkers = obj => {
  state.select_worker_id = obj.id;
  state.show_worker = true;
  state.key_worker = random(1, 999);
};

const sortWorkers = () => {
  state.assembles = state.getWorkings.filter(
    el => el?.type && el.type == 'ass' && el.ban == state.arhives
  );
  state.metalloworkings = state.getWorkings.filter(
    el => el?.type && el.type == 'metall' && el.ban == state.arhives
  );
};

const keySearch = str => {
  switch (state.select_nav) {
    case 1: // Показать все
      workingsStore.filterToSearchWorkings(str);
      filterStrAss(str);
      filterStrMetall(str);
      break;
    case 2: // Показать от поставщика
      state.show_dev = true;
      break;
    case 3: // Показать от Сборки
      state.show_ass = true;
      filterStrAss(str);
      break;
    case 4: // Показать от Металлообработки
      filterStrMetall(str);
      state.show_metall = true;
      break;
    case 5: // Получаем архив и заменяем все на Архив
      workingsStore.filterToSearchWorkings(str);
      filterStrAss(str);
      filterStrMetall(str);
      break;
  }
};

const filterStrAss = str => {
  if (!state.middleware_ass.length) state.middleware_ass = state.assembles;

  if (!str) return (state.assembles = state.middleware_ass);

  state.assembles = state.middleware_ass.filter(its => {
    let is_find = false;
    if (!its?.items) return is_find;

    for (const item of its.items) {
      const obj = item?.cbed || item?.product;
      if (!obj) continue;

      const find =
        obj.articl?.slice(0, str.length).toLowerCase() == str.toLowerCase() ||
        obj.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1;

      if (find) is_find = true;
    }

    return is_find;
  });
};

const filterStrMetall = str => {
  if (!state.middleware_metal.length)
    state.middleware_metal = state.metalloworkings;

  if (!str) return (state.metalloworkings = state.middleware_metal);

  state.metalloworkings = state.middleware_metal.filter(its => {
    let is_find = false;
    if (!its?.items) return is_find;

    for (const item of its.items) {
      const obj = item?.detal;
      if (!obj) continue;

      const find =
        obj.articl?.slice(0, str.length).toLowerCase() == str.toLowerCase() ||
        obj.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1;

      if (find) is_find = true;
    }

    return is_find;
  });
};

onMounted(async () => {
  state.loader = true;
  await store.dispatch('fetchGetDeliveries');
  await workingsStore.fetchAllWorkings();

  sortWorkers();

  state.loader = false;
});
</script>

<style scoped>
.tooltiptext {
  margin-top: 40px;
}
</style>
