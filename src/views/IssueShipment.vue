<template>
  <div>
    <h3>Задачи на отгрузку</h3>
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
    <div>
      <Pagination
        :len="count_pagination"
        style="margin-top: 10px"
        @unmount="unmount_pagination"
      />
      <div style="width: fit-content">
        <TableShipments
          :is_print="is_print"
          :shipmentsArr="getShipments"
          v-if="!loader"
          :key="new_request_for_table"
          :pagination_offset="val_change_offset"
          @unmount="unmount_table_shipments"
          @unmount_search="unmount_table_search"
        />
      </div>
    </div>

    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_80p">
        <button
          class="btn-small btn-del"
          @click="() => (promtKeys = random(1, 999))"
          v-if="
            getRoleAccesses.accesses.issueShipments.changeEverything ||
            getRoleAccesses.accesses.issueShipments.changeYour
          "
        >
          В Архив
        </button>
        <button class="btn-small" @click="printPage">Печать</button>
        <button class="btn-small" @click="clearFiltersF">
          Сбросить все фильтры
        </button>
        <button
          class="btn-small"
          @click="edit"
          v-if="
            getRoleAccesses.accesses.issueShipments.changeEverything ||
            getRoleAccesses.accesses.issueShipments.changeYour
          "
        >
          Изменить
        </button>
        <button
          class="btn-small btn-add"
          @click="$router.push(`/addorder/false/false/${0}`)"
          v-if="
            getRoleAccesses.accesses.issueShipments.changeEverything ||
            getRoleAccesses.accesses.issueShipments.changeYour
          "
        >
          Создать заказ
        </button>
      </div>
    </div>
    <PromptMiniModal
      v-if="promtKeys"
      :text="'Перенести в архив?'"
      :key="promtKeys"
      @unmount="unmount_promt"
    />
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import DatePicterRange from '@/UI/DatePicterRange';
import PromptMiniModal from '@/UI/PromptMiniModal';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import SortBuyer from '@/components/IssueShipment/SortBuyer';
import SortStatus from '@/components/IssueShipment/SortStatus';
import TableShipments from '@/components/IssueShipment/TableKomplect';

export default {
  data() {
    return {
      selectShipments: null,
      tr: null,
      sort_buyer_key: 0,
      is_print: false,
      status_sort_key: 0,
      promtKeys: null,
      random: random,

      count_pagination: 0,
      new_request_for_table: 0,
      key_data_pickter: 0,
      range: null,
      val_sort_status: 'Просрочено,Заказано',
      val_change_offset: 0,
      val_sort_buyer_id: 0,
      val_search_str: null,

      loader: false,
    };
  },
  computed: mapGetters(['getShipments', 'getRoleAccesses']),
  components: {
    DatePicterRange,
    TableShipments,
    SortStatus,
    PromptMiniModal,
    SortBuyer,
  },
  methods: {
    ...mapActions([
      'fetchAllShipmentsPagination',
      'fetchDeleteShipments',
      'fetchShipmentsStatusCount',
    ]),
    ...mapMutations(['clearFilters']),
    unmount_table_shipments(select_shipemnts) {
      if (!select_shipemnts) return false;
      this.selectShipments = select_shipemnts;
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
    async unmount_promt(result) {
      this.promtKeys = null;
      this.loader = true;
      if (result) await this.archive();
      this.loader = false;
    },
    async unmount_sort_status(val) {
      this.val_sort_status = val;
      await this.updateData();
    },
    async unmount_sort_buyer(num) {
      this.val_sort_buyer_id = num;
      await this.updateData();
    },
    async unmount_datepicter_range(range) {
      this.key_data_pickter = random(1, 999);
      this.range = range;

      await this.updateData();
    },
    async unmount_table_search(str) {
      this.val_search_str = str ? str : null;
      await this.updateData();
    },
    async clearFiltersF() {
      this.loader = true;
      this.sort_buyer_key = random(1, 999);

      this.clearFilters();
      await this.fetchAllShipmentsPagination(0);
      this.new_request_for_table = random(1, 999);
      this.status_sort_key = random(1, 999);

      this.loader = false;
    },
    printPage() {
      this.is_print = true;
      setTimeout(() => (this.is_print = false));
    },
    async archive() {
      if (!this.selectShipments) return showMessage('', 'Выберите задачу', 'w');
      this.loader = true;
      await this.fetchDeleteShipments(this.selectShipments.id);
      this.loader = false;
    },
    edit() {
      if (!this.selectShipments) return showMessage('', 'Выберите задачу', 'w');
      this.$router.push({
        path: `/addorder/true/false/${this.selectShipments.id}`,
      });
    },
    async updateData() {
      this.loader = true;

      this.count_pagination = await this.fetchShipmentsStatusCount({
        status: this.val_sort_status,
        date_range: this.range,
        buyer_id: this.val_sort_buyer_id,
        search_str: this.val_search_str,
      });

      await this.fetchAllShipmentsPagination({
        offset: this.val_change_offset,
        status: this.val_sort_status,
        date_range: this.range,
        buyer_id: this.val_sort_buyer_id,
        search_str: this.val_search_str,
      });

      this.loader = false;
    },
  },
  async mounted() {
    this.loader = true;

    await this.updateData();

    this.status_sort_key = random(1, 999);
    this.new_request_for_table = random(1, 999);
    this.key_data_pickter = random(1, 999);

    this.loader = false;
  },
};
</script>

<style scoped>
.osob {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
}
.osob * {
  margin: 0px;
}
</style>
