<template>
  <BasePage>
    <template #title>{{ $tt('views.settings', 'priceHors') }}</template>

    <template #default>
      <div class="price-hors-page__content" data-testId="diffSclad-Content">
        <div
          class="price-hors-page__column"
          data-testId="diffSclad-Content-Column"
        >
          <div
            class="price-hors-page__main"
            data-testId="diffSclad-Content-Column-Main"
          >
            <PriceHorsTable
              v-model="horsElement"
              class="price-hors-page__table"
            />
          </div>

          <YButton
            :disabled="state.isOldValue || !state.hasAcess"
            class="price-hors-page__button"
            data-testId="diffSclad-Content-Column-Main-Button"
            @click="unmountsUpdate"
          >
            Обновить
          </YButton>
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, ComputedRef, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useNormHoursStore } from '@/stores/norm-hours';
import BasePage from '@/components/BasePage/BasePage.vue';
import PriceHorsTable from '@/components/PriceHors/PriceHorsTable.vue';
import usePriceHors from '@/extensions/price-hors/use-price-hors';

const authStore = useAuthStore();
const normHoursStore = useNormHoursStore();
const { horsElement, isOldValue, updateHors } = usePriceHors();

const state = reactive<{
  hasAcess: ComputedRef<boolean>;
  loader: boolean;
  isOldValue: ComputedRef<boolean>;
}>({
  loader: false,
  isOldValue: computed(() => isOldValue.value),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'normHours', true)
  )
});

const unmountsUpdate = async (): Promise<void> => {
  await updateHors();
};

onMounted(async () => {
  await normHoursStore.fetchGetNormHourse();
});
</script>
