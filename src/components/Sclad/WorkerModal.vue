<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Заказ</h3>
        <div class="block">
          <p class="tooltip">
            <span
              >Дата заказа:
              <span style="font-weight: bold">{{ date_order }}</span>
            </span>
          </p>
          <p class="tooltip">
            <span
              >№ Заказа:
              <span style="font-weight: bold">{{ number_order }}</span>
            </span>
          </p>
          <p>
            <span> Дата план отгрузки: </span>
            <span style="font-weight: bold"> {{ date_shipments || '-' }} </span>
          </p>
        </div>
        <div>
          <h3>Примечание</h3>
          <textarea maxlength="250" v-model="description"></textarea>
        </div>
        <div>
          <h3>
            Комплектация ({{
              worker?.type == 'metall' ? 'Металлообработки' : 'Сборки'
            }})
          </h3>
          <table>
            <tbody class="fixed_table_85">
              <tr>
                <th>№ Заказа</th>
                <th>Артикул</th>
                <th>Наименование</th>
                <th>Кол-во в задании</th>
                <th>Кол-во сделанных</th>
                <th>В архив</th>
              </tr>
            </tbody>
            <tr>
              <th colspan="6">
                <Search
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                  @unmount="keySearch"
                />
              </th>
            </tr>
            <tr
              v-for="item of komplect"
              :key="item.id"
              class="td-row"
              @dblclick="editWorksType(item)"
            >
              <td class="center">{{ number_order + '_' + item.id }}</td>
              <td v-if="item.detal">{{ item.detal?.articl }}</td>
              <td v-if="item.cbed">{{ item.cbed?.articl }}</td>
              <td v-if="item.product">{{ item.product?.articl }}</td>
              <td v-if="item.detal">{{ item.detal?.name }}</td>
              <td v-if="item.cbed">{{ item.cbed?.name }}</td>
              <td v-if="item.product">{{ item.product?.name }}</td>
              <td class="center">{{ item.count_shipments }}</td>
              <td class="center">{{ item.count_create }}</td>
              <td
                class="checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
              >
                <p class="checkbox_block_del" @click="delPos(item)"></p>
              </td>
            </tr>
          </table>
        </div>
        <div class="container__out-btn-control">
          <div
            class="btn-control out-btn-control wh_20p"
            v-if="acess && type_open != 'read'"
          >
            <button class="btn-status" @click="destroyModalF">Отмена</button>
            <button class="btn-status btn-black" @click="archeves">
              {{ worker?.ban ? 'Вернуть из Архива' : 'В Архив' }}
            </button>
          </div>
        </div>
      </div>
    </div>
    <TreatmentEdit
      v-if="treatment"
      :type_treatment="type_treatment"
      :treatment="treatment"
      :key="treatment_key"
      @unmount_treatment="unmount_treatment"
    />
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import MixModal from '../../mixins/mixmodal';
import { mapActions, mapMutations } from 'vuex';
import TreatmentEdit from '@/components/Sclad/EditTreatment';

export default {
  props: {
    select_worker_id: {
      type: Number
    },
    type_open: {
      type: String
    },
    acess: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      date_order: '',
      number_order: '',
      description: '',
      date_shipments: '',

      komplect: [],
      middeware_komplect: [],
      worker: null,

      type_treatment: null,
      treatment: null,
      treatment_key: random(1, 999),
      loader: false
    };
  },

  mixins: [MixModal],
  components: { TreatmentEdit },
  methods: {
    ...mapActions([
      'fetchBannedWorkers',
      'fetchWorkingItemDelete',
      'fetchOneWorking'
    ]),
    ...mapMutations(['deleteOneWorkign']),
    unmount_treatment() {
      this.$emit('unmount_working', this.select_worker_id);
      this.treatment = null;
      this.type_treatment = null;
    },
    async delPos(pos) {
      if (this.acess) {
        const res = await this.fetchWorkingItemDelete(pos.id);
        if (res) {
          this.komplect = this.komplect.filter(el => el.id !== pos.id);
          return showMessage('', 'Металлообработка перенесана в архив', 's');
        } else showMessage('', 'Произошла ошибка', 'e');
      } else {
        showMessage('', 'Нет доступа на перенос в архив', 'e');
      }
    },
    editWorksType(work) {
      this.treatment = work;
      this.type_treatment = work.type;
      this.treatment_key = random(1, 999);
    },
    init() {
      this.date_order = this.worker.date_order;
      this.number_order = this.worker.number_order;
      this.description = this.worker.description;
      this.date_shipments = this.worker.date_shipments;

      this.komplect = this.worker.items;
    },
    async archeves() {
      this.loader = true;
      if (!this.worker.id) return false;

      const res = await this.fetchBannedWorkers(this.worker.id);
      if (!res) return showMessage('', 'Произошла ошибка...', 'e');
      if (!this.worker.ban) await this.deleteOneWorkign(this.worker.id);
      this.loader = false;

      this.$emit('unmount_working', this.worker.id);
    },
    keySearch(str) {
      if (!str) this.komplect = this.middeware_komplect;
      if (this.middeware_komplect.length == 0)
        this.middeware_komplect = this.komplect;

      this.komplect = this.middeware_komplect.filter(work => {
        let izd = null;

        if (work.type == 'detal') {
          izd = work.detal;
        } else if (work.type == 'cbed') {
          izd = work.cbed;
        } else izd = work.product;

        if (!izd) return false;

        return (
          izd.articl.slice(0, str.length).toLowerCase() == str.toLowerCase() ||
          izd.name.toLowerCase().indexOf(str.toLowerCase(), 0) != -1
        );
      });
    }
  },
  async mounted() {
    if (!this.select_worker_id) return this.destroyModalF();

    this.loader = true;
    const res = await this.fetchOneWorking(this.select_worker_id);
    this.loader = false;

    if (!res) return this.destroyModalF();
    this.worker = res;

    console.log('res: ', res);
    this.init();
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
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40%;
}
.left-block-modal {
  width: 60%;
  animation: width-right 1s 1 ease;
}
</style>
