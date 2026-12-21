<template>
  <BasePage
    id="production"
    class="production"
    data-testid="Production"
    @unmount-support="startTour"
  >
    <template #title> Производство </template>

    <template #default>
      <div class="production__container" data-testid="Production-Container">
        <div class="production__nav" data-testid="Production-Container-Nav">
          <RouterLink
            v-permission-disabled="PRODUCTION_METALWORKING_PERMISSIONS.view"
            class="poduction__link"
            data-testid="Production-Container-Nav-Metalloworking"
            data-tour-id="Production-Nav-Metal"
            :to="{ name: 'metalloworking' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-Metalloworking-CardMO"
            >
              Металлообработка
            </YCard>
          </RouterLink>

          <RouterLink
            v-permission-disabled="PRODUCTION_ASSEMBLY_PERMISSIONS.view"
            class="poduction__link"
            data-testid="Production-Container-Nav-Assembly"
            data-tour-id="Production-Nav-Assembly"
            :to="{ name: 'assembly' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-Assembly-CardAssembly"
            >
              Сборка
            </YCard>
          </RouterLink>

          <RouterLink
            v-permission-disabled="PRODUCTION_TASKS_VIEW_PERMISSION"
            class="poduction__link"
            data-testid="Production-Container-Nav-ProductionTask"
            data-tour-id="Production-Nav-Tasks"
            :to="{ name: 'production-task' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-ProductionTask-Card"
            >
              Производственные <br />
              задания
            </YCard>
          </RouterLink>

          <RouterLink
            v-permission-disabled="PRODUCTION_ONLINE_BOARD_VIEW_PERMISSION"
            class="poduction__link"
            data-testid="Production-Container-Nav-OnlineBoard"
            data-tour-id="Production-Nav-OnlineBoard"
            :to="{ name: 'production-online-board' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-OnlineBoard-Card"
            >
              Онлайн табло
            </YCard>
          </RouterLink>

          <RouterLink
            v-permission-disabled="PRODUCTION_BOARD_VIEW_PERMISSION"
            class="poduction__link"
            data-testid="Production-Container-Nav-OnlineBoardProduction"
            data-tour-id="Production-Nav-OnlineBoard-PT"
            :to="{ name: 'production-board-production' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-OnlineBoardProduction-Card"
            >
              Онлайн табло по пз
            </YCard>
          </RouterLink>

          <RouterLink
            v-permission-disabled="
              PRODUCTION_BOARD_METALWORKING_VIEW_PERMISSION
            "
            class="poduction__link"
            data-testid="Production-Container-Nav-OnlineBoardProductionMO"
            data-tour-id="Production-Nav-OnlineBoard-MO"
            :to="{ name: 'production-board-production-mo' }"
          >
            <YCard
              class="poduction__card"
              data-testid="Production-Container-Nav-OnlineBoardProductionMO-Card"
            >
              Онлайн табло для МО по ПЗ Сборки
            </YCard>
          </RouterLink>
        </div>

        <div class="production__row" data-testid="Production-Container-Row">
          <Accordion
            class="production__accordion"
            data-tour-id="Production-Accordion-Workload"
            title="Загрузка оборудования"
            :open="isWorkloadOpen"
            :type="AccordionTypeEnum.white"
            @unmount-toggle="isWorkloadOpen = $event"
          >
            <WorkloadBody
              class="production__workload"
              data-tour-id="WorkloadBody"
            />
          </Accordion>
        </div>

        <div class="production__row" data-testid="Production-Container-Row">
          <div class="production__accordions">
            <Accordion
              class="production__accordion"
              data-testid="Production-Container-Row-Accordion-UserByProductionTask"
              data-tour-id="Production-Accordion-Users"
              title="Исполнители по производственным заданиям"
              :open="state.isProductionOpen"
              :type="AccordionTypeEnum.white"
              @unmount-toggle="
                isOpen => unmountToggleAccordion(isOpen, 'isProductionOpen')
              "
            >
              <BodyUserByProductionTask
                v-if="state.isProductionOpen || isProductionLoaded"
                class="production__user-by-production production__body"
                data-testid="Production-Container-Row-Accordion-UserByProductionTask-Body"
              />
            </Accordion>

            <Accordion
              class="production__accordion"
              data-testid="Production-Container-Row-Accordion-EquipmentByProductionTask"
              data-tour-id="Production-Accordion-Equipment"
              title="Оборудование по производственным заданиям металлообработки"
              :open="state.isEquipmentsOpen"
              :type="AccordionTypeEnum.white"
              @unmount-toggle="
                isOpen => unmountToggleAccordion(isOpen, 'isEquipmentsOpen')
              "
            >
              <BodyEquipmentByProductionTask
                v-if="state.isEquipmentsOpen || isEquipmentLoaded"
                class="production__user-by-production production__body"
                data-testid="Production-Container-Row-Accordion-EquipmentByProductionTask-Body"
              />
            </Accordion>
          </div>

          <div class="production__accordions">
            <Accordion
              class="production__accordion"
              data-testid="Production-Container-Row-Accordion-ResultWork"
              data-tour-id="Production-Accordion-Results"
              title="Результаты работ"
              :open="state.isResultOpen"
              :type="AccordionTypeEnum.white"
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
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { reactive, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { EnumSubdivision } from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import BodyUserByProductionTask from '@/components/Production/BodyUserByProductionTask.vue';
import BodyEquipmentByProductionTask from '@/components/Production/BodyEquipmentByProductionTask.vue';
import BodyProductionResultWork from '@/components/Production/BodyProductionResultWork.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import { useOnboardingStore } from '@/stores/onboarding';
import { productionTour } from '@/views/Production/production.tour';
import WorkloadBody from '@/components/ProductionTask/Workload/WorkloadBody.vue';
import { hasWorkloadQuery } from '@/components/ProductionTask/Workload/extension/workload-query';
import {
  PRODUCTION_ASSEMBLY_PERMISSIONS,
  PRODUCTION_BOARD_METALWORKING_VIEW_PERMISSION,
  PRODUCTION_BOARD_VIEW_PERMISSION,
  PRODUCTION_METALWORKING_PERMISSIONS,
  PRODUCTION_ONLINE_BOARD_VIEW_PERMISSION,
  PRODUCTION_TASKS_VIEW_PERMISSION
} from '@/utils/permissions/permission-policies';

const onboardingStore = useOnboardingStore();
const route = useRoute();

const isWorkloadOpen = ref(hasWorkloadQuery(route.query));
const isProductionLoaded = ref(false);
const isEquipmentLoaded = ref(false);

const state = reactive({
  allSubdivisionTypes: [
    EnumSubdivision.Assemble,
    EnumSubdivision.Sclad,
    EnumSubdivision.Metaloworking
  ],

  subdivisonType: EnumSubdivision.Assemble,
  selectUserIds: [],
  isProductionOpen: false,
  isResultOpen: true,
  isEquipmentsOpen: false
});

// Ссылка с фильтрами открывает блок. Очистка фильтров оставляет его открытым.
watch(
  () => hasWorkloadQuery(route.query),
  (hasFilters): void => {
    if (hasFilters) isWorkloadOpen.value = true;
  }
);

watch(
  () => [state.isProductionOpen, state.isEquipmentsOpen],
  ([isProductionOpen, isEquipmentsOpen]) => {
    if (isProductionOpen) isProductionLoaded.value = true;
    if (isEquipmentsOpen) isEquipmentLoaded.value = true;
  },
  { immediate: true }
);

const unmountToggleAccordion = (
  isOpen: boolean,
  key: 'isProductionOpen' | 'isResultOpen' | 'isEquipmentsOpen'
): void => {
  state[key] = isOpen;
};

const startTour = () => {
  onboardingStore.runTour('production');
};

onMounted(() => {
  onboardingStore.registerTour('production', productionTour);
});
</script>

<style scoped>
:global(body) {
  overflow-y: scroll;
}

.production__container,
.production__accordions {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.production__nav {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;

  padding: 15px;

  background-color: var(--surface-overlay);
  border-radius: 5px;
}

.production .poduction__card {
  height: 75px;
  width: 250px;

  background-color: var(--surface-input-secondary);
  box-shadow: none;
  text-align: center;
}

.production__row {
  display: flex;
  align-items: flex-start;
  gap: 15px;
}
.production__accordion {
  width: 100%;
  --accordion-title-font-weight: 400;
  --accordion-gap: 15px;

  overflow: auto;
  scrollbar-width: none;
  flex-grow: 1;
}

.production__body {
  width: 100%;
  min-height: calc(100vh - 476px);
}

.production__accordion::-webkit-scrollbar {
  display: none;
}

.production__accordions:first-child {
  width: 60%;
}

.production__accordions {
  /* Ширину колонки задаёт layout, а не содержимое появившейся таблицы. */
  min-width: 0;
}

.production__accordions:last-child {
  width: 40%;
}

@media (max-width: 1300px) {
  .production__row {
    flex-direction: column;
  }

  .production__accordions:first-child {
    width: 100%;
  }

  .production__accordions:last-child {
    width: 100%;
  }
}
</style>
