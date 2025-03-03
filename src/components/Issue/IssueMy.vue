<template>
  <div>
    <h3 data-testid="IssueMy-Title-workType.tasksFromMe">
      {{ $tt('workType.tasksFromMe') }}
    </h3>
    <div class="type-issue">
      <span
        class="first_span"
        data-testid="IssueMy-Status-New"
        @click="issueMy(1)"
        >Новые</span
      >
      <span
        data-testid="IssueMy-Status-InProgress"
        @click="e => issueMy(2, e.target)"
        >В работе</span
      >
      <span
        data-testid="IssueMy-Status-Overdue"
        @click="e => issueMy(3, e.target)"
        >Просроченные</span
      >
      <span
        data-testid="IssueMy-Status-Completed"
        @click="e => issueMy(4, e.target)"
        >Выполненные</span
      >
      <span data-testid="IssueMy-Status-All" @click="e => issueMy(0, e.target)"
        >Все</span
      >
    </div>
    <div class="table-scroll" style="margin-left: 5px">
      <table data-testid="IssueMy-Table">
        <thead data-testid="IssueMy-Table-Header">
          <tr data-testid="IssueMy-Table-Header-Row">
            <th data-testid="IssueMy-Table-Header-Number">№</th>
            <th data-testid="IssueMy-Table-Header-Date">Дата задачи</th>
            <th data-testid="IssueMy-Table-Header-Source">Источник</th>
            <th data-testid="IssueMy-Table-Header-Executor">Исполнитель</th>
            <th data-testid="IssueMy-Table-Header-Controller">Контролер</th>
            <th data-testid="IssueMy-Table-Header-Note">Примечание</th>
            <th data-testid="IssueMy-Table-Header-Binding">Привязка</th>
            <th data-testid="IssueMy-Table-Header-Urgency">Срочность</th>
            <th data-testid="IssueMy-Table-Header-DueDate">Выполнить до</th>
            <th data-testid="IssueMy-Table-Header-Status">Статус</th>
          </tr>
        </thead>
        <tbody data-testid="IssueMy-Table-Body">
          <tr
            v-for="issue of state.getMyIssues"
            :key="issue"
            @click="showIssue(issue)"
            class="td-row"
            :data-testid="`IssueMy-TableBody-Row${issue.id}`"
          >
            <td
              :data-testid="`IssueMy-TableBody-Number${issue.id}`"
              class="center"
            >
              {{ issue.name.split('от')[0].slice(1, 2) }}
            </td>
            <td
              :data-testid="`IssueMy-TableBody-Date${issue.id}`"
              class="center"
            >
              {{ issue.dateUse }}
            </td>
            <td :data-testid="`IssueMy-TableBody-Source${issue.id}`">
              {{ issue.sourse ? JSON.parse(issue.sourse).login : '' }}
            </td>
            <td :data-testid="`IssueMy-TableBody-Executor${issue.id}`">
              <select
                class="select-small"
                :data-testid="`IssueMy-TableBody-ExecutorSelect${issue.id}`"
              >
                <option
                  v-for="us in issue.users"
                  :value="us.id"
                  :key="us"
                  :data-testid="`IssueMy-TableBody${issue.id}-ExecutorSelectOption${us.id}`"
                >
                  {{ us.login }}
                </option>
              </select>
            </td>
            <td :data-testid="`IssueMy-TableBody-Controller${issue.id}`">
              <select
                class="select-small"
                :data-testid="`IssueMy-TableBody-ControllerSelect${issue.id}`"
              >
                <option
                  v-for="us in issue.controllers"
                  :value="us.id"
                  :key="us"
                  :data-testid="`IssueMy-TableBody${issue.id}-ControllerSelect${us.id}`"
                >
                  >
                  {{ us.login }}
                </option>
              </select>
            </td>
            <td :data-testid="`IssueMy-TableBody-Note${issue.id}`">
              {{ issue.description }}
            </td>
            <td :data-testid="`IssueMy-TableBody-Binding${issue.id}`">
              <select
                class="select-small"
                :data-testid="`IssueMy-TableBody-BindingSelect${issue.id}`"
              >
                <option
                  v-for="us in JSON.parse(issue.izdList)"
                  :value="us.id"
                  :key="us"
                  :data-testid="`IssueMy-TableBody${issue.id}-BindingSelect${us.id}`"
                >
                  {{ us.name }}
                </option>
              </select>
            </td>
            <td
              :data-testid="`IssueMy-TableBody-Urgency${issue.id}`"
              class="center"
            >
              {{ state.srokList[issue.srok] }}
            </td>
            <td :data-testid="`IssueMy-Table-Body-DueDate${issue.id}`">
              {{ dateIncrementHours(issue.dateUse, issue.normTime) }}
            </td>
            <td :data-testid="`IssueMy-TableBody-Status${issue.id}`">
              {{ issue.status }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <ModalAddIssue
      :data-testid="`IssueMy-ModalAddIssue${state.keyAddIssue}`"
      v-if="state.showAddIssue"
      :key="state.keyAddIssue"
      @unmount="unmount_issue"
      :editIssue="state.selectedIssue"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan, dateIncrementHors } from '@sep-erp-server/zod-shared';
import ModalAddIssue from '@/components/Issue/ModalAddIssue';
import { computed, onMounted, reactive } from 'vue';
import { useIssueStore } from '@/stores/issue';

const issueStore = useIssueStore();
const state = reactive({
  span_is_me: null,

  showAddIssue: false,
  keyAddIssue: random(1, 999),
  selectedIssue: null,
  srokList: ['Срочно', 'Нормально', 'Отложено', 'На контроль'],
  getMyIssues: computed(() => issueStore.getMyIssues)
});

const unmount_issue = () => {
  state.selectedIssue = null;
};
const addIssue = () => {
  state.showAddIssue = true;
  state.keyAddIssue = random(1, 999);
  state.selectedIssue = null;
};
const showIssue = issue => {
  addIssue();
  state.selectedIssue = issue;
};
const dateIncrementHours = (date, hours) => {
  const dat = dateIncrementHors(date, hours);
  return `${dat?.day}.${dat?.mount}.${dat?.year}`;
};

const issueMy = (instans = 0, e = null) => {
  issueStore.filterIssueToMe(instans);
  state.span_is_me = eSelectSpan(state.span_is_me, e, 'active');
};

onMounted(() => {
  issueMy(1);
});
</script>
