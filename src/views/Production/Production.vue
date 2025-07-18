<template>
  <div data-testid="Production-Container">
    <h3 data-testid="Production-Title">Производство</h3>
    <div>
      <div class="production__menu" data-testid="Production-Menu">
        <div data-testid="Production-Menu-Operations">
          <div
            class="type-operation"
            v-if="state.hasRoleAcess('metalloworking', 'read')"
            @click="$router.push('/metalloworking')"
            data-testid="Production-Menu-Operation-Metalloworking"
          >
            <img
              src="@/assets/icons/Production.png"
              alt=""
              class="icon-li"
              data-testid="Production-Menu-Operation-Metalloworking-Icon"
            />
            <span
              class="text-item"
              data-testid="Production-Menu-Operation-Metalloworking-Text"
              >{{ $tt('production.metalworking') }}</span
            >
          </div>
          <div
            class="type-operation"
            v-if="state.hasRoleAcess('assembly', 'read')"
            @click="$router.push('/assembly')"
            data-testid="Production-Menu-Operation-Assembly"
          >
            <img
              src="@/assets/icons/Аssembly.png"
              alt=""
              class="icon-li"
              data-testid="Production-Menu-Operation-Assembly-Icon"
            />
            <span
              class="text-item"
              data-testid="Production-Menu-Operation-Assembly-Text"
              >{{ $tt('production.assembly') }}</span
            >
          </div>
        </div>
        <div data-testid="Production-Menu-Additional">
          <div
            class="type-operation"
            @click="$router.push('/production-task')"
            data-testid="Production-Menu-Operation-ProductionTask"
          >
            Производственные задания
          </div>
          <div
            class="type-operation"
            @click="$router.push('/online-board')"
            data-testid="Production-Menu-Operation-OnlineBoard"
          >
            Онлайн табло
          </div>
          <div
            class="type-operation"
            @click="$router.push('/board/production')"
            data-testid="Production-Menu-Operation-OnlineBoard-production"
          >
            Онлайн табло по ПЗ
          </div>
        </div>
      </div>
    </div>

    <div class="table-block" data-testid="Production-TableBlock">
      <div class="employment__table" data-testid="Production-EmploymentTable">
        <div>
          <span class="bold" data-testid="Production-EmploymentTable-Title"
            >Действующие производственные задания</span
          >
          <div>
            <YDropdown
              class="drop-down__relative"
              :options="
                state.allSubdivisionTypes.map(subdivision =>
                  $tt(`userBlock.subdivision.${subdivision}`)
                )
              "
              :default-option="
                $tt(`userBlock.subdivision.${EnumSubdivision.Assemble}`)
              "
              @change="item => unmountChangeStatus(item)"
              :data-testid="`ResultWork-TypeDropdown`"
            />
          </div>

          <div class="scroll-table">
            <EmploymentTable
              v-if="state.getAllTaskForAllUser.length"
              :items="state.getAllTaskForAllUser"
              @unmount-online-tablo="openOperationTablo"
              @unmount-production-task="selectEmployment"
              data-testid="Production-EmploymentTable-Component"
            />
          </div>
          <button
            class="btn-small"
            @click="printPage"
            data-testid="MetalloworkingSclad-PrintControls-PrintButton"
          >
            Печать
          </button>
        </div>

        <div class="result-works-table" v-if="!state.loader">
          <ResultWorkTable
            :responsible-user-ids="state.selectUserIds"
            data-testid="Production-ResultWork-TaskTable"
          />
        </div>
      </div>
      <div
        class="current-task__table"
        data-testid="Production-CurrentTaskTable"
      >
        <div class="current-task-table">
          <span class="bold" data-testid="Production-CurrentTaskTable-Title"
            >Действующие производственные задания</span
          >
          <TaskTable
            :show-status="false"
            :responsible-user-ids="state.selectUserIds"
            data-testid="Production-CurrentTaskTable-Component"
          />
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import EmploymentTable from '@/views/Production/EmploymentTable';
import TaskTable from '@/views/Production/ProductionTask/TaskTable';
import ResultWorkTable from '@/views/Production/ProductionTask/ResultWorkTable.vue';
import { computed, reactive, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProductionTaskStore } from '@/stores/production-task';
import { useRouter } from 'vue-router';
import Loader from '@/UI/Loader';
import print from 'print-js';
import { EnumSubdivision } from '@sep-erp-server/zod-shared';
import { $tt } from '@/utils/translate';

const router = useRouter();

const authStore = useAuthStore();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  hasRoleAcess: computed(() => authStore.hasRoleAccess),
  getAllTaskForAllUser: computed(
    () => productionTaskStore.getAllTaskForAllUser
  ),
  allSubdivisionTypes: [
    EnumSubdivision.Assemble,
    EnumSubdivision.Sclad,
    EnumSubdivision.Metaloworking
  ],

  subdivisonType: EnumSubdivision.Assemble,
  selectUserIds: [],
  loader: true
});

const selectEmployment = (userId: number): void => {
  state.selectUserIds = userId ? [userId] : [];

  const { href } = router.resolve({ path: `/task-by-user/null/${userId}` });
  window.open(href, '_blank');
};

const openOperationTablo = (userId: number): void => {
  state.selectUserIds = userId ? [userId] : [];

  const { href } = router.resolve({ path: `/online-board/${userId}` });
  window.open(href, '_blank');
};

const unmountChangeStatus = async (val: string): Promise<void> => {
  switch (val) {
    case $tt(`userBlock.subdivision.${EnumSubdivision.Metaloworking}`):
      state.subdivisonType = EnumSubdivision.Metaloworking;
      break;
    case $tt(`userBlock.subdivision.${EnumSubdivision.Assemble}`):
      state.subdivisonType = EnumSubdivision.Assemble;
      break;
    case $tt(`userBlock.subdivision.${EnumSubdivision.Sclad}`):
      state.subdivisonType = EnumSubdivision.Sclad;
      break;
  }

  await productionTaskStore.fetchGetTaskForAllUser(state.subdivisonType);
};

const printPage = () => {
  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Действующие производственные задания',
    ignoreElements: [],
    font_size: '10pt'
  });
};

onMounted(async () => {
  // Получаем таски для всех пользоватлей
  await productionTaskStore.fetchGetTaskForAllUser(state.subdivisonType);
  state.loader = false;
});
</script>

<style scoped>
.production__menu,
.employment__table {
  width: 58%;
}

.drop-down__relative {
  width: 300px;
  position: relative;
}

:deep(.drop-down__relative .select-list-yui-kit__list) {
  width: 250px;
  max-height: max-content;
}

.production__menu > div {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.type-operation {
  width: 42%;
}

.current-task__table {
  width: 38%;
  margin-left: 10px;
}

.table-block {
  display: flex;
}

.current-task-table,
.result-works-table {
  margin-top: 10px;
}

.scroll-table {
  width: auto;
  height: 500px;
}
</style>
