<template>
  <div>
    <h3>10. Настройки для отображения</h3>
    <div class="block">
      <div>
        <span>Минимальный остаток: </span>
        <p>
          <input type="text" v-model="state.minRemainder" @keyup="update" />
          <span>мес. потребление</span>
        </p>
      </div>
      <div>
        <span>Рекомендуемый остаток: </span>
        <p>
          <input
            type="text"
            v-model="state.recommendedRemainder"
            @keyup="update"
          />
          <span>мес. потребление</span>
        </p>
      </div>
    </div>
    <div class="container__out-btn-control">
      <div
        class="btn-control out-btn-control"
        v-if="state.updateDeficit"
        style="margin-top: 30px"
      >
        <button
          v-if="state.hasAcess"
          class="btn-status btn-black"
          style="height: 0px"
          @click="setUpdate"
        >
          Обновить значения
        </button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';
import { useDeficitStore } from '@/stores/deficit.ts';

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
    state.minRemainder.length > 1 ||
    state.recommendedRemainder.length > 1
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
