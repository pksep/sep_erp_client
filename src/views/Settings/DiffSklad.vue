<template>
  <BasePage class="diff-sclad">
    <template #title>Дефицит на складе</template>

    <template #default>
      <div class="diff-sclad__content">
        <div class="diff-sclad__column">
          <div class="diff-sclad__main">
            <div class="diff-sclad__attr">
              <div class="diff-sclad__attr-title">
                Минимальный остаток (месячное потребление):
              </div>

              <YInputNumber min="0" class="diff-sclad__input" />
            </div>

            <div class="diff-sclad__attr">
              <div class="diff-sclad__attr-title">
                Рекомендуемый остаток (месячное потребление):
              </div>

              <YInputNumber min="0" class="diff-sclad__input" />
            </div>
          </div>

          <YButton class="diff-sclad__button">Обновить</YButton>
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDeficitStore } from '@/stores/deficit';
import BasePage from '@/components/BasePage/BasePage';

const authStore = useAuthStore();
const deficitStore = useDeficitStore();
const state = reactive({
  minRemainder: 0,
  recommendedRemainder: 0,
  id: null,
  loader: false,

  updateDeficit: false,
  getDeficit: computed(() => deficitStore.getDeficit),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'deficit', true)
  )
});

const update = () => {
  if (
    isNaN(state.minRemainder) ||
    isNaN(state.recommendedRemainder) ||
    state.minRemainder > 1 ||
    state.recommendedRemainder > 1
  ) {
    if (state.getDeficit) {
      state.minRemainder = state.getDeficit.minRemainder;
      state.recommendedRemainder = state.getDeficit.recommendedRemainder;
    }
    return false;
  }
  state.updateDeficit = true;
};

const setUpdate = async () => {
  state.loader = true;
  await deficitStore.fetchUpdateDeficit({
    minRemainder: Number(state.minRemainder),
    recommendedRemainder: Number(state.recommendedRemainder),
    id: state.id
  });
  state.loader = false;

  state.updateDeficit = false;
};

onMounted(async () => {
  state.loader = true;
  await deficitStore.fetchDeficit();
  state.loader = false;

  if (state.getDeficit.length) {
    state.minRemainder = state.getDeficit.minRemainder;
    state.recommendedRemainder = state.getDeficit.recommendedRemainder;
    state.id = state.getDeficit.id;
  }
});
</script>

<style scoped>
.diff-sclad {
  --base-page-font-size: 16px;
}
.diff-sclad__content {
  display: flex;
  justify-content: flex-start;
}

.diff-sclad__column,
.diff-sclad__attr {
  display: flex;
  flex-direction: column;
}

.diff-sclad__column {
  gap: 10px;
}

.diff-sclad__main {
  padding: 20px;
  background-color: var(--white);
  display: flex;
  gap: 25px;
  border-radius: 5px;
}

.diff-sclad__attr {
  gap: 10px;
}

.diff-sclad__attr-title {
  color: #181818;
}

.diff-sclad__input {
  min-width: 300px;
  width: 100%;

  background-color: var(--blue15);
}

.diff-sclad__button {
  align-self: flex-end;
  padding: 11.5px 13px;
}
</style>
