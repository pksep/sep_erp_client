<template>
  <div>
    <h3>Действия пользователей</h3>
    <div class="main-block">
      <MiniNavigation
        v-if="state.objectActionTypesValues.length"
        @unmount="filterType"
        :arrData="state.objectActionTypesValues"
        :pos="'y'"
      />

      <TableAction
        :actions="state.actions"
        :typeObjects="state.objectActionTypes"
      />
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { useStore } from 'vuex';
import TableAction from '@/components/Actions/TableAction';
import { onMounted, reactive } from 'vue';
import { useActionsStore } from '@/stores/actions.ts';

const actionsStore = useActionsStore();
const store = useStore();
const state = reactive({
  objectActionTypes: [],
  objectActionTypesValues: [],
  loader: false,

  paramsFindActions: {
    type_object: null,
    responsible_id: null,
    id_object: null,
    offset: 0
  },

  actions: []
});

const filterType = async type => {
  if (type === 1) {
    state.paramsFindActions.type_object = null;
  } else {
    const type_object = Object.keys(state.objectActionTypes)[type - 2];
    state.paramsFindActions.type_object = type_object;
  }

  await fetchActions();
};

const fetchActions = async () => {
  try {
    state.loader = true;
    state.actions = await actionsStore.fetchActionsByObject(
      state.paramsFindActions
    );
    state.loader = false;
  } catch (err) {
    console.error(err);
  }
};

onMounted(async () => {
  state.loader = true;
  const result = await store.dispatch('fetchActionTypesObject');

  if (result) {
    state.objectActionTypes = result;
    state.objectActionTypesValues = Object.values(result);
  }
  await fetchActions();
  state.loader = false;
});
</script>
<style scoped>
.main-block {
  display: flex;
}
</style>
