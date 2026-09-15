<template>
  <BasePage data-tour-id="PriceHorsPage-Main" @unmount-support="startThisTour">
    <template #title>{{ $tt('views.settings.priceHors') }}</template>

    <template #default>
      <div class="price-hors-page__content" data-testid="diffSclad-Content">
        <div
          class="price-hors-page__column"
          data-testid="diffSclad-Content-Column"
        >
          <div
            class="price-hors-page__main"
            data-testid="diffSclad-Content-Column-Main"
          >
            <PriceHorsTable
              v-model="horsElement"
              class="price-hors-page__table"
            />
          </div>

          <YButton
            class="price-hors-page__button"
            data-testid="diffSclad-Content-Column-Main-Button"
            size="small"
            :disabled="isOldValue || !hasAcess"
            @click="unmountsUpdate"
            data-tour-id="PriceHorsPage-Button-Sohranit-1"
          >
            Сохранить
          </YButton>
        </div>
      </div>

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { priceHorsPageTour } from './price-hors-page.tour';
import { computed, onMounted, reactive } from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import BasePage from '@/components/BasePage/BasePage.vue';
import PriceHorsTable from '@/components/PriceHors/PriceHorsTable.vue';
import usePriceHors from '@/components/PriceHors/extensions/use-price-hors';
import { SETTINGS_NORM_HOURS_UPDATE_PERMISSION } from '@/utils/permissions/permission-policies';

const permissionsStore = usePermissionsStore();
const { horsElement, isOldValue, updateHors, getNormHourse } = usePriceHors();

const hasAcess = computed(() =>
  permissionsStore.canRequirement(SETTINGS_NORM_HOURS_UPDATE_PERMISSION)
);

const state = reactive<{
  loader: boolean;
}>({
  loader: false
});

const unmountsUpdate = async (): Promise<void> => {
  state.loader = true;
  await updateHors();
  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  await getNormHourse();
  state.loader = false;
});

const { startThisTour } = useTour('price-hors-page-tour', priceHorsPageTour);
</script>

<style scoped>
.price-hors-page {
  --base-page-font-size: 16px;
}
.price-hors-page__content {
  display: flex;
  justify-content: flex-start;
}

.price-hors-page__column,
.price-hors-page__attr {
  display: flex;
  flex-direction: column;
}

.price-hors-page__column {
  max-width: 560px;
  gap: 10px;
}

.price-hors-page__main {
  display: flex;
  gap: 25px;
  border-radius: 5px;
}

.price-hors-page__attr {
  gap: 10px;
}

.price-hors-page__input {
  min-width: 300px;
  width: 100%;
  font-size: 16px;
}

.price-hors-page__button {
  align-self: flex-end;
  padding: 11.5px 13px;
  height: 40px;
}
</style>
