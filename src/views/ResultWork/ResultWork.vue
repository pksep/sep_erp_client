<template>
  <div>
    <h3 data-testid="ResultWork-Title-Results">Результаты работы</h3>
    <div class="type-issue">
      <div class="filter-resp" data-testid="ResultWork-Filter-Resp">
        <strong
          style="margin-left: 20px"
          data-testid="ResultWork-Filter-RespLabel"
          >Фильтрация по сотрудникам:</strong
        >
        <img
          src="@/assets/img/link.jpg"
          @click="selectUser"
          class="link_img"
          atl="Показать"
          data-testid="ResultWork-Filter-RespImage"
        />
      </div>
      <div class="filter-resp" data-testid="ResultWork-Filter-Resp">
        <div data-testid="DeficitIzd-Deficits">
          <strong
            style="margin-left: 20px"
            data-testid="ResultWork-Filter-RespLabel"
            >Фильтрация по Операциям:</strong
          >
          <select
            class="select-small"
            v-model="state.selectTypeOperation"
            data-testid="DeficitIzd-DeficitsList"
          >
            <option
              v-for="(item, inx) of state.getTypeOperations"
              :key="inx"
              :value="item.id"
              :data-testid="`DeficitIzd-Deficits-Option${inx}`"
            >
              {{ item.name }}
            </option>
          </select>
        </div>
      </div>
      <button
        v-if="state.responsibleUserId || state.selectTypeOperation"
        @click="clearResponsibleUser"
        data-testid="ResultWork-Filter-RespButton"
      >
        Сбросить фильтр
      </button>
    </div>

    <TableResultWorkers
      v-if="!state.loader"
      :select-type-operation="state.selectTypeOperation"
      :responsible-user-id="state.responsibleUserId"
      data-testid="ResultWork-TableResultWorkers"
    />
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmount_user"
      :data-testid="`ResultWork-ModalUsersList${state.keyModalUser}`"
    />
    <Loader v-if="state.loader" data-testid="ResultWork-Loader" />
  </div>
</template>

<script setup lang="ts">
import TableResultWorkers from '@/components/ResultWork/Table';
import { random } from 'lodash';
import { computed, onBeforeMount, reactive } from 'vue';
import ModalUsersList from '@/components/Users/ModalListUser';
import { useOperationStore } from '@/stores/operation';
import { useRoute } from 'vue-router';

const operationStore = useOperationStore();
const route = useRoute();

const state = reactive({
  loader: false,
  responsibleUserId: computed(() => Number(route.query?.userId) || null),
  selectTypeOperation: null,
  keyModalUser: 0,
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const selectUser = () => {
  state.keyModalUser = random(1, 999);
};

const clearResponsibleUser = () => {
  state.responsibleUserId = null;
  state.selectTypeOperation = null;
};

const unmount_user = async user => {
  state.responsibleUserId = user?.id;
};

onBeforeMount(async () => {
  await operationStore.getAllTypeOperations(true);
});
</script>
<style scoped>
.block {
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
.block * {
  margin-left: 5px;
}
.block input {
  width: 90px;
}
.filter-resp {
  display: flex;
  align-items: center;
  gap: 5px;
}

.type-issue {
  display: flex;
  align-self: center;
  gap: 10px;
}
</style>
