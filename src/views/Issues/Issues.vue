<template>
  <div>
    <h3>{{ $tt('workType.objectives') }}</h3>
    <div class="head_block">
      <div class="block">
        <DatePicterRange @unmount="changeDatePicterRange" />
      </div>
      <button v-if="state.hasAcess" class="btn-add btn" @click="addIssue">
        Дать задачу
      </button>
    </div>
    <IssueForMe v-if="!state.loader" />

    <IssueMy v-if="!state.loader" />

    <IssueController v-if="!state.loader" />

    <div>
      <h3>{{ $tt('workType.companyWideTasks') }}</h3>
      <div class="type-issue">
        <span class="first_span">Новые</span>
        <span>В работе</span>
        <span>Просроченные</span>
        <span>Выполненные</span>
        <span>Все</span>
      </div>
      <div class="table-scroll" style="margin-left: 5px">
        <table>
          <thead>
            <tr>
              <th>№</th>
              <th>Дата задачи</th>
              <th>Источник</th>
              <th>Контролер</th>
              <th>Примечание</th>
              <th>Выполнить до</th>
              <th>Статус</th>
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
    />
    <Loader v-if="state.loader" />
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
