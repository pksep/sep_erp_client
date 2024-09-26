<template>
  <div>
    <h3>Создать стеллаж</h3>

    <div class="main-block">
      <div class="btn-control">
        <label class="label" for="deept">
          Глубина
          <input id="deept" type="number" v-model.number="state.deept" />
        </label>
        <div class="coordinates">
          <label for="x-size" class="label">
            Ширина стеллажа
            <input id="x-size" type="number" v-model.number="state.size.x" />
          </label>
          <label for="y-size" class="label">
            Высота стеллажа
            <input id="y-size" type="number" v-model.number="state.size.y" />
          </label>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { useRackStore } from '@/stores/rack';
import { computed, reactive, onBeforeMount } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const rackStore = useRackStore();

const state = reactive({
  loader: false,
  deept: 1,
  size: {
    x: 1,
    y: 1
  },
  shelfs: [
    {
      cells: [
        {
          width: 1,
          cbed_ids: [],
          detal_ids: [],
          product_ids: [],
          material_ids: []
        }
      ],
      height: 1
    }
  ],
  routeParamsId: computed(() => Number(route.params.id))
});
</script>

<style scoped>
.btn-control {
  display: flex;
}

.main-block {
  display: inline-flex;
  flex-direction: column;
}

.label {
  display: flex;
  flex-direction: column;
}
</style>
