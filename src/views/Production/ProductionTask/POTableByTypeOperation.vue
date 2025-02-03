<template>
  <div>
    <table>
      <thead>
        <tr>
          <th>№</th>
          <th>Изображение</th>
          <th>Обозначение</th>
          <th>Наименование</th>
          <th>Выбранное кол-во</th>
          <th>Исполнители</th>
        </tr>
      </thead>
      <tbody>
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
          <td class="center">{{ item.entity.designation }}</td>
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
              class="tooltip"
              @change="
                value =>
                  emits('unmountResponsibleUsers', {
                    productionOperationId: item.id,
                    selectedUsers: value
                  })
              "
            >
              <template v-slot:option="{ option }">
                <div :style="option.inOperation ? 'background: #73ff00;' : ''">
                  {{ option.label }}
                </div>
              </template>

              <template v-slot:multiplelabel="{ values }">
                <div class="multiselect-multiple-label">
                  {{ values[0]?.label }}...
                  <div
                    class="tooltiptext"
                    v-html="selectedUserList(values)"
                  ></div>
                </div>
              </template>
            </multiselect>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, computed } from 'vue';
import { useUsersStore } from '@/stores/users';
import { PATH_TO_FILE_CDN } from '@/utils/path';

interface IPOTableByTypeOperationProps {
  items: any[];
  typeOperationId: number;
}

const usersStore = useUsersStore();
const props = withDefaults(defineProps<IPOTableByTypeOperationProps>(), {});
const emits = defineEmits(['unmountResponsibleUsers']);
const state = reactive({
  getUsersForMultiselect: [],
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  getUsers: computed(() => usersStore.getUsers)
});

const selectedUserList = values => {
  return values.map(value => `<p>${value.label}</p>`).join(' ');
};
onMounted(async () => {
  const result = await usersStore.getUsersByTypeOperation(
    props.typeOperationId
  );
  if (result && result.length) {
    state.getUsersForMultiselect = result.map(user => ({
      value: user.id,
      label: user.login,
      inOperation: true
    }));

    // Если исполнитель 1 - выставляем значение по умолчанию
    if (state.getUsersForMultiselect.length === 1) {
      props.items.forEach(item => {
        if (!item.selectedUsers.length) {
          item.selectedUsers = [state.getUsersForMultiselect[0]?.value];
        }
      });
    }
  }

  for (const user of state.getUsers) {
    state.getUsersForMultiselect.push({
      value: user.id,
      label: user.login,
      inOperation: false
    });
  }
});
</script>

<style scoped>
table {
  width: 100%;
}
.tooltiptext {
  right: 220px;
  width: 100%;
}
.tooltiptext p {
  margin: 0px !important;
  padding: 0px !important;
}
</style>
