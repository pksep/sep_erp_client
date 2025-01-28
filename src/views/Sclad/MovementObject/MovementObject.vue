<template>
  <div>
    <h3>Движение Изделий, Сборок, Деталей</h3>

    <SelectObject @unmount="unmount_select_object" />

    <div class="range_block">
      <DatePicterRange @unmount="changeDatePicterRange" />
    </div>

    <table id="defizd_table" v-if="state.movementObjectsHistory.length">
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
          v-for="(hist, inx) of state.movementObjectsHistory"
          :key="hist.id"
          class="td-row"
          data-testid="MovementObject-TableRow-MovementHistory"
        >
          <td class="center" data-testid="MovementObject-TableCell-Number">
            {{ inx + 1 }}
          </td>
          <td
            class="center"
            data-testid="MovementObject-TableCell-CreationDate"
          >
            {{ new Date(hist.createdAt).toLocaleString('ru-RU') }}
          </td>
          <!--Дата и время создания-->
          <td
            :class="'center ' + (hist.coming ? 'href' : '')"
            @click="openComing(hist)"
            data-testid="MovementObject-TableCell-Incoming"
          >
            {{ hist.coming || 0 }}
          </td>
          <!--Приход-->
          <td class="center" data-testid="MovementObject-TableCell-Outgoing">
            {{ hist.consumption || 0 }}
          </td>
          <!-- Расход-->
          <td class="center" data-testid="MovementObject-TableCell-Balance">
            {{ hist.remainder || 0 }}
          </td>
          <!--Остаток-->
          <td class="center" data-testid="MovementObject-TableCell-Base">
            {{ hist.base }}
          </td>
          <!--Основание-->
        </tr>
      </tbody>
    </table>
    <h3 data-testid="MovementObject-Title-NoMovementHistory" v-else>
      Истории движений не найдены
    </h3>

    <ModalUpComing
      data-testid="MovementObject-ModalUpComing-UpComingModal"
      :key="state.key_up_coming"
      v-if="state.key_up_coming"
      :waybill_id="state.waybill_id"
    />
    <Loader data-testid="MovementObject-Loader-Loading" v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils';
import SelectObject from '@/UI/SelectObject';
import DatePicterRange from '@/UI/DatePicterRange';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing';
import { reactive, computed } from 'vue';
import { useMovementObjectStore } from '@/stores/movement-object';

const movementObjectStore = useMovementObjectStore();
const state = reactive({
  loader: false,

  waybill_id: null,
  key_up_coming: null,
  movementObjectsHistory: computed(
    () => movementObjectStore.movementObjectsHistory
  )
});

const openComing = hist => {
  const { waybill_id } = hist;
  if (!waybill_id) return showMessage('', 'Приход не найден', 'w');

  state.waybill_id = waybill_id;
  state.key_up_coming = random(1, 999);
};

/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const changeDatePicterRange = data => {
  console.log(data);
};

const unmount_select_object = async data => {
  if (!data) return false;
  const { select_type, obj } = data;

  state.loader = true;
  await movementObjectStore.fetchOneObjectHistory({
    type: select_type,
    object_id: obj.id
  });
  state.loader = false;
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
