<template>
  <BasePage class="production" data-testid="Production">
    <template #title> Производство </template>

    <template #default>
      <div class="production__container" data-testid="Production-Container">
        <div class="production__nav" data-testid="Production-Container-Nav">
          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-Metalloworking"
            :to="{ name: 'Металлообработка' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-Metalloworking-CardMO"
            >
              Металлообработка
            </YCard>
          </RouterLink>

          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-Assembly"
            :to="{ name: 'Сборка' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-Assembly-CardAssembly"
            >
              Сборка
            </YCard>
          </RouterLink>

          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-ProductionTask"
            :to="{ name: 'Производственные задания' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-ProductionTask-Card"
            >
              Производственные задания
            </YCard>
          </RouterLink>

          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-OnlineBoard"
            :to="{ name: 'Онлайн табло' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-OnlineBoard-Card"
            >
              Онлайн табло
            </YCard>
          </RouterLink>

          <RouterLink
            class="poduction__link"
            data-testid="Production-Container-Nav-OnlineBoardProduction"
            :to="{ name: 'Онлайн Табло по ПЗ' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-OnlineBoardProduction-Card"
            >
              Онлайн табло по пз
            </YCard>
          </RouterLink>
        </div>

        <div class="production__row" data-testid="Production-Container-Row">
          <Accordion
            class="production__accordion"
            title="Пользователи по производственным заданиям"
            type="white"
            data-testid="Production-Container-Row-Accordion-UserByProductionTask"
            :open="state.isProductionOpen"
            @unmount-toggle="
              isOpen => unmountToggleAccordion(isOpen, 'isProductionOpen')
            "
          >
            <BodyUserByProductionTask
              class="production__user-by-production production__body"
              data-testid="Production-Container-Row-Accordion-UserByProductionTask-Body"
            />
          </Accordion>

          <Accordion
            class="production__accordion"
            title="Результат работ"
            type="white"
            data-testid="Production-Container-Row-Accordion-ResultWork"
            :open="state.isResultOpen"
            @unmount-toggle="
              isOpen => unmountToggleAccordion(isOpen, 'isResultOpen')
            "
          >
            <BodyProductionResultWork
              class="production__result-work production__body"
              data-testid="Production-Container-Row-Accordion-ResultWork-Body"
            />
          </Accordion>
        </div>
      </div>
    </template>
  </BasePage>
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
            @click="$router.push('/board-production')"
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
import { computed, reactive, onMounted, onBeforeMount } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProductionTaskStore } from '@/stores/production-task';
import { useRouter } from 'vue-router';
import Loader from '@/UI/Loader';
import print from 'print-js';
import { EnumSubdivision } from '@sep-erp-server/zod-shared';
import { $tt } from '@/utils/translate';
import BasePage from '@/components/BasePage/BasePage.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import BodyUserByProductionTask from '@/components/Production/BodyUserByProductionTask.vue';
import BodyProductionResultWork from '@/components/Production/BodyProductionResultWork.vue';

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
  loader: true,
  isProductionOpen: true,
  isResultOpen: true
});

const unmountToggleAccordion = (
  isOpen: boolean,
  key: 'isProductionOpen' | 'isResultOpen'
): void => {
  localStorage.setItem(key, String(isOpen));
  state[key] = isOpen;
};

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

const getLocalStorage = (): void => {
  const isProductionOpen = localStorage.getItem('isProductionOpen');
  const isResultOpen = localStorage.getItem('isResultOpen');

  state.isProductionOpen =
    isProductionOpen !== null
      ? isProductionOpen === 'false'
        ? false
        : true
      : true;
  state.isResultOpen =
    isResultOpen !== null ? (isResultOpen === 'false' ? false : true) : true;
};

onBeforeMount(() => {
  getLocalStorage();
});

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

/* ///////////////////// */

.production {
}
.production__container {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.production__nav {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;

  padding: 15px;

  background-color: var(--white);
  border-radius: 5px;
}

.production .poduction__card {
  height: 75px;
  width: 250px;

  background-color: var(--blue15);
  color: var(--black3);
  box-shadow: none;
}

.production__row {
  display: flex;
  align-items: flex-start;
  gap: 15px;
}
.production__accordion {
  --accordion-title-font-weight: 400;
  --accordion-gap: 15px;

  overflow: auto;
  scrollbar-width: none;
}

.production__body {
  min-height: calc(100vh - 392px);
}

.production__accordion::-webkit-scrollbar {
  display: none;
}

.production__accordion:first-child {
  flex: 1 1 clamp(300px, 56%, 100%);
}

.production__accordion:last-child {
  flex: 1 1 clamp(200px, 44%, 100%);
}

@media (max-width: 1300px) {
  .production__row {
    flex-direction: column;
  }
}
</style>
