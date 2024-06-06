<template>
  <div>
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
        <tr v-for="(item, inx) of state.items" :key="item.id">
          <td class="center">{{ inx + 1 }}</td>
          <td class="center"></td>
          <!-- Заказ покупателя -->
          <td class="center" v-if="props.typeWorking === 'ass'"></td>
          <!-- Изделие/Сборка -->
          <td class="center"></td>
          <!-- Артикул -->
          <td class="center"></td>
          <!-- Наименование -->
          <td class="center"></td>
          <!-- Дата планируемой отгрузки -->
          <td class="center"></td>
          <!-- Заказано -->
          <td class="center"></td>
          <!-- Операции -->
          <td class="center"></td>
          <!-- Готовность -->
          <td class="center"></td>
          <!-- Дефицит -->
          <td class="center"></td>
          <!-- Время изготовления 1шт -->
          <td class="center"></td>
          <!-- Свое кол-во -->
          <td class="center"></td>
          <!-- Время изготовления СВОЕГО КОЛ-ВО -->
          <td class="center"></td>
          <!-- Выбрать исполнителей -->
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
      </thead>
      <tr>
        <td colspan="14">
          <div class="footer">
            <div>
              <span>Дата выполнения ПЗ: </span>
              <DatePicterCustom
                :key="dateToFormat(state.due_date)"
                @unmount="changeDatePicter"
                :dateStart="dateToFormat(state.due_date)"
              />
            </div>
            <button class="btn-small">СМ Все</button>
            <button class="btn-small">СМ. Только Отмеченные</button>
            <button class="btn-small btn-add">Сохранить</button>
          </div>
        </td>
      </tr>
    </table>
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
</style>
