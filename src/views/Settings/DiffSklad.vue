<template>
  <BasePage class="diff-sclad" data-testId="diffSclad">
    <template #title>Дефицит на складе</template>

    <template #default>
      <div class="diff-sclad__content" data-testId="diffSclad-Content">
        <div class="diff-sclad__column" data-testId="diffSclad-Content-Column">
          <div
            class="diff-sclad__main"
            data-testId="diffSclad-Content-Column-Main"
          >
            <div
              class="diff-sclad__attr"
              data-testId="diffSclad-Content-Column-Main-Attr-1"
            >
              <div
                class="diff-sclad__attr-title"
                data-testId="diffSclad-Content-Column-Main-Attr-1-AttrTitle"
              >
                Минимальный остаток (месячное потребление):
              </div>

              <YInputNumber
                min="0"
                v-model="state.model.minRemainder"
                class="diff-sclad__input"
                data-testId="diffSclad-Content-Column-Main-Attr-1-Input"
              />
            </div>

            <div
              class="diff-sclad__attr"
              data-testId="diffSclad-Content-Column-Main-Attr-2"
            >
              <div
                class="diff-sclad__attr-title"
                data-testId="diffSclad-Content-Column-Main-Attr-2-AttrTitle"
              >
                Рекомендуемый остаток (месячное потребление):
              </div>

              <YInputNumber
                min="0"
                v-model="state.model.recommendedRemainder"
                class="diff-sclad__input"
                data-testId="diffSclad-Content-Column-Main-Attr-2-Input"
              />
            </div>
          </div>

          <YButton
            :disabled="state.isOldValues || !state.hasAcess"
            class="diff-sclad__button"
            data-testId="diffSclad-Content-Column-Main-Button"
            @click="unmountsSetUpdate"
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
import { useDeficitStore } from '@/stores/deficit';
import BasePage from '@/components/BasePage/BasePage';
import { ModelDeficit } from '@sep-erp-server/zod-shared';
import { showMessage } from '@/utils';
import { isEqual } from 'lodash';

const authStore = useAuthStore();
const deficitStore = useDeficitStore();
const state = reactive<{
  id: null | number;
  loader: boolean;
  updateDeficit: boolean;
  model: {
    minRemainder: number;
    recommendedRemainder: number;
  };
  oldValue: {
    minRemainder: number;
    recommendedRemainder: number;
  };
  getDeficit: ComputedRef<ModelDeficit>;
  hasAcess: ComputedRef<boolean>;
  isOldValues: ComputedRef<boolean>;
}>({
  model: {
    minRemainder: 0,
    recommendedRemainder: 0
  },
  oldValue: {
    minRemainder: 0,
    recommendedRemainder: 0
  },
  id: null,
  loader: false,

  updateDeficit: false,
  getDeficit: computed(() => deficitStore.getDeficit),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'deficit', true)
  ),
  isOldValues: computed(() => isEqual(state.model, state.oldValue))
});

// const isOldValues = computed(() => isEqual(state.model, state.oldValue));

const unmountsSetUpdate = async () => {
  state.loader = true;
  const res = await deficitStore.fetchUpdateDeficit({
    minRemainder: state.model.minRemainder,
    recommendedRemainder: state.model.recommendedRemainder,
    id: state.id
  });

  if (res) {
    showMessage('', 'Дефицит обновлен', 's');
    state.oldValue.minRemainder = state.model.minRemainder;
    state.oldValue.recommendedremainder = state.model.recommendedRemainder;
  } else {
    showMessage('', 'Ошибка обновления дефицита', 'e');
  }
  state.loader = false;

  state.updateDeficit = false;
};

onMounted(async () => {
  state.loader = true;
  await deficitStore.fetchDeficit();

  state.loader = false;

  if (state.getDeficit) {
    state.model.minRemainder = state.getDeficit.minRemainder;
    state.model.recommendedRemainder = state.getDeficit.recommendedRemainder;
    state.oldValue.minRemainder = state.getDeficit.minRemainder;
    state.oldValue.recommendedRemainder = state.getDeficit.recommendedRemainder;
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
