<template>
  <div>
    <table>
      <tr>
        <th>№</th>
        <th>Изображение</th>
        <th>Артикул</th>
        <th>Наименование</th>
        <th>Выбранное кол-во</th>
        <th>Исполнители</th>
      </tr>
      <tr v-for="(item, inx) of props.items" :key="item.id">
        <td class="center">{{ inx + 1 }}</td>
        <td class="center">
          <img
            v-if="item.entity.ava_path"
            width="100"
            height="100"
            :src="state.pathCDN + item.entity.ava_path"
            alt=""
          />
          <img
            v-else
            width="100"
            height="100"
            src="@/assets/img/not_fount_img.jpg"
            alt=""
          />
        </td>
        <td class="center">{{ item.entity.articl }}</td>
        <td class="center">{{ item.entity.name }}</td>
        <td class="center">{{ item.myQuantity }}</td>
        <td class="center">
          <multiselect
            v-model="item.selectedUsers"
            :options="state.getUsersForMultiselect"
            mode="multiple"
            :close-on-select="false"
            placeholder="Выбрать исполнителей"
            :searchable="true"
            @change="
              value =>
                emits('unmountResponsibleUsers', {
                  productionOperationId: item.id,
                  selectedUsers: value
                })
            "
          />
        </td>
      </tr>
    </table>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, computed } from 'vue';
import { useUsersStore } from '@/stores/users';
import { PATH_TO_FILE_CDN } from '@/js/path';

interface IPOTableByTypeOperationProps {
  items: any[];
  typeOperationId: number;
}

const usersStore = useUsersStore();
const props = withDefaults(defineProps<IPOTableByTypeOperationProps>(), {});
const emits = defineEmits(['unmountResponsibleUsers']);
const state = reactive({
  getUsersForMultiselect: [],
  pathCDN: computed(() => PATH_TO_FILE_CDN)
});
onMounted(async () => {
  const result = await usersStore.getUsersByTypeOperation(
    props.typeOperationId
  );
  if (result && result.length) {
    state.getUsersForMultiselect = result.map(user => ({
      value: user.id,
      label: user.login
    }));
  }
});
</script>

<style soped>
table {
  width: 100%;
}
</style>
