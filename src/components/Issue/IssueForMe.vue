<template>
  <div>
    <h3 data-testid="IssueForMe-Title-workType.tasksForMe">
      {{ $tt('workType.tasksForMe') }}
    </h3>
    <div class="type-issue">
      <span
        class="first_span"
        data-testid="IssueForMe-Status-New"
        @click="issueForMe(1)"
        >Новые</span
      >
      <span
        data-testid="IssueForMe-Status-InProgress"
        @click="e => issueForMe(2, e.target)"
        >В работе</span
      >
      <span
        data-testid="IssueForMe-Status-Overdue"
        @click="e => issueForMe(3, e.target)"
        >Просроченные</span
      >
      <span
        data-testid="IssueForMe-Status-Completed"
        @click="e => issueForMe(4, e.target)"
        >Выполненные</span
      >
      <span
        data-testid="IssueForMe-Status-All"
        @click="e => issueForMe(0, e.target)"
        >Все</span
      >
    </div>
    <div class="table-scroll" style="margin-left: 5px">
      <table data-testid="IssueForMe-Table">
        <thead data-testid="IssueForMe-Table-Header">
          <tr data-testid="IssueForMe-Table-Header-Row">
            <th data-testid="IssueForMe-Table-Header-Number">№</th>
            <th data-testid="IssueForMe-Table-Header-Date">Дата задачи</th>
            <th data-testid="IssueForMe-Table-Header-DaysLeft">
              Осталось дней
            </th>
            <th data-testid="IssueForMe-Table-Header-Source">Источник</th>
            <th data-testid="IssueForMe-Table-Header-Name">Наименование</th>
            <th data-testid="IssueForMe-Table-Header-Urgency">Срочность</th>
            <th data-testid="IssueForMe-Table-Header-Executor">Исполнитель</th>
            <th data-testid="IssueForMe-Table-Header-DueDate">Выполнить до</th>
            <th data-testid="IssueForMe-Table-Header-TimeToComplete">
              Время на выполнение, ч
            </th>
            <th data-testid="IssueForMe-Table-Header-Controller">Контролер</th>
            <th data-testid="IssueForMe-Table-Header-ControlDate">
              Контроль до
            </th>
            <th data-testid="IssueForMe-Table-Header-TimeToControl">
              Время на контроль, ч
            </th>
            <th data-testid="IssueForMe-Table-Header-Status">Статус</th>
          </tr>
        </thead>
        <tbody data-testid="IssueForMe-Table-Body">
          <tr
            v-for="issue in state.getForMeIssue"
            @click="showIssue(issue)"
            class="td-row"
            :key="issue.id"
            :data-testid="`IssueForMe-TableBody-Row${issue.id}`"
          >
            <td
              :data-testid="`IssueForMe-TableBody-Number${issue.id}`"
              class="center"
            >
              {{ issue.name.split('от')[0].slice(1, 2) }}
            </td>
            <td
              :data-testid="`IssueForMe-TableBody-Date${issue.id}`"
              class="center"
            >
              {{ issue.dateUse }}
            </td>
            <td
              :data-testid="`IssueForMe-TableBody-DaysLeft${issue.id}`"
              class="center"
            >
              {{ incrementDay(issue.dateUse, issue.normTime) }}
            </td>
            <td :data-testid="`IssueForMe-TableBody-Source${issue.id}`">
              {{ issue.sourse ? JSON.parse(issue.sourse).login : '' }}
            </td>
            <td :data-testid="`IssueForMe-TableBody-Name${issue.id}`">
              {{ issue.name }}
            </td>
            <td
              :data-testid="`IssueForMe-TableBody-Urgency${issue.id}`"
              class="center"
            >
              {{ state.srokList[issue.srok] }}
            </td>
            <td :data-testid="`IssueForMe-TableBody-Executor${issue.id}`">
              <select
                class="select-small"
                :data-testid="`IssueForMe-TableBody-ExecutorSelect${issue.id}`"
              >
                <option
                  :data-testid="`IssueForMe-TableBody${issue.id}-ExecutorSelectOption${us.id}`"
                  v-for="us in issue.users"
                  :value="us.id"
                  :key="us"
                >
                  {{ us.login }}
                </option>
              </select>
            </td>
            <td :data-testid="`IssueForMe-TableBody-DueDate${issue.id}`">
              {{ dateIncrementHours(issue.dateUse, issue.normTime) }}
            </td>
            <td
              :data-testid="`IssueForMe-TableBody-TimeToComplete${issue.id}`"
              class="center"
            >
              {{ issue.normTime }}
            </td>
            <td :data-testid="`IssueForMe-TableBody-Controller${issue.id}`">
              <select
                class="select-small"
                :data-testid="`IssueForMe-TableBody-ControllerSelect${issue.id}`"
              >
                <option
                  v-for="us in issue.controllers"
                  :data-testid="`IssueForMe-TableBody${issue.id}-ControllerSelect${us.id}`"
                  :value="us.id"
                  :key="us"
                >
                  {{ us.login }}
                </option>
              </select>
            </td>
            <td :data-testid="`IssueForMe-TableBody-ControlDate${issue.id}`">
              {{ dateIncrementHours(issue.dateUse, issue.normTime) }}
            </td>
            <td
              :data-testid="`IssueForMe-TableBody-TimeToControl${issue.id}`"
              class="center"
            >
              {{ issue.srok_control }}
            </td>
            <td :data-testid="`IssueForMe-TableBody-Status${issue.id}`">
              {{ issue.status }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <ModalAddIssue
      v-if="state.showAddIssue"
      :key="state.keyAddIssue"
      @unmount="unmount_issue"
      :editIssue="state.selectedIssue"
      :is_me="'me'"
      :data-testid="`IssueForMe-ModalAddIssue${state.keyAddIssue}`"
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
  getForMeIssue: computed(() => issueStore.getForMeIssue)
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

const incrementDay = (date, hours) => {
  const dat = dateIncrementHors(date, hours);
  return `${dat.iterationHors}`;
};

const issueForMe = (instans = 0, e = null) => {
  issueStore.filterIssueForMe(instans);
  state.span_is_me = eSelectSpan(state.span_is_me, e, 'active');
};

onMounted(async () => {
  issueForMe(1);
});
</script>
