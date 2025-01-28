<template>
  <div data-testid="ScladTrash-Div-Container">
    <h3 data-testid="ScladTrash-Heading-Title">ScladTrash-Heading-Title</h3>
    <div data-testid="ScladTrash-Div-DatePicterContainer">
      <div class="block header_block" data-testid="ScladTrash-Div-HeaderBlock">
        <DatePicterRange
          @unmount="changeDatePicterRange"
          data-testid="ScladTrash-DatePicterRange"
        />
      </div>
    </div>

    <div data-testid="ScladTrash-Div-TableContainer">
      <div class="scroll-table" data-testid="ScladTrash-Div-ScrollTable">
        <table data-testid="ScladTrash-Table">
          <thead data-testid="ScladTrash-Table-Thead">
            <tr data-testid="ScladTrash-Table-Thead-Row1">
              <th colspan="3"></th>
              <th colspan="2">Приход за период</th>
              <th colspan="2">Планируемый приход от плана</th>
              <th colspan="2"></th>
            </tr>
            <tr data-testid="ScladTrash-Table-Thead-Row2">
              <th>Материал</th>
              <th>ЕИ</th>
              <th>Остатки на дату</th>
              <th>Заготовительные операции</th>
              <th>Производство</th>
              <th>Заготовительные операции</th>
              <th>Производство</th>
              <th>Реализация отходов</th>
              <th>Остатки на дату</th>
            </tr>
          </thead>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import DatePicterRange from '@/UI/DatePicterRange';
import { onMounted } from 'vue';
/**
 * @TODO функция не реализована.
 * @date 23.07.2024
 */
const changeDatePicterRange = val => {
  console.log(val);
};

onMounted(async () => {});
</script>

<style scoped></style>
