<template>
  <div>
    <h3 data-testid="IssueController-Title-workType.followUp">
      {{ $tt('workType.followUp') }}
    </h3>
    <div class="type-issue">
      <span
        class="first_span"
        data-testid="IssueController-Status-New"
        @click="issueControler(1)"
        >Новые</span
      >
      <span
        data-testid="IssueController-Status-InProgress"
        @click="e => issueControler(2, e.target)"
        >В работе</span
      >
      <span
        data-testid="IssueController-Status-Overdue"
        @click="e => issueControler(3, e.target)"
        >Просроченные</span
      >
      <span
        data-testid="IssueController-Status-Completed"
        @click="e => issueControler(4, e.target)"
        >Выполненные</span
      >
      <span
        data-testid="IssueController-Status-All"
        @click="e => issueControler(0, e.target)"
        >Все</span
      >
    </div>
    <div class="table-scroll" style="margin-left: 5px">
      <table data-testid="IssueController-Table">
        <thead data-testid="IssueController-Table-Header">
          <tr data-testid="IssueController-Table-Header-Row">
            <th data-testid="IssueController-Table-Header-Number">№</th>
            <th data-testid="IssueController-Table-Header-Date">Дата задачи</th>
            <th data-testid="IssueController-Table-Header-DaysLeft">
              Осталось дней
            </th>
            <th data-testid="IssueController-Table-Header-Source">Источник</th>
            <th data-testid="IssueController-Table-Header-Name">
              Наименование
            </th>
            <th data-testid="IssueController-Table-Header-Urgency">
              Срочность
            </th>
            <th data-testid="IssueController-Table-Header-Executor">
              Исполнитель
            </th>
            <th data-testid="IssueController-Table-Header-DueDate">
              Выполнить до
            </th>
            <th data-testid="IssueController-Table-Header-TimeToComplete">
              Время на выполнение, ч
            </th>
            <th data-testid="IssueController-Table-Header-Controller">
              Контролер
            </th>
            <th data-testid="IssueController-Table-Header-ControlDate">
              Контроль до
            </th>
            <th data-testid="IssueController-Table-Header-TimeToControl">
              Время на контроль, ч
            </th>
            <th data-testid="IssueController-Table-Header-Status">Статус</th>
          </tr>
        </thead>
        <tbody data-testid="IssueController-Table-Body">
          <tr
            v-for="issue in state.getMyController"
            @click="showIssue(issue)"
            :key="issue"
            :data-testid="`IssueController-Table-Body-Row${issue.id}`"
          >
            <td
              :data-testid="`IssueController-TableBody-Number${issue.id}`"
              class="center"
            >
              {{ issue.name.split('от')[0].slice(1, 2) }}
            </td>
            <td
              :data-testid="`IssueController-TableBody-Date${issue.id}`"
              class="center"
            >
              {{ issue.dateUse }}
            </td>
            <td
              :data-testid="`IssueController-TableBody-DaysLeft${issue.id}`"
              class="center"
            >
              {{ incrementDay(issue.dateUse, issue.normTime) }}
            </td>
            <td :data-testid="`IssueController-TableBody-Source${issue.id}`">
              {{ issue.sourse ? JSON.parse(issue.sourse).login : '' }}
            </td>
            <td :data-testid="`IssueController-TableBody-Name${issue.id}`">
              {{ issue.name }}
            </td>
            <td
              :data-testid="`IssueController-TableBody-Urgency${issue.id}`"
              class="center"
            >
              {{ state.srokList[issue.srok] }}
            </td>
            <td :data-testid="`IssueController-TableBody-Executor${issue.id}`">
              <select
                class="select-small"
                :data-testid="`IssueController-TableBody-ExecutorSelect${issue.id}`"
              >
                <option
                  v-for="us in issue.users"
                  :value="us.id"
                  :key="us.id"
                  :data-testid="`IssueController-TableBody${issue.id}-ExecutorSelectOption${us.id}`"
                >
                  {{ us.login }}
                </option>
              </select>
            </td>
            <td :data-testid="`IssueController-TableBody-DueDate${issue.id}`">
              {{ dateIncrementHours(issue.dateUse, issue.normTime) }}
            </td>
            <td
              :data-testid="`IssueController-TableBody-TimeToComplete${issue.id}`"
              class="center"
            >
              {{ issue.normTime }}
            </td>
            <td
              :data-testid="`IssueController-TableBody-Controller${issue.id}`"
            >
              <select
                class="select-small"
                :data-testid="`IssueController-TableBody-ControllerSelect${issue.id}`"
              >
                <option
                  v-for="us in issue.controllers"
                  :value="us.id"
                  :key="us"
                  :data-testid="`IssueController-TableBody${issue.id}-ControllerSelect${us.id}`"
                >
                  {{ us.login }}
                </option>
              </select>
            </td>
            <td
              :data-testid="`IssueController-TableBody-ControlDate${issue.id}`"
            >
              {{ dateIncrementHours(issue.dateUse, issue.normTime) }}
            </td>
            <td
              :data-testid="`IssueController-Table-Body-TimeToControl${issue.id}`"
              class="center"
            >
              {{ issue.srok_control }}
            </td>
            <td :data-testid="`IssueController-TableBody-Status${issue.id}`">
              {{ issue.status }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <ModalAddIssue
      :data-testid="`IssueController-ModalAddIssue${state.selectedIssue}`"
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
  getMyController: computed(() => issueStore.getMyController)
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
  return `${dat?.iterationHors}`;
};

const issueControler = (instans = 0, e = null) => {
  issueStore.filterIssueControllerMe(instans);
  state.span_is_me = eSelectSpan(state.span_is_me, e, 'active');
};

onMounted(() => {
  issueControler(1);
});
</script>
