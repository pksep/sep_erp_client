<template>
  <div data-testid="Employment-Table-Wrapper">
    <table data-testid="Employment-Table">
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
            кол-во позиций
          </th>
          <th data-testid="EmploymentTable-TableHead-EntityCount">
            кол-во Сущностей
          </th>
          <th data-testid="EmploymentTable-TableHead-Time">время мин/часы</th>

          <th data-testid="EmploymentTable-TableHead-CurrentPositionCount">
            кол-во позиций
          </th>
          <th data-testid="EmploymentTable-TableHead-CurrentEntityCount">
            кол-во Сущностей
          </th>
          <th data-testid="EmploymentTable-TableHead-CurrentTime">
            время мин/часы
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
          :rowspan="item.operationList ? item.operationList.length + 1 : 1"
        >
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-TabNumber"
            @click="openOnlineTablo(item.userId)"
            :rowspan="item.operationList ? item.operationList.length + 1 : 1"
          >
            {{ item.tabel }}
          </td>
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-FIO"
            @click="openOnlineTablo(item.userId)"
            :rowspan="item.operationList ? item.operationList.length + 1 : 1"
          >
            {{ item.login }}
          </td>
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-Operation"
            :rowspan="item.operationList ? item.operationList.length + 1 : 1"
          >
            {{ item.operation }}
          </td>
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-PositionCount"
            :rowspan="item.operationList ? item.operationList.length + 1 : 1"
          >
            {{ item.positions.length }}
          </td>
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-ExecutionTime"
            :rowspan="item.operationList ? item.operationList.length + 1 : 1"
          >
            {{ commonExecutionTime(item) }}
          </td>
        </tr>

        <tr v-for="(ops, opsInx) of item.operationList" :key="ops.full_name">
          <td class="center">{{ ops.positions }}</td>
          <td class="center">{{ ops.entitiesCount }}</td>
          <td class="center">{{ ops.executionTime }}</td>
          <td>{{ ops.full_name }}</td>
          <td
            data-testid="EmploymentTable-TableCell-ShowPZ"
            class="center"
            :rowspan="item.operationList ? item.operationList.length + 1 : 1"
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
      <tfoot data-testid="EmploymentTable-TableFooter">
        <tr data-testid="EmploymentTable-TableFooter-TotalRow">
          <td colspan="2" data-testid="EmploymentTable-TableFooter-TotalLabel">
            ОБЩЕЕ КОЛ-ВО:
          </td>
          <td data-testid="EmploymentTable-TableFooter-TotalCount">кол-во</td>
          <td></td>
          <td></td>
          <td data-testid="EmploymentTable-TableFooter-TotalTime">
            кол-во время
          </td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
        </tr>
      </tfoot>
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

const commonExecutionTime = ({ positions }) =>
  positions.reduce((previous, current) => previous + current.executionTime, 0);

const openOnlineTablo = (userId: number): void =>
  enums('unmount-online-tablo', userId);

const showProductionTask = (userId: number): void =>
  enums('unmount-production-task', userId);
</script>
