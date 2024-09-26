<template>
  <div>
    <h3>Редактировать стеллаж</h3>
    {{ console.log(state.routeParamsId) }}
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
  size: {
    x: null,
    y: null
  },
  routeParamsId: computed(() => Number(route.params.id)),
  oneRack: computed(() => rackStore.oneRack)
});

onBeforeMount(async () => {
  state.loader = true;
  const rack = await rackStore.getOneRack(Number(route.params.id));

  state.size.x = rack.shelf[0].cells.length;
  state.size.y = rack.shelf.length;
  state.loader = false;
});
</script>

<style scoped></style>
