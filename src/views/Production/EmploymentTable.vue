<template>
  <div>
    <table>
      <thead class="fixed_table">
        <tr>
          <th rowspan="2">Табельный номер</th>
          <th rowspan="2">ФИО</th>

          <th colspan="3">Занятость сотрудника на ПЗ</th>

          <th colspan="3">Занятость на данный момент</th>

          <th rowspan="2">Операции</th>
          <th rowspan="2">Смотреть ПЗ</th>
        </tr>
        <tr>
          <th>кол-во позиций</th>
          <th>кол-во Сущностей</th>
          <th>время мин/часы</th>

          <th>кол-во позиций</th>
          <th>кол-во Сущностей</th>
          <th>воемя мин/часы</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="item of props.items"
          :key="item.userId"
          class="td-row"
          @click="openOnlineTablo(item.userId)"
        >
          <td class="center">{{ item.tabel }}</td>
          <td class="center">{{ item.login }}</td>
          <td class="center">{{ item.operation }}</td>
          <td class="center">{{ item.positions.length }}</td>
          <td class="center">{{ commonExecutionTime(item) }}</td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <td colspan="2">ОБЩЕЕ КОЛ-ВО:</td>
          <td>кол-во</td>
          <td></td>
          <td></td>
          <td>кол-во время</td>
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
