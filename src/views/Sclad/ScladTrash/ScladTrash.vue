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
          <thead data-testid="ScladTrash-ScladTrashTable-Thead">
            <tr data-testid="ScladTrash-ScladTrashTable-Thead-Row1">
              <th
                colspan="3"
                data-testid="ScladTrash-ScladTrashTable-Thead-Row1-Col1"
              ></th>
              <th
                colspan="2"
                data-testid="ScladTrash-ScladTrashTable-Thead-Row1-Col2"
              >
                Приход за период
              </th>
              <th
                colspan="2"
                data-testid="ScladTrash-ScladTrashTable-Thead-Row1-Col3"
              >
                Планируемый приход от плана
              </th>
              <th
                colspan="2"
                data-testid="ScladTrash-ScladTrashTable-Thead-Row1-Col4"
              ></th>
            </tr>
            <tr data-testid="ScladTrash-ScladTrashTable-Thead-Row2">
              <th data-testid="ScladTrash-ScladTrashTable-Thead-Row2-Col1">
                Материал
              </th>
              <th data-testid="ScladTrash-ScladTrashTable-Thead-Row2-Col2">
                ЕИ
              </th>
              <th data-testid="ScladTrash-ScladTrashTable-Thead-Row2-Col3">
                Остатки на дату
              </th>
              <th data-testid="ScladTrash-ScladTrashTable-Thead-Row2-Col4">
                Заготовительные операции
              </th>
              <th data-testid="ScladTrash-ScladTrashTable-Thead-Row2-Col5">
                Производство
              </th>
              <th data-testid="ScladTrash-ScladTrashTable-Thead-Row2-Col6">
                Заготовительные операции
              </th>
              <th data-testid="ScladTrash-ScladTrashTable-Thead-Row2-Col7">
                Производство
              </th>
              <th data-testid="ScladTrash-ScladTrashTable-Thead-Row2-Col8">
                Реализация отходов
              </th>
              <th data-testid="ScladTrash-ScladTrashTable-Thead-Row2-Col9">
                Остатки на дату
              </th>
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
