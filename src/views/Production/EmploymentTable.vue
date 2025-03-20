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
            воемя мин/часы
          </th>
        </tr>
      </thead>
      <tbody data-testid="EmploymentTable-TableBody">
        <tr
          v-for="item of props.items"
          :key="item.userId"
          class="td-row"
          @click="openOnlineTablo(item.userId)"
          :data-testid="`EmploymentTable-TableRow${item.userId}`"
        >
          <td class="center" data-testid="EmploymentTable-TableCell-TabNumber">
            {{ item.tabel }}
          </td>
          <td class="center" data-testid="EmploymentTable-TableCell-FIO">
            {{ item.login }}
          </td>
          <td class="center" data-testid="EmploymentTable-TableCell-Operation">
            {{ item.operation }}
          </td>
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-PositionCount"
          >
            {{ item.positions.length }}
          </td>
          <td
            class="center"
            data-testid="EmploymentTable-TableCell-ExecutionTime"
          >
            {{ commonExecutionTime(item) }}
          </td>
          <td></td>
          <td></td>
          <td></td>
          <td></td>
          <td data-testid="EmploymentTable-TableCell-ShowPZ" class="center">
            <img
              src="@/assets/img/link.jpg"
              @click="openShipments(metalowork?.detal)"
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
import { useRouter } from 'vue-router';

const router = useRouter();

const props = withDefaults(defineProps<IEmploymentTableProps>(), {});

const commonExecutionTime = ({ positions }) =>
  positions.reduce((previous, current) => previous + current.executionTime, 0);

const openOnlineTablo = (userId: number): void => {
  const { href } = router.resolve({ path: `/online-board/${userId}` });
  window.open(href, '_blank');
};
</script>
