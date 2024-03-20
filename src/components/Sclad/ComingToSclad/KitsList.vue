<template>
  <div class="right-menu-modal informat">
    <div :class='destroyModalLeft' @click="destroyModalF('unmount')"></div>
    <div :class='destroyModalRight'>
      <div :style="hiddens" > 

        <h3>Скомплектованные наборы</h3>
        <table v-if="kits.length" style="width: 100%;">
          <thead class="fixed_table">
            <th
              style='cursor: pointer;'
              @click='allItemsAdd("provider", product)'>
              <unicon name="check" fill="royalblue" width='20' />
            </th> 
            <th>№</th>
            <th>Номер заказа</th>
            <th>Собрано</th>
            <th>Сотрудник</th>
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
            <td class="center">{{ item?.number_order }}</td>
            <td class="center">{{ item?.kolvo_collected }}</td>
            <td class="center">{{ item?.user }}</td>
          </tr>
        </table>
        <p v-else>Скомплектованные наборы отсутствуют</p>
        <div class="btn-control out-btn-control">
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
import { eSelectSpan } from '@/js/methods';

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
      this.span_ship = eSelectSpan(this.span_ship, e, 'checkbox_block_select');
      this.selectKits = this.selectKits.filter(el => el.id !== item.id);
      this.selectKits.push(item);
    },
    push() {
      this.$emit('unmount', this.selectKits);
      this.exit();
    },
    exit(message = '') {
      this.loader = false;
      showMessage('', message, 'i');
      this.destroyModalF();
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