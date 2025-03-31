<template>
  <div data-testid="DiffSklad">
    <h3 data-testid="DiffSklad-Title-DisplaySettings">
      10. Настройки для отображения
    </h3>
    <div class="block" data-testid="DiffSklad-Block">
      <div data-testid="DiffSklad-MinimalRemainder">
        <span data-testid="DiffSklad-MinimalRemainderText">
          Минимальный остаток:
        </span>
        <p data-testid="DiffSklad-MinimalRemainderParagraph">
          <input
            type="text"
            v-model="state.minRemainder"
            @keyup="update"
            data-testid="DiffSklad-Input-MinRemainder"
          />
          <span
            data-testid="DiffSklad-MinimalRemainderParagraph-MonthConsumption"
            >мес. потребление</span
          >
        </p>
      </div>
      <div
        data-testid="DiffSklad-MinimalRemainderParagraph-RecomendedRemainderWrapper"
      >
        <span
          data-testid="DiffSklad-MinimalRemainderParagraph-RecomendedRemainder"
          >Рекомендуемый остаток:
        </span>
        <p data-testid="DiffSklad-RecomendedRemainder-Paragraph">
          <input
            type="text"
            v-model="state.recommendedRemainder"
            @keyup="update"
            data-testid="DiffSklad-Input-RecommendedRemainder"
          />
          <span data-testid="DiffSklad-MonthConsumption">мес. потребление</span>
        </p>
      </div>
    </div>
    <div
      class="container__out-btn-control"
      data-testid="DiffSklad-ButtonControl"
    >
      <div
        class="btn-control out-btn-control"
        v-if="state.updateDeficit"
        style="margin-top: 30px"
        data-testid="DiffSklad-UpdateDeficit"
      >
        <button
          v-if="state.hasAcess"
          class="btn-status btn-black"
          style="height: 0px"
          @click="setUpdate"
          data-testid="DiffSklad-Button-UpdateValues"
        >
          Обновить значения
        </button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDeficitStore } from '@/stores/deficit';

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
.block > div * {
  margin: 5px;
}
.block > div input {
  width: 10px;
  padding: 5px;
}
.block > div {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
