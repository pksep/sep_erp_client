<template>
  <div>
    <h3>Производство</h3>
    <div>
      <div class="production__menu">
        <div>
          <div
            class="type-operation"
            v-if="hasRoleAcess('metalloworking', 'read')"
            @click="$router.push('/metalloworking')"
          >
            <img src="@/assets/icons/Production.png" alt="" class="icon-li" />
            <span class="text-item">{{ $tt('production.metalworking') }}</span>
          </div>
          <div
            class="type-operation"
            v-if="hasRoleAcess('assembly', 'read')"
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
        <EmploymentTable />
      </div>
      <div class="current-task__table">
        <CurrentTaskTable />
      </div>
    </div>
  </div>
</template>

<script setup>
import EmploymentTable from './EmploymentTable.vue';
import CurrentTaskTable from './CurrentTaskTable.vue';
import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';

const authStore = useAuthStore();
const hasRoleAcess = computed(() => authStore.hasRoleAccess());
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
