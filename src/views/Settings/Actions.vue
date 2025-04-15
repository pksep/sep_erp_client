<template>
  <div data-testid="Actions">
    <h3 data-testid="Actions-Title-UserActions">Действия пользователей</h3>
    <div class="main-block" data-testid="Actions-BlockMain">
      <div class="filters" data-testid="Actions-Filters">
        <div class="filter-resp" data-testid="Actions-Button-FilterResponse">
          <button
            data-testid="Actions-Button-ClearFilters"
            class="btn-small btn-del"
            @click="clearFilters"
          >
            Сбросить фильтры
          </button>
        </div>
        <div
          class="filter-resp-body"
          data-testid="Actions-Button-FilterResponse-Body"
        >
          <div
            class="filter-resp"
            data-testid="Actions-Button-FilterResponse-User"
          >
            <strong
              data-testid="Actions-Label-ResponsibleUser"
              style="margin-left: 20px"
              >Сотрудник:</strong
            >
            <img
              data-testid="Actions-Image-SelectUser"
              src="@/assets/img/link.jpg"
              @click="selectUser('filter_responsible')"
              class="link_img"
              alt="Показать"
            />
          </div>
        </div>
        <MiniNavigation
          data-testid="Actions-Component-MiniNavigation"
          @unmount="filterType"
          :arr-data="state.listEntity"
          :pos="'y'"
        />
      </div>

      <TableAction
        data-testid="Actions-Component-TableAction"
        ref="tableActionRef"
        :responsible-user-id="state.responsibleUserId"
        :actions="state.actions"
        :type="state.entityType"
        :type-objects="ActionEntityTypes"
      />
    </div>
    <ModalUsersList
      v-if="state.showModalUser"
      :get-one="true"
      @close="state.showModalUser = false"
      :open-modal="state.showModalUser"
      :users-list="[state.responsibleUserId]"
      @unmount="unmountUser"
      :data-testid="`Actions-Component-ModalUsersList${state.keyModalUser}`"
    />
    <Loader data-testid="Actions-Component-Loader" v-if="state.loader" />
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
  showModalUser: false,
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
  state.showModalUser = true;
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
  state.keyModalUser = null;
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
