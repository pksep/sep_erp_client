<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Список заказов</h3>
        <p v-if="izd">
          Для
          <strong>Материала:</strong>
          {{ izd?.name }}
        </p>
        <br /><span class="title_block">Заказы покупателей:</span>
        <div class="block">
          <table v-if="shipments.length">
            <tr>
              <th>№ Заказа</th>
              <th>Дата Заказа</th>
              <th>Планируемая дата отгрузки</th>
              <th>Кол-во Изделий на Заказ</th>
            </tr>
            <tr
              v-for="shipment of shipments_arr"
              :key="shipment"
              class="td-row"
              @click="openShipments(shipment.id)"
            >
              <td>{{ shipment.number_order }}</td>
              <td class="center">{{ shipment.date_order }}</td>
              <td class="center">{{ shipment?.date_shipments }}</td>
              <td class="center">{{ shipment.quantity }}</td>
            </tr>
          </table>
          <span v-else>Заказов нет </span>
        </div>
        <div style="margin: 10px">
          <strong>Итого: {{ allKolvo }}</strong>
        </div>
      </div>
    </div>
  </div>
  <ShipmentsModal
    :key="key_modal_shipments"
    v-if="shipments_id"
    :id_shipments="shipments_id"
  />
  <WorkerModal
    :select_worker_id="select_worker_id"
    v-if="select_worker_id"
    :key="key_worker"
    :acess="hasAcess"
  />
</template>
<script>
import { random } from 'lodash';
import WorkerModal from '../WorkerModal';
import MixModal from '@/mixins/mixmodal';
import ShipmentsModal from '@/components/IssueShipment/ShipmentsModal';
import { mapGetters } from 'vuex';

export default {
  props: {
    izd: {},
    shipments: []
  },
  data() {
    return {
      key_modal_shipments: random(1, 999),
      shipments_id: null,

      select_worker_id: null,
      key_worker: random(1, 999),

      shipments_arr: [],
      allKolvo: 0
    };
  },
  components: { ShipmentsModal, WorkerModal },
  computed: {
    ...mapGetters(['hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess(
        'sclad',
        'changeEverything',
        'deficitMaterial',
        true
      );
    }
  },
  mixins: [MixModal],
  methods: {
    openShipments(id) {
      this.key_modal_shipments = random(1, 999);
      this.shipments_id = id;
    },
    openScladShipments(work) {
      if (!work?.id) return false;
      this.select_worker_id = work.id;
      this.key_worker = random(1, 999);
    },
    returnShipmentsKolvo(shipments) {
      for (const item of shipments) {
        if (item.date_shipments) return item.date_shipments;
      }
    }
  },
  async mounted() {
    if (this.shipments.length) {
      this.shipments_arr = this.$props.shipments;
      this.shipments_arr.map(el =>
        isNaN(Number(el?.quantity))
          ? 0
          : (this.allKolvo += Number(el?.quantity))
      );
    }
  }
};
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block input {
  width: 50px;
}
.block * {
  margin: 3px;
}
.block {
  display: flex;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
textarea {
  height: 130px;
}
.title_block {
  margin-top: 10px;
  margin-bottom: 10px;
}
</style>
