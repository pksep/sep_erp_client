<template>
  <div>
    <h3>Действия пользователей</h3>
    <div class="main-block">
      <div class="filters">
        <div class="filter-resp">
          <button class="btn-small btn-del" @click="clearFilters">
            Сбросить фильтры
          </button>
        </div>
        <div class="filter-resp-body">
          <div class="filter-resp">
            <strong style="margin-left: 20px">Сотрудник:</strong>
            <img
              src="@/assets/img/link.jpg"
              @click="selectUser('filter_responsible')"
              class="link_img"
              atl="Показать"
            />
          </div>
        </div>
        <MiniNavigation
          v-if="state.objectActionTypesValues.length"
          @unmount="filterType"
          :arrData="state.objectActionTypesValues"
          :pos="'y'"
        />
      </div>

      <TableAction
        ref="tableActionRef"
        :responsibleUserId="state.responsibleUserId"
        :actions="state.actions"
        :type="state.type_object"
        :typeObjects="state.objectActionTypes"
      />
    </div>
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmount_user"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import ModalUsersList from '@/components/Users/ModalListUser';
import TableAction from '@/components/Actions/TableAction';
import { onMounted, reactive, ref } from 'vue';
import { useActionsStore } from '@/stores/actions';
import { random } from 'lodash';

const actionsStore = useActionsStore();
const state = reactive({
  objectActionTypes: [],
  objectActionTypesValues: [],
  loader: false,
  keyModalUser: 0,
  responsibleUserId: null,
  type_object: null,
  actions: [],
  selectUserIndex: null
});

const tableActionRef = ref(null);

/**
 * set_for_kits - Для выбора исполнителя для набора, передается с индексом
 * filter_responsible - пользователь по которому будут отсортированы наборы
 */
const selectUser = (type_open = 'set_for_kits', inx = null) => {
  if (type_open === 'set_for_kits') state.selectUserIndex = inx;

  state.keyModalUser = random(1, 999);
};

const clearFilters = () => {
  console.log('hello');
  tableActionRef.value.clearMarksFilters();
  state.responsibleUserId = null;
  state.type_object = 1;
  filterType(1);
};

const filterType = async type => {
  if (type === 1) {
    state.type_object = null;
  } else {
    const type_object = Object.keys(state.objectActionTypes)[type - 2];
    state.type_object = type_object;
  }
};
const unmount_user = async user => {
  state.responsibleUserId = user?.id;
};
onMounted(async () => {
  state.loader = true;
  const result = await actionsStore.fetchActionTypesObject();

  if (result) {
    state.objectActionTypes = result;
    state.objectActionTypesValues = Object.values(result);
  }
  state.loader = false;
});
</script>
<style scoped>
.main-block {
  display: flex;
}
.filters {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}
</style>
