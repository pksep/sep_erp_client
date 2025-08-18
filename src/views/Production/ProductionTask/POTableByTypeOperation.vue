<template>
  <div data-testid="POTableByTypeOperation-Container">
    <table data-testid="POTableByTypeOperation-Table">
      <thead data-testid="POTableByTypeOperation-TableHead">
        <tr data-testid="POTableByTypeOperation-TableHeadRow">
          <th data-testid="POTableByTypeOperation-TableHeadNumber">№</th>
          <th data-testid="POTableByTypeOperation-TableHeadImage">
            Изображение
          </th>
          <th data-testid="POTableByTypeOperation-TableHeadDesignation">
            Обозначение
          </th>
          <th data-testid="POTableByTypeOperation-TableHeadName">
            Наименование
          </th>
          <th data-testid="POTableByTypeOperation-TableHeadQuantity">
            Выбранное кол-во
          </th>
          <th data-testid="POTableByTypeOperation-TableHeadExecutors">
            Исполнители
          </th>
        </tr>
      </thead>
      <tbody data-testid="POTableByTypeOperation-TableBody">
        <tr
          v-for="(item, inx) of props.items"
          :key="item.id"
          :data-testid="`POTableByTypeOperation-TableRow${item.id}`"
        >
          <td class="center" data-testid="POTableByTypeOperation-TableNumber">
            {{ inx + 1 }}
          </td>
          <td class="center" data-testid="POTableByTypeOperation-TableImage">
            <img
              v-if="item.entity.ava_path"
              width="100"
              height="100"
              :src="state.pathCDN + item.entity.ava_path"
              alt=""
              data-testid="POTableByTypeOperation-TableImageAvailable"
            />
            <img
              v-else
              width="100"
              height="100"
              src="@/assets/img/not_fount_img.jpg"
              alt=""
              data-testid="POTableByTypeOperation-TableImageNotFound"
            />
          </td>
          <td
            class="center"
            data-testid="POTableByTypeOperation-TableDesignation"
          >
            {{ item.entity.designation }}
          </td>
          <td class="center" data-testid="POTableByTypeOperation-TableName">
            {{ item.entity.name
            }}<AlertTriangle
              v-if="item.entity?.attention"
              :text="item.entity?.description"
            />
            <DiscontinuedIcon v-if="item.entity.discontinued" />
          </td>
          <td class="center" data-testid="POTableByTypeOperation-TableQuantity">
            {{ item.myQuantity }}
          </td>
          <td
            class="center"
            data-testid="POTableByTypeOperation-TableExecutors"
          >
            <multiselect
              v-model="item.selectUser"
              :options="state.getUsersForMultiselect"
              mode="single"
              v-if="state.getUsersForMultiselect.length"
              :close-on-select="false"
              placeholder="Выбрать исполнителей"
              :searchable="true"
              class="tooltip"
              @change="value => (item.selectedUsers = [value])"
              data-testid="POTableByTypeOperation-TableExecutorsMultiselect"
            >
              <template v-slot:option="{ option }">
                <div
                  :style="option.inOperation ? 'background: #73ff00;' : ''"
                  data-testid="POTableByTypeOperation-TableExecutorsOption"
                >
                  {{ option.label }}
                </div>
              </template>

              <template v-slot:multiplelabel="{ values }">
                <div
                  class="multiselect-multiple-label"
                  data-testid="POTableByTypeOperation-TableExecutorsMultipleLabel"
                >
                  {{ values[0]?.label }}...
                  <div
                    class="tooltiptext"
                    v-html="selectedUserList(values)"
                    data-testid="POTableByTypeOperation-TableExecutorsTooltip"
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
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

interface IPOTableByTypeOperationProps {
  items: any[];
  typeOperationId: number;
}

const usersStore = useUsersStore();
const props = withDefaults(defineProps<IPOTableByTypeOperationProps>(), {});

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
          item.selectUser = state.getUsersForMultiselect[0]?.value;
        }
      });
    }
  }

  for (const user of state.getUsers) {
    if (state.getUsersForMultiselect.find(item => item.value === user.id))
      continue;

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
