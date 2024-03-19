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
      :key="update_mini_nav"
      :arrData="[
        'От Поставщика',
        'Только Сборки',
        'Только Металлообработка',
        !arhives ? 'Архив' : 'Не Архив',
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
          <tbody v-for="order of getAllDeliveries" :key="order">
            <tr
              class="td-row"
              v-if="show_dev"
              @click="(e) => selectOrder(order, e.target.parentElement)"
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
                      v-for="pos of detals_order"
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
          <tbody v-for="work of getWorkings" :key="work">
            <tr class="td-row" v-if="show_all" @click="openWorkers(work)">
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
          <tbody v-for="ass of assembles" :key="ass">
            <tr class="td-row" v-if="show_ass" @click="openWorkers(ass)">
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
          <tbody v-for="metal of metalloworkings" :key="metal">
            <tr class="td-row" v-if="show_metall" @click="openWorkers(metal)">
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
      <div
        class="btn-control"
        v-if="
          hasRoleAcess('sclad', 'changeEverything', 'orderingSuppliers', true)
        "
      >
        <button class="btn-small btn-add" @click="addOrder">
          Создать заказ
        </button>
      </div>
    </div>
    <AddOrder
      v-if="showAddOrder"
      :key="AddOrderKey"
      @unmount="unmount_order"
      :order_parametr="order_parametr"
    />
    <WorkerModal
      :select_worker_id="select_worker_id"
      v-if="show_worker && select_worker_id"
      :acess="hasRoleAcess('sclad', 'changeEverything', 'orderingSuppliers', true)"
      :key="key_worker"
      @unmount_working="unmount_working"
    />
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { random } from 'lodash';
import AddOrder from './AddOrder';
import { comparison } from '@/js/';
import WorkerModal from '../WorkerModal';
import { eSelectSpan } from '@/js/methods';
import DatePicterRange from '@/UI/DatePicterRange';
import { mapGetters, mapActions, mapMutations } from 'vuex';

export default {
  data() {
    return {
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
    };
  },
  computed: mapGetters([
    'getAllDeliveries',
    'getAssembles',
    'getMetaloworkings',
    'getWorkings',
    'hasRoleAcess',
  ]),
  components: {
    AddOrder,
    DatePicterRange,
    WorkerModal,
  },
  methods: {
    ...mapActions([
      'fetchGetDeliveries',
      'fetchAssemble',
      'fetchMetaloworking',
      'fetchAllWorkings',
      'fetchOneWorking',
    ]),
    ...mapMutations(['deleteOneWorkign', 'filterToSearchWorkings']),
    unmount_order() {
      this.fetchGetDeliveries();
      this.order_parametr = null;
    },
    async unmount_working(_id) {
      if (!_id) return false;
      this.deleteOneWorkign(_id);
      const works = await this.fetchOneWorking(_id);
      this.openWorkers(works);

      this.sortWorkers();
    },
    addOrder() {
      this.showAddOrder = true;
      this.AddOrderKey = random(1, 999);

      this.order_parametr = null;
    },
    getDetals(order) {
      if (order.delivery_position_list)
        this.detals_order = order.delivery_position_list;
    },
    selectOrder(order, span) {
      console.log('order material: ', order);
      this.order = order;
      this.span = eSelectSpan(this.span, span);
    },
    changeDatePicterRange(val) {
      console.log(val);
    },
    returnShipmentsKolvo(shipments) {
      if (!shipments || shipments.length == 0) return '-';
      let end_date = shipments[0];
      for (const ship1 of shipments) {
        for (const ship2 of shipments) {
          if (comparison(ship1.date_shipments, ship2.date_shipments, '<'))
            end_date = ship1;
        }
      }
      return end_date;
    },
    filterType(number) {
      this.show_all = false;
      this.show_ass = false;
      this.show_metall = false;
      this.show_dev = false;
      this.select_nav = number;

      // Очищаем временныйе массивы
      this.filterToSearchWorkings('');
      this.filterStrAss('');
      this.filterStrMetall('');

      switch (number) {
        case 1: // Показать все
          this.show_dev = true;
          this.show_all = true;
          break;
        case 2: // Показать от поставщика
          this.show_dev = true;
          break;
        case 3: // Показать от Сборки
          this.show_ass = true;
          break;
        case 4: // Показать от Металлообработки
          this.show_metall = true;
          break;
        case 5: // Получаем архив и заменяем все на Архив
          this.arhives = !this.arhives;

          if (!this.arhives) {
            this.update_mini_nav = 1;
            this.$nextTick(() => (this.update_mini_nav = 0));
            this.filterType(1);
          } else this.getArchives();

          break;
      }
    },
    async getArchives() {
      this.loader = true;
      await this.fetchAllWorkings(this.arhives);
      this.sortWorkers();
      this.loader = false;
    },
    openWorkers(obj) {
      this.select_worker_id = obj.id;
      this.show_worker = true;
      this.key_worker = random(1, 999);
    },
    sortWorkers() {
      this.assembles = this.getWorkings.filter(
        (el) => el?.type && el.type == 'ass' && el.ban == this.arhives,
      );
      this.metalloworkings = this.getWorkings.filter(
        (el) => el?.type && el.type == 'metall' && el.ban == this.arhives,
      );
    },
    keySearch(str) {
      switch (this.select_nav) {
        case 1: // Показать все
          this.filterToSearchWorkings(str);
          this.filterStrAss(str);
          this.filterStrMetall(str);
          break;
        case 2: // Показать от поставщика
          this.show_dev = true;
          break;
        case 3: // Показать от Сборки
          this.show_ass = true;
          this.filterStrAss(str);
          break;
        case 4: // Показать от Металлообработки
          this.filterStrMetall(str);
          this.show_metall = true;
          break;
        case 5: // Получаем архив и заменяем все на Архив
          this.filterToSearchWorkings(str);
          this.filterStrAss(str);
          this.filterStrMetall(str);
          break;
      }
    },
    filterStrAss(str) {
      if (!this.middleware_ass.length) this.middleware_ass = this.assembles;

      if (!str) return (this.assembles = this.middleware_ass);

      this.assembles = this.middleware_ass.filter((its) => {
        let is_find = false;
        if (!its?.items) return is_find;

        for (const item of its.items) {
          const obj = item?.cbed || item?.product;
          if (!obj) continue;

          const find =
            obj.articl?.slice(0, str.length).toLowerCase() ==
              str.toLowerCase() ||
            obj.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1;

          if (find) is_find = true;
        }

        return is_find;
      });
    },
    filterStrMetall(str) {
      if (!this.middleware_metal.length)
        this.middleware_metal = this.metalloworkings;

      if (!str) return (this.metalloworkings = this.middleware_metal);

      this.metalloworkings = this.middleware_metal.filter((its) => {
        let is_find = false;
        if (!its?.items) return is_find;

        for (const item of its.items) {
          const obj = item?.detal;
          if (!obj) continue;

          const find =
            obj.articl?.slice(0, str.length).toLowerCase() ==
              str.toLowerCase() ||
            obj.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1;

          if (find) is_find = true;
        }

        return is_find;
      });
    },
  },
  async mounted() {
    this.loader = true;
    await this.fetchGetDeliveries();
    await this.fetchAllWorkings();

    this.sortWorkers();

    this.loader = false;
  },
};
</script>

<style scoped>
.tooltiptext {
  margin-top: 40px;
}
</style>
