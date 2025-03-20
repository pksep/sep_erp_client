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
        </div>
      </div>
    </div>

    <div class="table-block" data-testid="Production-TableBlock">
      <div class="employment__table" data-testid="Production-EmploymentTable">
        <div>
          <span class="bold" data-testid="Production-EmploymentTable-Title"
            >Действующие производственные задания</span
          >
          <div class="scroll-table">
            <EmploymentTable
              v-if="state.getAllTaskForAllUser.length"
              :items="state.getAllTaskForAllUser"
              data-testid="Production-EmploymentTable-Component"
            />
          </div>
        </div>

        <div class="result-works-table">
          <span class="bold" data-testid="Production-ResultWork-Title"
            >Результаты работ</span
          >
          <ResultWorkTable
            :items="[]"
            @click="selectRows"
            :showStatus="false"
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
            :items="state.getProductionTask"
            @click="selectRows"
            :showStatus="false"
            data-testid="Production-CurrentTaskTable-Component"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import EmploymentTable from '@/views/Production/EmploymentTable';
import TaskTable from '@/views/Production/ProductionTask/TaskTable';
import ResultWorkTable from '@/views/Production/ProductionTask/ResultWorkTable';
import { computed, reactive, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProductionTaskStore } from '@/stores/production-task';
import { StatusProductionTask } from '@/stores/enums/production-task';

const authStore = useAuthStore();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  hasRoleAcess: computed(() => authStore.hasRoleAccess),
  getAllTaskForAllUser: computed(() => productionTaskStore.getAllTaskForAllUser)
});

/**
 * @TODO функция не реализована.
 * @DATE 12.03.2025
 */
const selectRows = (data: any): void => {
  console.log(data);
};

onMounted(async () => {
  productionTaskStore.cleanProductionTask();
  await productionTaskStore.fetchGetProductionTaskPagination({
    page: 1,
    status: StatusProductionTask.active
  });

  // Получаем таски для всех пользоватлей
  await productionTaskStore.fetchGetTaskForAllUser();
});
</script>

<style scoped>
.production__menu,
.employment__table {
  width: 58%;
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
