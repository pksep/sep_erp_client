<template>
  <div>
    <h3>Производство</h3>
    <div>
      <div class="production__menu">
        <div>
          <div
            class="type-operation"
            v-if="state.hasRoleAcess('metalloworking', 'read')"
            @click="$router.push('/metalloworking')"
          >
            <img src="@/assets/icons/Production.png" alt="" class="icon-li" />
            <span class="text-item">{{ $tt('production.metalworking') }}</span>
          </div>
          <div
            class="type-operation"
            v-if="state.hasRoleAcess('assembly', 'read')"
            @click="$router.push('/assembly')"
          >
            <img src="@/assets/icons/Аssembly.png" alt="" class="icon-li" />
            <span class="text-item">{{ $tt('production.assembly') }}</span>
          </div>
        </div>
        <div>
          <div class="type-operation" @click="$router.push('/production-task')">
            Производственные задания
          </div>
          <div class="type-operation" @click="$router.push('/online-board')">
            Онлайн табло
          </div>
        </div>
      </div>
    </div>

    <div class="table-block">
      <div class="employment__table">
        <span class="bold">Действующие производственные задания</span>
        <EmploymentTable
          v-if="state.getAllTaskForAllUser.length"
          :items="state.getAllTaskForAllUser"
        />
      </div>
      <div class="current-task__table">
        <span class="bold">Действующие производственные задания</span>
        <TaskTable
          :items="state.getProductionTask"
          @click="selectRows"
          :showStatus="false"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import EmploymentTable from '@/views/Production/EmploymentTable.vue';
import TaskTable from '@/views/Production/ProductionTask/TaskTable.vue';
import { computed, reactive, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';
import { useProductionTaskStore } from '@/stores/production-task';
import { StatusProductionTask } from '@/stores/enums/production-task';

const authStore = useAuthStore();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  hasRoleAcess: computed(() => authStore.hasRoleAccess),
  getAllTaskForAllUser: computed(() => productionTaskStore.getAllTaskForAllUser)
});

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
  width: 800px;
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
  width: 500px;
  margin-left: 10px;
}

.table-block {
  display: flex;
}
</style>
