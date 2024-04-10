<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Список отгрузок</h3>

        <table style="width: 100%">
          <tr>
            <th>№</th>
            <th>Дата</th>
            <th>Кол-во</th>
            <th>ФИО</th>
          </tr>
          <tr v-for="(wb, inx) of waybils" :key="inx">
            <td>{{ inx + 1 }}</td>
            <td class="center">
              {{ new Date(wb.createdAt).toLocaleString('ru-RU') }}
            </td>
            <td class="center">{{ wb.count }}</td>
            <td class="center">-</td>
          </tr>
        </table>
      </div>
    </div>
  </div>
  <Loader v-if="loader" />
</template>
<script>
import { mapActions } from 'vuex';
import MixModal from '@/mixins/mixmodal';

export default {
  props: {
    stock_id: {
      type: Number
    },
    stock_type: {
      type: String
    }
  },
  data() {
    return {
      waybils: []
    };
  },
  mixins: [MixModal],
  methods: {
    ...mapActions(['getWaybillByStockOrder'])
  },
  async mounted() {
    const wbls = await this.getWaybillByStockOrder({
      stock_order_id: this.stock_id,
      stock_type: this.stock_type
    });
    try {
      for (const wb of wbls) {
        const products = wb.product ? JSON.parse(wb.product) : [];
        wb.count = 0;

        for (const pr of products) {
          if (pr.worker_id == this.stock_id) {
            wb.count = pr?.kol || 0;
          }
        }

        this.waybils.push(wb);
      }
    } catch (err) {
      console.error(err);
    }
  }
};
</script>

<style scoped>
textarea {
  height: 130px;
}
table td:first-child {
  text-align: center;
}
</style>
