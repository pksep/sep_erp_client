<template>
  <div>
    <h3>Склад отходов</h3>
    <div>
      <div class="block header_block">
        <DatePicterRange @unmount="changeDatePicterRange" />
      </div>
    </div>

    <div>
      <div class="scroll-table">
        <table>
          <thead>
            <tr>
              <th colspan="3"></th>
              <th colspan="2">Приход за период</th>
              <th colspan="2">Планируемый приход от плана</th>
              <th colspan="2"></th>
            </tr>
            <tr>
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
