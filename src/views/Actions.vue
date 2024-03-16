<template>
  <div>
    <h3>Действия пользователей</h3>
    <div class="main-block">
      <MiniNavigation
        v-if="objectActionTypesValues.length"
        @unmount="filterType"
        :key="update_mini_nav"
        :arrData="objectActionTypesValues"
        :pos="'y'"
      />

      <TableAction :actions="actions" :typeObjects="objectActionTypes" />
    </div>

    <Loader v-if="loader" />
  </div>
</template>
<script>
import { mapActions } from 'vuex';
import TableAction from '@/components/Actions/TableAction';

export default {
  data() {
    return {
      objectActionTypes: [],
      objectActionTypesValues: [],
      loader: false,

      paramsFindActions: {
        type_object: null,
        responsible_id: null,
        id_object: null,
        offset: 0,
      },

      actions: [],
    };
  },
  components: {
    TableAction,
  },
  methods: {
    ...mapActions(['fetchActionTypesObject', 'fetchActionsByObject']),
    async filterType(type) {
      if (type === 1) {
        this.paramsFindActions.type_object = null;
      } else {
        const type_object = Object.keys(this.objectActionTypes)[type - 2];
        this.paramsFindActions.type_object = type_object;
      }

      await this.fetchActions();
    },
    async fetchActions() {
      try {
        this.actions = await this.fetchActionsByObject(this.paramsFindActions);
      } catch (err) {
        console.error(err);
      }
    },
  },
  async mounted() {
    this.loader = true;
    const result = await this.fetchActionTypesObject();

    if (result) {
      this.objectActionTypes = result;
      this.objectActionTypesValues = Object.values(result);
    }
    await this.fetchActions();
    this.loader = false;
  },
};
</script>
<style scoped>
.main-block {
  display: flex;
}
</style>
