<template>
  <div>
    <h3>15. Стоимость норма-часа</h3>
    <div class="cont">
      <table>
        <tr>
          <th class="width-350">Наименование</th>
          <th>Ед.</th>
          <th>Значение</th>
        </tr>
        <tr class="td-row" v-if="norm_hours">
          <td>Стоимость норма-часа</td>
          <td>руб.</td>
          <td>
            <input
              style="width: 100px"
              type="number"
              min="1"
              v-model="norm_hours.value"
            />
          </td>
        </tr>
      </table>
      <div class="btn-control" style="margin-top: 10px">
        <button
          class="btn-small btn-add"
          @click="update"
          v-if="
            getRoleAccesses.accesses.settings.childrens.normHours
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.normHours.changeYour
          "
        >
          Сохранить
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from 'vuex';
import { showMessage } from '@/js/';

export default {
  data() {
    return {
      norm_hours: null,
    };
  },
  computed: mapGetters(['getRoleAccesses', 'getNormHours']),
  methods: {
    ...mapActions(['fetchUpdateNormHours', 'fetchGetNormHourse']),
    async update() {
      const res = await this.fetchUpdateNormHours(this.norm_hours);

      if (res) showMessage('', 'Значение успешно обновлено', 's');
      else showMessage('', 'Произошла ошибка при обновлении значения', 'e');
    },
  },
  async mounted() {
    await this.fetchGetNormHourse();
    this.norm_hours = this.getNormHours;
    console.log('norm_hours: mounted: ', this.norm_hours);
  },
};
</script>
