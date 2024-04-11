<template>
  <div>
    <h3>Склад: Задачи на отгрузку</h3>
    <div>
      <div class="block header_block">
        <DatePicterRange
          @unmount="unmount_datepicter_range"
          v-if="key_data_pickter"
          :set_ranges="range"
        />
        <strong style="margin-left: 10px">Фильтр по статусу: </strong>
        <SortStatus :key="status_sort_key" @unmount="unmount_sort_status" />
        <SortBuyer :key="sort_buyer_key" @unmount="unmount_sort_buyer" />
      </div>
    </div>
    <div>
      <Pagination
        :len="count_pagination"
        style="margin-top: 10px"
        @unmount="unmount_pagination"
      />
      <div style="width: fit-content">
        <TableShipmentsSclad
          :is_print="is_print"
          :key="new_request_for_table"
          :shipmentsArr="getShipments"
          :shipment_sclad="true"
          @unmount_sh_complit="unmount_sh_complit"
          @unmount="unmount_table_shipments"
          @unmount_search="unmount_table_search"
        />
      </div>
      <div class="container__out-btn-control">
        <div class="btn-control out-btn-control wh_70p">
          <button class="btn-small" @click="printPage">Печать</button>
          <button class="btn-small" @click="clearFiltersF">
            Сбросить все фильтры
          </button>
          <button
            v-if="hasAcess"
            class="btn-small btn-add"
            @click="openShipment"
          >
            Отгрузить
          </button>
        </div>
      </div>
    </div>
    <Shipment
      v-if="showShipmentModal && select_shipments"
      :key="shipmentKey"
      :is_change_komplit="true"
      :shipments_id="select_shipments.id"
      @unmount="unmount_sh_complit"
    />
    <Loader v-if="loader" />
  </div>
</template>

<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import Shipment from './ShComlitModal';
import DatePicterRange from '@/UI/DatePicterRange';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import SortBuyer from '@/components/IssueShipment/SortBuyer';
import SortStatus from '@/components/IssueShipment/SortStatus';
import TableShipmentsSclad from '@/components/IssueShipment/TableComplectSclad';

export default {
  data() {
    return {
      showShipmentModal: false,
      shipmentKey: random(1, 999),
      select_shipments: null,
      loader: false,

      tr: null,
      is_print: false,
      sort_buyer_key: random(1, 999),
      status_sort_key: random(1, 999),
      status: '',

      key_data_pickter: 0,
      range: null,

      count_pagination: 0,
      val_change_offset: 0,
      val_sort_buyer_id: 0,
      val_sort_status: 'Просрочено,Заказано',
      val_search_str: null,
      new_request_for_table: 0
    };
  },
  components: {
    DatePicterRange,
    Shipment,
    TableShipmentsSclad,
    SortStatus,
    SortBuyer
  },
  computed: {
    ...mapGetters(['getShipments', 'hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess(
        'sclad',
        'changeEverything',
        'shippingTasks',
        true
      );
    }
  },
  methods: {
    ...mapActions(['fetchAllShipmentsPagination', 'fetchShipmentsStatusCount']),
    ...mapMutations(['clearFilters']),

    unmount_table_shipments(sh) {
      this.select_shipments = sh;
    },
    async unmount_datepicter_range(range) {
      this.key_data_pickter = random(1, 999);
      this.range = range;

      await this.updateData();
    },
    async unmount_sort_status(val) {
      this.val_sort_status = val;
      await this.updateData();
    },
    async unmount_sort_buyer(num) {
      this.val_sort_buyer_id = num;
      await this.updateData();
    },
    async unmount_table_search(str) {
      this.val_search_str = str ? str : null;
      await this.updateData();
    },
    async unmount_pagination(el) {
      this.loader = true;

      this.val_change_offset = el;
      await this.updateData();

      this.status_sort_key = random(1, 999);
      this.new_request_for_table = random(1, 999);
      this.key_data_pickter = random(1, 999);

      this.loader = false;
    },
    openShipment() {
      if (!this.select_shipments || !this.select_shipments.id)
        return showMessage('', 'Для начала выберите задачу', 'w');

      this.showShipmentModal = true;
      this.shipmentKey = random(1, 999);
    },
    printPage() {
      this.is_print = true;
      setTimeout(() => (this.is_print = false));
    },
    async unmount_sh_complit(result = false) {
      if (!result) return false;

      this.loader = true;
      await this.updateData();
      this.status = 'Отгружено';
      this.status_sort_key = random(1, 999);
      this.loader = false;
    },
    async clearFiltersF() {
      this.sort_buyer_key = random(1, 999);
      this.clearFilters();
      await this.unmount_sh_complit();
    },
    async updateData() {
      this.loader = true;

      this.count_pagination = await this.fetchShipmentsStatusCount({
        status: this.val_sort_status,
        date_range: this.range,
        buyer_id: this.val_sort_buyer_id,
        search_str: this.val_search_str
      });

      await this.fetchAllShipmentsPagination({
        offset: this.val_change_offset,
        status: this.val_sort_status,
        date_range: this.range,
        buyer_id: this.val_sort_buyer_id,
        search_str: this.val_search_str
      });

      this.loader = false;
    }
  },
  async mounted() {
    this.loader = true;

    await this.updateData();

    this.status_sort_key = random(1, 999);
    this.key_data_pickter = random(1, 999);
    this.new_request_for_table = random(1, 999);
    this.loader = false;
  }
};
</script>

<style scoped>
.komplect_p {
  margin: 0px;
  display: flex;
  justify-content: space-between;
}
.komplect_p span {
  border-bottom: 1px solid #d3d3d3;
  border-left: 1px solid #d3d3d3;
}
.komplect_td {
  padding: 0px !important;
}
.kol {
  width: 30px;
  justify-content: center;
  align-items: center;
  display: flex;
}
.prod_name {
  width: 100px;
  height: fit-content;
  text-align: start;
}
</style>
