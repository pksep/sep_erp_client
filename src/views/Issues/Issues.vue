<template>
  <div data-testid="Issues-Container">
    <h3 data-testid="Issues-ObjectivesTitle">
      {{ $tt('workType.objectives') }}
    </h3>
    <div class="head_block" data-testid="Issues-HeadBlock">
      <div class="block" data-testid="Issues-DateRangeBlock">
        <DatePicterRange
          data-testid="Issues-DatePicterRange"
          @unmount="changeDatePicterRange"
        />
      </div>
      <button
        v-if="state.hasAcess"
        class="btn-add btn"
        data-testid="Issues-AddIssueButton"
        @click="addIssue"
      >
        Дать задачу
      </button>
    </div>
    <IssueForMe v-if="!state.loader" data-testid="Issues-IssueForMe" />

    <IssueMy v-if="!state.loader" data-testid="Issues-IssueMy" />

    <IssueController
      v-if="!state.loader"
      data-testid="Issues-IssueController"
    />

    <div data-testid="Issues-CompanyWideTasksSection">
      <h3 data-testid="Issues-CompanyWideTasksTitle">
        {{ $tt('workType.companyWideTasks') }}
      </h3>
      <div class="type-issue" data-testid="Issues-TypeIssue">
        <span class="first_span" data-testid="Issues-NewTasks">Новые</span>
        <span data-testid="Issues-InProgressTasks">В работе</span>
        <span data-testid="Issues-OverdueTasks">Просроченные</span>
        <span data-testid="Issues-CompletedTasks">Выполненные</span>
        <span data-testid="Issues-AllTasks">Все</span>
      </div>
      <div
        class="table-scroll"
        style="margin-left: 5px"
        data-testid="Issues-TableScroll"
      >
        <table data-testid="Issues-Table">
          <thead data-testid="Issues-TableHead">
            <tr data-testid="Issues-TableHeadRow">
              <th data-testid="Issues-TableHead-Number">№</th>
              <th data-testid="Issues-TaskDate">Дата задачи</th>
              <th data-testid="Issues-Source">Источник</th>
              <th data-testid="Issues-Controller">Контролер</th>
              <th data-testid="Issues-Note">Примечание</th>
              <th data-testid="Issues-DueDate">Выполнить до</th>
              <th data-testid="Issues-Status">Статус</th>
            </tr>
          </thead>
        </table>
      </div>
    </div>
    <ModalAddIssue
      v-if="state.showAddIssue"
      :key="state.keyAddIssue"
      @unmount="unmount_issue"
      :editIssue="state.selectedIssue"
      :is_me="state.is_me"
      :data-testid="`Issues-ModalAddIssueVisible${state.keyAddIssue}`"
    />
    <Loader v-if="state.loader" data-testid="Issues-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import IssueMy from '@/components/Issue/IssueMy';
import ModalAddIssue from '@/components/Issue/ModalAddIssue';
import IssueForMe from '@/components/Issue/IssueForMe';
import DatePicterRange from '@/UI/DatePicterRange';
import IssueController from '@/components/Issue/IssueController';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useIssueStore } from '@/stores/issue';

const authStore = useAuthStore();
const issueStore = useIssueStore();
const state = reactive({
  showAddIssue: false,
  keyAddIssue: random(1, 999),
  is_me: null,
  srokList: ['Срочно', 'Нормально', 'Отложено', 'На контроль'],
  statusList: ['Новое', 'В работе', 'Просроченно', 'Выполнено'],
  selectedIssue: null,
  loader: false,
  span_is_me: null,
  span_to_me: null,
  span_controler_me: null,

  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() => authStore.hasRoleAccess('issue', 'changeEverything'))
});

const addIssue = () => {
  state.showAddIssue = true;
  state.keyAddIssue = random(1, 999);
  state.selectedIssue = null;
};

const unmount_issue = () => {
  state.selectedIssue = null;
};

const changeDatePicterRange = val => {
  console.log(val);
};

onMounted(async () => {
  state.loader = true;
  if (state.getAuth && state.getAuth.id)
    await issueStore.fetchIssueList(state.getAuth.id);

  state.loader = false;
});
</script>
<style scoped>
.select-small {
  border: none;
  background: white;
  min-width: 95%;
  max-width: 95%;
}
.block {
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
.block * {
  margin-left: 5px;
}
.block input {
  width: 90px;
}
.head_block {
  display: flex;
  align-items: center;
  align-content: center;
}
.head_block .block {
  width: 80%;
}
.btn {
  margin-top: 0px;
  margin-bottom: 0px;
}
</style>
