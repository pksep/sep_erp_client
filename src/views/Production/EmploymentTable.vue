<template>
  <div data-testid="Employment-Table-Wrapper">
    <table data-testid="Employment-Table" id="tablebody">
      <thead class="fixed_table" data-testid="EmploymentTable-TableHead">
        <tr data-testid="EmploymentTable-TableHead-TitleRow">
          <th rowspan="2" data-testid="EmploymentTable-TableHead-TabNumber">
            Табельный номер
          </th>
          <th rowspan="2" data-testid="EmploymentTable-TableHead-FIO">ФИО</th>

          <th
            colspan="3"
            data-testid="EmploymentTable-TableHead-EmployeeOccupancy"
          >
            Занятость сотрудника на ПЗ
          </th>

          <th
            colspan="3"
            data-testid="EmploymentTable-TableHead-CurrentOccupancy"
          >
            Занятость на данный момент
          </th>

          <th rowspan="2" data-testid="EmploymentTable-TableHead-Operations">
            Операции
          </th>
          <th rowspan="2" data-testid="EmploymentTable-TableHead-ViewOrders">
            Смотреть ПЗ
          </th>
        </tr>
        <tr data-testid="EmploymentTable-TableHead-HeadersRow">
          <th data-testid="EmploymentTable-TableHead-PositionCount">
            Кол-во позиций
          </th>
          <th data-testid="EmploymentTable-TableHead-EntityCount">
            Кол-во Сущностей
          </th>
          <th data-testid="EmploymentTable-TableHead-Time">время ч/мин.</th>

          <th data-testid="EmploymentTable-TableHead-CurrentPositionCount">
            Кол-во позиций
          </th>
          <th data-testid="EmploymentTable-TableHead-CurrentEntityCount">
            Кол-во Сущностей
          </th>
          <th data-testid="EmploymentTable-TableHead-CurrentTime">
            время ч/мин.
          </th>
        </tr>
      </thead>
      <tbody
        v-for="item of props.items"
        :key="item.userId"
        data-testid="EmploymentTable-TableBody"
      >
        <tr
          :class="{
            'td-row': true,
            'td-row-all': item.userId === state.selectItemId
          }"
          @click="
            () => {
              state.selectItemId = item.userId;
            }
          "
          :data-testid="`EmploymentTable-TableRow${item.userId}`"
          :rowspan="
            item.currentEmployment ? item.currentEmployment.length + 1 : 1
          "
        >
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-TabNumber"
            @click="openOnlineTablo(item.userId)"
            :rowspan="
              item.currentEmployment ? item.currentEmployment.length + 1 : 1
            "
          >
            {{ item.tabel }}
          </td>
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-FIO"
            @click="openOnlineTablo(item.userId)"
            :rowspan="
              item.currentEmployment ? item.currentEmployment.length + 1 : 1
            "
          >
            {{ item.login }}
          </td>
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-Operation"
            :rowspan="
              item.currentEmployment ? item.currentEmployment.length + 1 : 1
            "
          >
            {{ item.employment.quantityPositions }}
          </td>
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-PositionCount"
            :rowspan="
              item.currentEmployment ? item.currentEmployment.length + 1 : 1
            "
          >
            {{ item.employment.quantityEntities }}
          </td>
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-ExecutionTime"
            :rowspan="
              item.currentEmployment ? item.currentEmployment.length + 1 : 1
            "
          >
            {{ Number(item.employment.executionTime.toFixed(2)) }} /
            {{ Number((item.employment.executionTime * 60).toFixed(2)) }}
          </td>
        </tr>

        <tr
          v-for="(ops, opsInx) of item.currentEmployment"
          :key="ops.full_name"
        >
          <td class="center">{{ ops.quantityPositions }}</td>
          <td class="center">{{ ops.quantityEntities }}</td>
          <td class="center">
            {{ ops.executionTime }} / {{ ops.executionTime * 60 }}
          </td>
          <td>{{ ops.full_name }}</td>
          <td
            data-testid="EmploymentTable-TableCell-ShowPZ"
            class="center"
            :rowspan="
              item.currentEmployment ? item.currentEmployment.length + 1 : 1
            "
            :style="opsInx > 0 ? 'display: none' : ''"
          >
            <img
              src="@/assets/img/link.jpg"
              @click="showProductionTask(item.userId)"
              class="link_img"
              atl="Показать"
              data-testid="Metalloworking-TableData-OrderImage"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup lang="ts">
import { IEmploymentTableProps } from '@/views/Production/interface/employment';
import { reactive } from 'vue';

const props = withDefaults(defineProps<IEmploymentTableProps>(), {});

const enums = defineEmits(['unmount-online-tablo', 'unmount-production-task']);

const state = reactive({
  selectItemId: null
});

const openOnlineTablo = (userId: number): void =>
  enums('unmount-online-tablo', userId);

const showProductionTask = (userId: number): void =>
  enums('unmount-production-task', userId);
</script>
