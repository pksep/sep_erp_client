<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div class="block">
          <p>
            <span>Артикул: </span><strong>{{ izd?.articl }}</strong>
          </p>
          <p>
            <span>Наименование: </span><strong>{{ izd?.name }}</strong>
          </p>
          <p>
            <span>Всего заказано: </span><strong>{{ shipments_kolvo }}</strong>
          </p>
          <p>
            <span>Всего Сделано: </span><strong>{{ create_kolvo }}</strong>
          </p>
        </div>
        <h3 v-if="type">
          {{ worker?.type == 'metall' ? 'Металлообработки' : 'Сборки' }}
        </h3>
        <table>
          <tbody class="fixed_table_85">
            <tr>
              <th>№</th>
              <th>№ Заказа</th>
              <th>Дата Заказа</th>
              <th>Кол-во в задании</th>
              <th>Перенести в архив</th>
            </tr>
          </tbody>
          <tr v-for="(work, inx) of komplect" :key="inx" class="td-row">
            <th class="center">{{ inx + 1 }}</th>
            <td class="center">{{ work?.working?.number_order }}</td>
            <td class="center">{{ work?.working?.date_order }}</td>
            <td class="center">
              <input
                type="number"
                min="1"
                v-model="work.count_shipments"
                @change="e => changeKolShipments(e?.target?.value, inx)"
              />
            </td>
            <td
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
            >
              <p class="checkbox_block_del" @click="delPos(work)"></p>
            </td>
          </tr>
        </table>
      </div>
    </div>
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { mapActions } from 'vuex';
import { showMessage } from '@/js/';
import MixModal from '@/mixins/mixmodal';

export default {
  props: {
    metall: [],
    ass: [],
    izd: null,
    acess: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      komplect: [],
      loader: false,
      shipments_kolvo: 0,
      create_kolvo: 0,
      type: '', // ass || metall
      work: null
    };
  },
  mixins: [MixModal],
  methods: {
    ...mapActions([
      'fetchUpdateWorkerItem',
      'fetchWorkingByObject',
      'fetchWorkingItemDelete'
    ]),
    async delPos(pos) {
      if (!pos?.id || !this.acess) return false;
      this.loader = true;

      const res = await this.fetchWorkingItemDelete(pos.id);

      this.loader = false;
      if (res) {
        this.komplect = this.komplect.filter(el => el.id !== pos.id);
        return showMessage('', 'Заказ склада перенесен в архив', 's');
      } else showMessage('', 'Произошла ошибка', 'e');
    },
    async changeKolShipments(val, inx) {
      if (!this.acess) return false;
      this.loader = true;

      setTimeout(async () => {
        const _id = this.komplect[inx].id;

        if (val < this.komplect[inx]?.count_create)
          return showMessage(
            '',
            'Число не может быть меньше уже созданных',
            'e'
          );

        this.komplect[inx].shipments_kolvo = val;

        const data = {
          count_shipments: Number(val),
          description: this.komplect[inx].description,
          id: _id
        };

        const res = await this.fetchUpdateWorkerItem(data);

        res
          ? showMessage('', 'Успешно', 's')
          : showMessage('', 'Произошла ошибка при изменении', 'e');

        this.loader = false;
      }, 2000);
    }
  },
  async mounted() {
    this.work = null;
    if (this.ass) {
      this.work = this.ass;
      this.type = this.ass.type_izd;
    } else {
      this.work = this.metall;
      this.type = 'metall';
    }

    if (!this.work || !this.izd?.id) return this.destroyModalF();

    this.komplect = await this.fetchWorkingByObject({
      id_object: this.izd.id,
      type_object: this.type
    });

    for (const item of this.komplect) {
      this.shipments_kolvo += item.count_shipments;
      this.create_kolvo += item.count_create;
    }
  }
};
</script>

<style scoped>
table {
  width: 100%;
  margin-bottom: 50px;
}
.block * {
  margin: 3px;
}
input[type='number'] {
  width: 100px;
}
.block {
  display: flex;
  flex-direction: column;
}
.block p {
  display: flex;
  align-items: center;
  font-size: 13px;
}
</style>
