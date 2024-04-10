<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Список заказов</h3>
        <p v-if="izdels">
          Для
          <strong v-if="izd?.type == 'cbed'">Сборки:</strong>
          <strong v-if="izd?.type == 'detal'">Детали:</strong>
          <strong v-if="izd?.type == 'prod'">Изделия:</strong>
          <strong v-if="izd?.type == 'material'">Материала:</strong>
          {{ izd?.izd?.name }}
        </p>
        Артикул: <strong>{{ izdels?.articl }}</strong> <br /><span
          class="title_block"
          >Заказы покупателей:</span
        >

        <div class="block">
          <table v-if="shipments_arr.length">
            <tr>
              <th>№ Заказа</th>
              <th>Дата Заказа</th>
              <th>Планируемая дата отгрузки</th>
              <th>Кол-во Изделий на Заказ</th>
            </tr>
            <tr
              v-for="shipment of shipments_arr"
              :key="shipment?.id"
              class="td-row"
              @click="openShipments(shipment.id)"
            >
              <td>{{ shipment.number_order }}</td>
              <td class="center">{{ shipment.date_order }}</td>
              <td class="center">{{ shipment?.date_shipments }}</td>
              <td class="center">{{ shipment.kolvoIzd }}</td>
            </tr>
          </table>
          <span v-else>Заказов нет </span>
        </div>
        <div style="margin: 10px">
          <strong>Всего: {{ allKolvo }}</strong>
        </div>

        <div v-if="!only_byer_order">
          <p>Заказы склада:</p>
          <div class="block">
            <table v-if="sclad_arr.length">
              <tr>
                <th>№ Заказа</th>
                <th>Дата Заказа</th>
                <th>Планируемая дата отгрузки</th>
                <th>Кол-во Изделий на Заказ</th>
                <th>Отгружено по заказу</th>
              </tr>
              <tr
                v-for="work of sclad_arr"
                :key="work.id"
                @click="openScladShipments(work)"
                class="td-row"
              >
                <td>{{ work?.working?.number_order + '_' + work.id }}</td>
                <td class="center">{{ work?.working?.date_order }}</td>
                <td class="center">
                  {{
                    returnShipmentsKolvo(shipments_arr) ||
                    work?.working?.date_shipments
                  }}
                </td>
                <td class="center">{{ work.count_shipments }}</td>
                <td class="center">{{ work.count_create }}</td>
              </tr>
            </table>
            <span v-else>Заказов нет </span>
          </div>
          <div style="margin: 10px">
            <p>
              <strong>Итого по заказам: {{ allKolvoSclad }}</strong>
            </p>
            <p>
              <strong>Осталось сделать: {{ allKolvoLeftToDo }}</strong>
            </p>
          </div>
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
    :acess="acess"
  />
</template>
<script>
import { random } from 'lodash';
import { mapActions } from 'vuex';
import WorkerModal from './WorkerModal';
import MixModal from '@/mixins/mixmodal';
import MixShimentsForIzd from '@/mixins/shipments_for_izd';
import ShipmentsModal from '@/components/IssueShipment/ShipmentsModal';

export default {
  props: {
    izd: {},
    only_byer_order: {
      type: Boolean,
      default: false
    },
    acess: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      key_modal_shipments: random(1, 999),
      shipments_id: null,

      select_worker_id: null,
      key_worker: random(1, 999),

      izdels: null
    };
  },
  components: { ShipmentsModal, WorkerModal },
  mixins: [MixModal, MixShimentsForIzd],
  methods: {
    ...mapActions([
      'fetchIncludesDetal',
      'fetchIncludesProduct',
      'getOneCbEdField'
    ]),
    openShipments(id) {
      this.key_modal_shipments = random(1, 999);
      this.shipments_id = id;
    },
    openScladShipments(work) {
      if (!work?.working?.id) return false;
      this.select_worker_id = work.working.id;
      this.key_worker = random(1, 999);
    },
    returnShipmentsKolvo(shipments) {
      for (const item of shipments) {
        if (item.date_shipments) return item.date_shipments;
      }
    }
  },
  async mounted() {
    const { type } = this.izd;
    this.izdels = this.izd?.izd;

    let WI = [];
    switch (type) {
      case 'detal':
        {
          const { shipments, working_items } = await this.fetchIncludesDetal({
            id: this.izdels?.id,
            includes: ['shipments', 'working_items']
          });
          WI = working_items || [];
          this.shipments_arr = shipments || [];
        }
        break;
      case 'cbed':
        {
          const { shipments } = await this.getOneCbEdField({
            id: this.izdels?.id,
            fields: 'shipments'
          });
          const { working_items } = await this.getOneCbEdField({
            id: this.izdels?.id,
            fields: 'working_items'
          });
          WI = working_items || [];
          this.shipments_arr = shipments || [];
        }
        break;
      case 'prod':
        {
          const { shipments, working_items } = await this.fetchIncludesProduct({
            id: this.izdels?.id,
            includes: ['shipments', 'working_items']
          });
          WI = working_items || [];
          this.shipments_arr = shipments || [];
        }
        break;
      default:
        return this.destroyModalF();
    }

    this.counAllKolvoIzd(this.izd);
    this.sortedShipmentsAndWorkings(this.izd, WI);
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
