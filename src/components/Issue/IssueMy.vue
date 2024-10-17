<template>
  <div>
    <h3>{{ $tt('workType.tasksFromMe') }}</h3>
    <div class="type-issue">
      <span class="first_span" @click="issueMy(1)">Новые</span>
      <span @click="e => issueMy(2, e.target)">В работе</span>
      <span @click="e => issueMy(3, e.target)">Просроченные</span>
      <span @click="e => issueMy(4, e.target)">Выполненные</span>
      <span @click="e => issueMy(0, e.target)">Все</span>
    </div>
    <div class="table-scroll" style="margin-left: 5px">
      <table>
        <thead>
          <tr>
            <th>№</th>
            <th>Дата задачи</th>
            <th>Источник</th>
            <th>Исполнитель</th>
            <th>Контролер</th>
            <th>Примечание</th>
            <th>Привязка</th>
            <th>Срочность</th>
            <th>Выполнить до</th>
            <th>Статус</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="issue of state.getMyIssues"
            :key="issue"
            @click="showIssue(issue)"
            class="td-row"
          >
            <td class="center">{{ issue.name.split('от')[0].slice(1, 2) }}</td>
            <td class="center">{{ issue.dateUse }}</td>
            <td>{{ issue.sourse ? JSON.parse(issue.sourse).login : '' }}</td>
            <td>
              <select class="select-small">
                <option v-for="us in issue.users" :value="us.id" :key="us">
                  {{ us.login }}
                </option>
              </select>
            </td>
            <td>
              <select class="select-small">
                <option
                  v-for="us in issue.controllers"
                  :value="us.id"
                  :key="us"
                >
                  {{ us.login }}
                </option>
              </select>
            </td>
            <td>{{ issue.description }}</td>
            <td>
              <select class="select-small">
                <option
                  v-for="us in JSON.parse(issue.izdList)"
                  :value="us.id"
                  :key="us"
                >
                  {{ us.name }}
                </option>
              </select>
            </td>
            <td class="center">{{ state.srokList[issue.srok] }}</td>
            <td>{{ dateIncrementHours(issue.dateUse, issue.normTime) }}</td>
            <td>{{ issue.status }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <ModalAddIssue
      v-if="state.showAddIssue"
      :key="state.keyAddIssue"
      @unmount="unmount_issue"
      :editIssue="state.selectedIssue"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { dateIncrementHors } from '@/utils/';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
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
