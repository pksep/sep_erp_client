<template>
  <div class="right-menu-modal informat">
    <div :class='destroyModalLeft' @click="destroyModalF('unmount')"></div>
    <div :class='destroyModalRight'>
      <div :style="hiddens" > 

        <h3>Скомплектованные наборы</h3>
        <table v-if="kits.length" style="width: 100%;">
          <thead class="fixed_table">
            <th tyle='cursor: pointer;'>
              <unicon name="check" fill="royalblue" width='20' />
            </th> 
            <th>№</th>
            <th>Номер заказа</th>
            <th>Собрано</th>
            <th>Отгружено по набору</th>
            <th>Сотрудник</th>
            <th>Кол-во на отгрузку</th>
          </thead>
          <tr v-for="(item, inx) in kits" :key="inx">
            <td
              class='center_block checkbox_parent'
              style='border: none; border-bottom: 1px solid #e4e4e4ce'>
              <p
                class="checkbox_block"
                @click='e => toggleKits(item, e.target)'
              ></p>
            </td>
            <td class="center">{{ inx + 1 }}</td>
            <td class="center">{{ item.number_order }}</td>
            <td class="center">{{ item.kolvo_collected }}</td>
            <td class="center">{{ item.quantity_received }}</td>
            <td class="center">{{ item.user }}</td>
            <td class="center">
              {{ item.count_to_received }} из
              {{ item.kolvo_collected - item.quantity_received }}
              <br />
              <input
                :disabled="isDisabled(item)"
                type="number"
                :max="item.kolvo_collected - item.quantity_received"
                :min="1"
                v-model='item.count_to_received'
              />
            </td>
          </tr>
          <tr>
            <th
              colspan="8"
              style="text-align: start;">
            Итого: {{ maxSelectReceived() }}
          </th>
          </tr>
        </table>
        <p v-else>Скомплектованные наборы отсутствуют</p>
        <div class="btn-control out-btn-control wh_20p">
          <button
            class="btn-status"
            @click="destroyModalF('unmount')">Отменить</button>
          <button
            class="btn-status btn-black"
            @click="push">Выбрать</button>
        </div>
      </div>
    </div>
  </div>
  <Loader v-if="loader" />
</template>
<script>
import { mapActions } from 'vuex';
import { showMessage } from '@/js';
import MixModal from '@/mixins/mixmodal';
import { moreMinusNum } from '../../../js/methods';

export default {
  props: {
    assemblyId: {
      type: Number
    }
  },
  data() {
    return {
      loader: false,
      kits: [],
      selectKits: [],
      span_ship: null,
    }
  },
  components: {
  },
  mixins: [MixModal],
  methods: {
    ...mapActions([
      'fetchAssembleKitByAssId',
      'getAllUsers'
    ]),
    toggleKits(item, e) {
      if (e.classList)
        e.classList.toggle('checkbox_block_select');


      const findKit = this.selectKits.find(el => el.id === item.id);
      if (findKit) {
        findKit.count_to_received = 0;
        this.selectKits = this.selectKits.filter(el => el.id !== item.id);
      } else {
        item.count_to_received = moreMinusNum(item.kolvo_collected - item.quantity_received);
        this.selectKits.push(item);
      }
    },
    push() {
      this.$emit('unmount', this.selectKits);
      this.exit();
    },
    exit(message = '') {
      this.loader = false;
      showMessage('', message, 'i');
      this.destroyModalF();
    },
    maxSelectReceived() {
      return this.kits.reduce((acc, cur) => acc + cur.count_to_received, 0);
    },
    isDisabled(kit) {
      return this.selectKits.find(el => el.id === kit.id) ? false : true;
    }
  },
  async mounted() {
    if (!this.assemblyId)
      return this.exit('Ошибка в передаче ID сборки');

    this.loader = true;
    const result = await this.fetchAssembleKitByAssId(this.assemblyId);
    if (!result) return this.exit('Произошла ошибка при получении наборов');

    const sorted = result.filter(el => !el.ban);

    const users = await this.getAllUsers({
      light: true,
      checked_caсhе: true
    });
    if (users) {
      for (const kit of sorted) {
        kit.count_to_received = 0;
        kit.user = 'Неизвестен';

        for (const item of users) {
          if (item.id === kit?.responsible_id) {
            kit.user = item.login;
          }
        }

        this.kits.push(kit);
      }
    }
    this.loader = false;
  },
}
</script>