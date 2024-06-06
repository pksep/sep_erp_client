<template>
  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th :colspan="props.typeWorking === 'metal' ? 14 : 15">
            {{ props.typeWorking === 'metal' ? 'Металлообработка' : 'Сборка' }}
          </th>
        </tr>
        <tr>
          <th>№</th>
          <th>№ Заказа покупателя</th>
          <th v-if="props.typeWorking === 'ass'">Изделие/Сборка</th>
          <th>Артикул</th>
          <th>Наименование</th>
          <th>Дата планируемой отгрузки</th>
          <th>Заказано</th>
          <th>Операции</th>
          <th>Готовность</th>
          <th>Дефицит</th>
          <th>Время изготовления 1шт</th>
          <th>Свое кол-во</th>
          <th>Время изготовления СВОЕГО КОЛ-ВО</th>
          <th>Выбрать исполнителей</th>
          <th @click="selectAllItem" style="cursor: pointer">Выбрать</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, inx) of state.items" :key="item.id">
          <td class="center">{{ inx + 1 }}</td>
          <td class="center">{{ returnNumberOrder(item.entity) }}</td>
          <td class="center" v-if="props.typeWorking === 'ass'">
            {{ item.type_izd === 'cbed' ? 'Сб.' : 'Изд.' }}
          </td>
          <td class="center">{{ item.entity?.articl }}</td>
          <td class="center">{{ item.entity?.name }}</td>
          <td class="center">{{ returnFirstDate(item.entity) }}</td>
          <td class="center">{{ item.kolvo_shipments }}</td>
          <td></td>
          <td class="center"></td>
          <td class="center"></td>
          <td class="center"></td>
          <td class="center"></td>
          <td class="center"></td>
          <td class="center"></td>
          <td class="center">
            <div
              class="center_block checkbox_parent"
              style="border: none; border-bottom: 1px solid #e4e4e4ce"
            >
              <p
                class="checkbox_block"
                @click="e => toggleEntity(item, e.target)"
              ></p>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
    <div class="footer">
      <span>Дата выполнения ПЗ: </span>
      <DatePicterCustom
        :key="dateToFormat(state.due_date)"
        @unmount="changeDatePicter"
        :dateStart="dateToFormat(state.due_date)"
      />
      <button class="btn-small">СМ Все</button>
      <button class="btn-small">СМ. Только Отмеченные</button>
      <button class="btn-small btn-add">Сохранить</button>
    </div>
  </div>
</template>

<script setup>
import { reactive, defineProps } from 'vue';
import DatePicterCustom from '@/UI/DatePicter';
import { dateToTimestampFormat, dateToFormat } from '@/js';

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  typeWorking: {
    type: String
  }
});

const state = reactive({
  items: props.items,
  due_date: dateToTimestampFormat(new Date()),
  selectedEntityes: []
});

const returnFirstDate = entity => {
  if (!entity) return '-';
  const { shipments } = entity;

  return shipments?.length ? dateToFormat(shipments[0].date_shipments) : '-';
};

const returnNumberOrder = entity => {
  if (!entity) return '-';
  const { shipments } = entity;

  return shipments?.length ? shipments[0].number_order : '-';
};

const toggleEntity = (item, e) => {
  e.classList.toggle('checkbox_block_select');

  const findItem = state.selectedEntityes.find(el => el.id === item.id);
  if (findItem) {
    state.selectedEntityes = state.selectedEntityes.filter(
      item => item.id != item.id
    );
  }

  state.selectedEntityes.push(item);
};

const changeDatePicter = date => {
  console.log(date);
};
</script>

<style>
.btn-small {
  margin-left: 5px;
}
.footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}
.footer > div {
  display: flex;
  align-items: center;
}

.table-container {
  position: relative;
  max-height: 500px;
  overflow-y: auto;
}

.table-container table {
  width: 100%;
  border-collapse: collapse;
}

.table-container .footer {
  position: sticky;
  bottom: 0;
  background: white;
  border-top: 1px solid #e4e4e4ce;
  padding: 10px;
  box-shadow: 0 -2px 5px rgba(0, 0, 0, 0.1);
}
</style>
