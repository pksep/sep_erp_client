<template>
  <div data-testid="TaskByUsersTable-Table-Wrapper">
    <table data-testid="TaskByUsersTable-Table">
      <thead class="fixed_table" data-testid="TaskByUsersTable-Header">
        <tr data-testid="TaskByUsersTable-Headr-TableRow">
          <th data-testid="TaskByUsersTable-TableHeader-TableNumber">
            Табельный номер
          </th>
          <th data-testid="TaskByUsersTable-TableHeader-UserName">ФИО</th>
          <th data-testid="TaskByUsersTable-TableHeader-PositionLength">
            Кол-во позиций
          </th>
          <th data-testid="TaskByUsersTable-TableHeader-RequiredTime">
            Необходимое ВРЕМЯ на ПЗ
          </th>
          <th data-testid="TaskByUsersTable-TableHeader-ViewTask">
            Смотреть ПЗ
          </th>
        </tr>
      </thead>
      <tbody data-testid="TaskByUsersTable-Body">
        <tr
          v-for="(user, inx) of props.userPositions"
          :key="inx"
          :data-testid="`TaskByUsersTable-Row${user.id}`"
        >
          <td class="center" data-testid="TaskByUsersTable-TableNumber">
            {{ user.tabel }}
          </td>
          <td class="center" data-testid="TaskByUsersTable-UserName">
            {{ user.login }}
          </td>
          <td class="center" data-testid="TaskByUsersTable-PositionLength">
            {{ user.positionLength }}
          </td>
          <td class="center" data-testid="TaskByUsersTable-RequiredTime"></td>
          <td class="center" data-testid="TaskByUsersTable-ViewTask">
            <span
              class="href hover"
              @click="
                router.push(
                  `/task-by-user/${props.productionTaskId}/${user.id}`
                )
              "
              >Смотреть</span
            >
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const props = defineProps({
  userPositions: {
    type: Array,
    default: () => []
  },
  productionTaskId: {
    type: Number
  }
});

onMounted(() => console.log('props.employees: ', props.userPositions));
</script>
