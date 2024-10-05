<template>
  <div>
    <table>
      <thead class="fixed_table">
        <tr>
          <th>Табельный номер</th>
          <th>ФИО</th>
          <th>Кол-во позиций</th>
          <th>Необходимое ВРЕМЯ на ПЗ</th>
          <th>Смотреть ПЗ</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(user, inx) of props.userPositions" :key="inx">
          <td class="center">
            {{ user.tabel }}
          </td>
          <td class="center">
            {{ user.login }}
          </td>
          <td class="center">{{ user.positionLength }}</td>
          <td class="center"></td>
          <td class="center">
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
