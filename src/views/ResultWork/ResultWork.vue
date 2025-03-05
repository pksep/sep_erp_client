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
      <button
        v-if="state.responsibleUserId"
        @click="clearResponsibleUser"
        data-testid="ResultWork-Filter-RespButton"
      >
        Сбросить фильтр
      </button>
    </div>

    <TableResultWorkers
      v-if="!state.loader"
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
import { reactive } from 'vue';
import ModalUsersList from '@/components/Users/ModalListUser';

const state = reactive({
  loader: false,
  responsibleUserId: null,
  keyModalUser: 0
});

const selectUser = () => {
  state.keyModalUser = random(1, 999);
};

const clearResponsibleUser = () => {
  state.responsibleUserId = null;
};

const unmount_user = async user => {
  state.responsibleUserId = user?.id;
};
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
