<template>
  <div>
    <table data-testid="TaskByUsersTable-Table">
      <thead class="fixed_table" data-testid="TaskByUsersTable-Header">
        <tr>
          <th>Табельный номер</th>
          <th>ФИО</th>
          <th>Кол-во позиций</th>
          <th>Необходимое ВРЕМЯ на ПЗ</th>
          <th>Смотреть ПЗ</th>
        </tr>
      </thead>
      <tbody data-testid="TaskByUsersTable-Body">
        <tr
          v-for="(user, inx) of props.userPositions"
          :key="inx"
          data-testid="TaskByUsersTable-Row"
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
