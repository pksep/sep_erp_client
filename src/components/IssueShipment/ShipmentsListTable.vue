<template>
  <div>
    <div class="main">
      <div class="main_container">
        <tr>
          <th
            colspan="3"
            class="hide_td"
            @click="show_is = !show_is"
            style="width: 150px; height: 20px"
          >
            {{ show_is ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
          </th>
          <th
            @click="cleanSelectedShipments"
            class="hide_td"
            style="width: 150px; height: 20px"
          >
            Сбросить все фильтры
          </th>
        </tr>
        <div class="scroll_right shipment_container" v-if="show_is">
          <MiniLoader v-if="loader" />
          <table v-else>
            <tbody>
              <tr>
                <th><unicon name="check" fill="royalblue" /></th>
                <th>Заказ покупателя из задач на отгрузку</th>
                <th>Дата отгрузки покупателю</th>
              </tr>
              <tr>
                <th colspan="3">
                  <Search
                    :placeholder="'Поиск по Номеру заказа'"
                    @unmount="keySearch"
                  />
                </th>
              </tr>
              <tr
                v-for="order of getShipments"
                :key="order.number_order"
                class="tooltip"
                @mouseleave="mouseLeave"
              >
                <td>
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block"
                      @click="e => toSetOrders(order, e.target)"
                    ></p>
                  </div>
                </td>
                <td
                  @mouseover="tooltipInfo(order)"
                  @click="openShipments(order.id)"
                  class="td-row"
                >
                  {{ order.number_order }}
                </td>
                <td @click="openShipments(order.id)" class="td-row">
                  {{ order.date_shipments }}
                </td>
              </tr>
              <tr v-if="metalloworing && metalloworing.length">
                <td colspan="3" class="center">
                  <strong> Заказ склада Металообработка </strong>
                </td>
              </tr>
              <tr
                v-for="work of isShowWorkers && getWorkings ? getWorkings : []"
                :key="work.id"
                @click="openScladShipments(work)"
              >
                <td>
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block"
                      @click.stop="e => toSetWorks(work, e.target)"
                    ></p>
                  </div>
                </td>
                <td class="td-row">{{ work.number_order }}</td>
                <td class="td-row">{{ '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <td class="tooltiptext" v-if="miniData">
      <MiniLoader v-if="!shipments_info" />
      <table v-else>
        <tr>
          <th>Изделие</th>
          <th>Поставщик</th>
        </tr>
        <tr>
          <td>{{ shipments_info?.product?.name || 'нет изделия' }}</td>
          <td>{{ shipments_info?.buyer?.name || 'нет поставщика' }}</td>
        </tr>
      </table>
    </td>
    <ShipmentsModal
      :key="key_modal_shipments"
      v-if="ship_id"
      :id_shipments="ship_id"
      @unmount_shpment="unmount_shpment"
    />
    <WorkerModal
      :select_worker_id="select_worker_id"
      v-if="select_worker_id"
      :key="key_worker"
    />
  </div>
</template>
<script>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import ShipmentsModal from './ShipmentsModal';
import { handleScroll } from '@/js/pagination';
import { mapMutations, mapActions, mapGetters } from 'vuex';
import { returnShipmentsDate } from '@/js/operation';
import WorkerModal from '@/components/Sclad/WorkerModal';

export default {
  props: {
    isShowWorkers: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      currentPageShipments: 1,
      isShipmentsScroll: false,
      serchDataShipment: '',

      loader: false,
      span_ship: null,

      key_modal_shipments: random(1, 999),
      ship_id: null,

      varShipment: [],
      show_is: true,
      shipments_info: null,
      miniData: false,

      select_worker_id: null,
      key_worker: random(1, 999)
    };
  },
  components: { ShipmentsModal, WorkerModal },
  computed: {
    ...mapGetters([
      'getShipments',
      'getWorkings',
      'getShipmentsCount',
      'getWorkingsCount'
    ]),
    pathCDN() {
      return PATH_TO_FILE_CDN;
    }
  },
  methods: {
    ...mapActions([
      'fetchAllIzdToShipments',
      'fetchIncludesFolderSh',
      'fetchAllShipmentsAssemblePagination',
      'fetchAllWorkingsPagination'
    ]),
    ...mapMutations([
      'breackFIlterAssembl',
      'breackFIlterMetal',
      'pushAddShipments',
      'clearShipments',
      'clearWorkings'
    ]),
    async unmount_shpment() {
      this.loader = true;
      this.currentPageShipments = 1;
      await this.fetchAllShipmentsAssemblePagination({
        sort: undefined,
        light: true,
        searchString: this.serchDataShipment,
        currentPage: this.currentPageShipments
      });
      this.loader = false;
      this.pushAddShipments(this.varShipment);
    },
    mouseLeave() {
      this.miniData = false;
    },

    async tooltipInfo(order) {
      this.miniData = true;
      this.shipments_info = null;
      setTimeout(async () => {
        if (!this.miniData) return false;
        const res = await this.fetchIncludesFolderSh({
          id: order.id,
          includes: ['product', 'buyer']
        });
        if (res) this.shipments_info = res;
      }, 1000);
    },
    openShipments(id) {
      this.ship_id = id;
      this.key_modal_shipments = random(1, 999);
    },
    async toSetOrders(shipments, e) {
      if (this.span_ship) {
        this.breackFIlterMetal();
        this.breackFIlterAssembl();
      }
      this.span_ship = eSelectSpan(this.span_ship, e, 'checkbox_block_select');
      const res = await this.fetchAllIzdToShipments(shipments.id);
      res.cbed_ids = res.cbeds.map(cbed => {
        if (cbed?.id) {
          return cbed.id;
        }
        return;
      });
      res.detal_ids = res.detals.map(detal => {
        if (detal?.id) {
          return detal.id;
        }
        return;
      });
      res.product_id = res?.product?.id;
      this.$emit('unmount_set', res);
      if (shipments.number_order) await this.keySearch(shipments.number_order);
    },
    toSetWorks(work, e) {
      if (this.span_ship) {
        this.breackFIlterMetal();
        this.breackFIlterAssembl();
      }
      this.span_ship = eSelectSpan(this.span_ship, e, 'checkbox_block_select');
      work.cbed_ids = work.items
        .map(item => {
          if (item?.cbed_id) {
            return item.cbed_id;
          }
          return;
        })
        .filter(Boolean);
      work.detal_ids = work.items
        .map(item => {
          if (item?.detal_id) {
            return item.detal_id;
          }
          return;
        })
        .filter(Boolean);
      work.product_ids = work.items
        .map(item => {
          if (item?.product_id) {
            return item.product_id;
          }
          return;
        })
        .filter(Boolean);
      this.$emit('unmount_set_work', work);
    },

    returnShipmentsKolvo(shipments, znach_return = 1) {
      return returnShipmentsDate(shipments, znach_return);
    },
    clearFilter() {
      if (this.span_ship) {
        this.span_ship.classList.remove('checkbox_block_select');
        this.span_ship = null;
      }

      if (!this.getShipments || !this.getShipments.length) return false;
      this.breackFIlterMetal();
      this.breackFIlterAssembl();
      this.keySearch('');
      this.$emit('clear_sets');
    },
    cleanSelectedShipments() {
      this.clearFilter();
      this.$emit('update_data');
    },
    async keySearch(str) {
      this.loader = true;
      this.serchDataShipment = str;
      this.currentPageShipments = 1;
      this.clearShipments();
      this.clearWorkings();
      await this.fetchAllShipmentsAssemblePagination({
        light: true,
        currentPage: this.currentPageShipments,
        searchString: this.serchDataShipment
      });
      await this.fetchAllWorkingsPagination({
        currentPage: this.currentPageShipments,
        searchString: this.serchDataShipment
      });
      this.loader = false;
    },
    openScladShipments(work) {
      if (!work?.id) return false;
      this.select_worker_id = work.id;
      this.key_worker = random(1, 999);
    },
    async paginationFetch() {
      this.currentPageShipments++;
      const res = await this.fetchAllShipmentsAssemblePagination({
        searchString: this.serchDataShipment,
        light: true,
        currentPage: this.currentPageShipments
      });
      await this.fetchAllWorkingsPagination({
        searchString: this.serchDataShipment,
        currentPage: this.currentPageShipments
      });
      return res;
    },
    changeScrollShipments(parametr) {
      this.isShipmentsScroll = parametr;
    },
    callPagination(event) {
      handleScroll(
        event,
        this.paginationFetch,
        this.getShipmentsCount + this.getWorkingsCount,
        this.getShipments.length + this.getWorkings.length,
        this.changeScrollShipments,
        this.isShipmentsScroll,
        '.shipment_container',
        this.$el
      );
    }
  },
  async mounted() {
    this.loader = true;
    this.varShipment = this.getShipments;
    this.clearShipments();
    this.clearWorkings();
    await this.fetchAllShipmentsAssemblePagination({
      searchString: this.serchDataShipment,
      light: true,
      currentPage: this.currentPageShipments
    });
    await this.fetchAllWorkingsPagination({
      searchString: this.serchDataShipment,
      currentPage: this.currentPageShipments
    });
    const scrollBlock = this.$el.querySelector('.shipment_container');
    scrollBlock.addEventListener('scroll', this.callPagination);
    this.loader = false;
  },
  beforeDestroy() {
    this.serchDataShipment = '';
    this.currentPageShipments = 1;
    this.breackFIlterMetal();
    this.breackFIlterAssembl();
    const scrollBlock = this.$el.querySelector('.shipment_container');
    scrollBlock.removeEventListener('scroll', this.callPagination);
  }
};
</script>

<style scoped>
.main {
  top: 85px;
  position: sticky;
}
.main_container {
  width: 300px;
}
.float_btn {
  position: fixed;
  top: 30px;
}
.botton {
  position: absolute;
}
.scroll_right {
  height: 75vh;
}
.hide_td {
  cursor: pointer;
  font-size: 10px;
  padding: 1px !important;
  user-select: none;
}

.tooltiptext {
  position: fixed;
  top: 100px;
}
</style>
