<template>
  <BasePage class="actions">
    <template #title>Действия пользователя</template>

    <template #default>
      <div class="actions__content">
        <div class="actions__filters">
          <YCalendar
            class="actions__calendar"
            is-range
            :range
            @cange="handleChange"
          />
        </div>

        <div class="actions__row">
          <CategoriesFilters
            :options="CategoriesOptions"
            class="actions__categories"
          />

          <TableActionNew class="actions__table" />
        </div>
      </div>
    </template>
  </BasePage>
  <!-- <div data-testid="Actions">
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
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmountUser"
      :data-testid="`Actions-Component-ModalUsersList${state.keyModalUser}`"
    />
    <Loader data-testid="Actions-Component-Loader" v-if="state.loader" />
  </div> -->
</template>
<script setup lang="ts">
// import ModalUsersList from '@/components/Users/ModalListUser';
// import TableAction from '@/components/Actions/TableAction';
import { onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableActionNew from '@/components/Actions/TableActionNew.vue';
import { IOption } from '@/components/interface';
import CategoriesFilters from '@/components/Actions/CategoriesFilters.vue';
import useCalendar from '@/extensions/use-calendar';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

const { t } = useI18n();
const { range, handleChange } = useCalendar({
  defaultRange: {
    start: new Date(2025, 0, 1),
    end: new Date()
  }
});

// const state = reactive({
//   listEntity: Object.keys(ActionEntityTypes).map(el => t(`entityNames.${el}`)),
//   loader: false,
//   keyModalUser: 0,
//   responsibleUserId: null,
//   entityType: null,
//   actions: [],
//   selectUserIndex: null
// });

const CategoriesOptions: IOption<ActionEntityTypes>[] = [
  {
    key: ActionEntityTypes.product,
    value: 'Изделие'
  }
];

// const tableActionRef = ref(null);

/**
 * set_for_kits - Для выбора исполнителя для набора, передается с индексом
 * filter_responsible - пользователь по которому будут отсортированы наборы
 */
// const selectUser = (typeOpen = 'set_for_kits', inx = null): void => {
//   if (typeOpen === 'set_for_kits') state.selectUserIndex = inx;
//   state.keyModalUser = random(1, 999);
// };

// const clearFilters = (): void => {
//   tableActionRef.value.clearMarksFilters();
//   state.responsibleUserId = null;
//   state.entityType = 1;
//   filterType(1);
// };

// const filterType = (type: number) =>
//   type === 1
//     ? (state.entityType = null)
//     : (state.entityType = Object.keys(ActionEntityTypes)[type - 2]);

// const unmountUser = async (user: ModelUser): Promise<void> => {
//   state.responsibleUserId = user?.id;
// };

onMounted(() => {
  actionsStore.clearAllActions();
});
</script>
<style scoped>
.actions {
}
.actions__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.actions__filters {
}

.actions__table {
  --table-body-max-height: 75vh;
}

.actions__row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.actions__categories {
  height: 80vh;
  width: 236px;
  flex-shrink: 0;
}

@media (min-height: 881px) {
  .actions__categories {
    height: 82vh;
  }
}

.actions__calendar :deep(.button-yui-kit) {
  display: none;
}

.actions__calendar :deep(.icon-yui-kit) {
  order: 1;
}
</style>
