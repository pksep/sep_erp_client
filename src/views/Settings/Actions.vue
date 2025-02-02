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
          @unmount="filterType"
          :arr-data="state.listEntity"
          :pos="'y'"
        />
      </div>

      <TableAction
        ref="tableActionRef"
        :responsible-user-id="state.responsibleUserId"
        :actions="state.actions"
        :type="state.entityType"
        :type-objects="ActionEntityTypes"
      />
    </div>
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmountUser"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import ModalUsersList from '@/components/Users/ModalListUser';
import TableAction from '@/components/Actions/TableAction';
import { reactive, ref } from 'vue';
import { random } from 'lodash';
import { ActionEntityTypes, ModelUser } from '@sep-erp-server/zod-shared';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const state = reactive({
  listEntity: Object.keys(ActionEntityTypes).map(el => t(`entityNames.${el}`)),
  loader: false,
  keyModalUser: 0,
  responsibleUserId: null,
  entityType: null,
  actions: [],
  selectUserIndex: null
});

const tableActionRef = ref(null);

/**
 * set_for_kits - Для выбора исполнителя для набора, передается с индексом
 * filter_responsible - пользователь по которому будут отсортированы наборы
 */
const selectUser = (typeOpen = 'set_for_kits', inx = null): void => {
  if (typeOpen === 'set_for_kits') state.selectUserIndex = inx;
  state.keyModalUser = random(1, 999);
};

const clearFilters = (): void => {
  tableActionRef.value.clearMarksFilters();
  state.responsibleUserId = null;
  state.entityType = 1;
  filterType(1);
};

const filterType = (type: number) =>
  type === 1
    ? (state.entityType = null)
    : (state.entityType = Object.keys(ActionEntityTypes)[type - 2]);

const unmountUser = async (user: ModelUser): Promise<void> => {
  state.responsibleUserId = user?.id;
};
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
