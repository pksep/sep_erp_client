<template>
  <div>
    <h3>Движение Изделий, Сборок, Деталей</h3>

    <SelectObject @unmount="unmount_select_object" />

    <div class="range_block">
      <DatePicterRange @unmount="changeDatePicterRange" />
    </div>

    <table id="defizd_table" v-if="movementObjectsHistory.length">
      <tbody class="fixed_table_85">
        <tr>
          <th>№</th>
          <th>Дата и время создания</th>
          <th>Приход</th>
          <th>Расход</th>
          <th>Остаток</th>
          <th>Основание</th>
        </tr>
      </tbody>
      <tbody>
        <tr
          v-for="(hist, inx) of movementObjectsHistory"
          :key="hist.id"
          class="td-row"
        >
          <td class="center">{{ inx + 1 }}</td>
          <td class="center">
            {{ new Date(hist.createdAt).toLocaleString('ru-RU') }}
          </td>
          <td
            :class="'center ' + (hist.coming ? 'href' : '')"
            @click="openComing(hist)"
          >
            {{ hist.coming || 0 }}
          </td>
          <td class="center">{{ hist.consumption || 0 }}</td>
          <td class="center">{{ hist.remainder || 0 }}</td>
          <td class="center">{{ hist.base }}</td>
        </tr>
      </tbody>
    </table>
    <h3 v-else>Истории движений не найдены</h3>

    <UpdateComingModal
      :key="key_up_coming"
      v-if="key_up_coming"
      :waybill_id="waybill_id"
    />
    <Loader v-if="loader" />
  </div>
</template>

<script>
import { random } from 'lodash';
import { showMessage } from '../../../js';
import { mapActions, mapGetters } from 'vuex';
import SelectObject from '@/UI/SelectObject';
import DatePicterRange from '@/UI/DatePicterRange';
import UpdateComingModal from '@/components/Sclad/ComingToSclad/UpComingModal';

export default {
  data() {
    return {
      loader: false,

      waybill_id: null,
      key_up_coming: null
    };
  },
  components: {
    UpdateComingModal,
    DatePicterRange,
    SelectObject
  },
  computed: mapGetters(['movementObjectsHistory']),
  methods: {
    ...mapActions(['fetchOneObjectHistory', 'fetchComingByHistory']),
    openComing(hist) {
      const { waybill_id } = hist;
      if (!waybill_id) return showMessage('', 'Приход не найден', 'w');

      this.waybill_id = waybill_id;
      this.key_up_coming = random(1, 999);
    },
    async unmount_select_object(data) {
      if (!data) return false;
      const { select_type, obj } = data;

      this.loader = true;
      await this.fetchOneObjectHistory({
        type: select_type,
        object_id: obj.id
      });
      this.loader = false;
    }
  }
};
</script>

<style scoped>
#defizd_table {
  width: 700;
}
.range_block {
  margin-top: 20px;
  margin-bottom: 20px;
}
</style>
