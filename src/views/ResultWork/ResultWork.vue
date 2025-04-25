<template>
  <main class="result-work" data-testid="ResultWork">
    <h3 class="result-work__title" data-testid="ResultWork-Title">
      Результаты работы
    </h3>
    <div
      class="result-work__responsible-block"
      data-testid="ResultWork-ResponsibleBlock"
    >
      <YCalendar
        is-range
        data-testid="ResultWork-ResponsibleBlock-Calendar"
        :range="state.dateRange"
        @change="changeDatePicker"
      />

      <YButton
        :class="[
          'result-work__responsible-select-employee',
          { active: state.openModal }
        ]"
        type="outline"
        size="large"
        data-testid="ResultWork-ResponsibleBlock-SelectEmployee"
        @click="selectUser"
      >
        Сотрудники:
        <div class="result-work__responsible-select-employee-popover">
          <YBadges
            class="result-work__responsible-select-employee__badge"
            disabled
            :type="state.userInitials != 'Все' ? 'blue' : 'default'"
            :text="
              state.userInitials != 'Все'
                ? state.userInitials[0]
                : state.userInitials
            "
          />
          <YPopoverHover v-if="state.userInitials != 'Все'">
            <YBadges
              :text="state.userInitials[0]"
              type="blue"
              choosed
              @choose="clearOneUser"
            />
          </YPopoverHover>
        </div>
        <div
          class="result-work__responsible-select-employee-counter"
          v-if="state.countUsers > 0"
        >
          <span> +{{ state.countUsers }}</span>
          <YPopoverHover
            class="result-work__responsible-select-employee__popover"
          >
            <template v-for="(item, inx) in state.userInitials" :key="inx">
              <YBadges
                v-if="inx > 0"
                :text="item"
                type="blue"
                choosed
                @choose="clearOneUser"
              />
            </template>
          </YPopoverHover>
        </div>
        <YButton
          v-if="state.userInitials != 'Все'"
          size="small"
          type="ghost"
          @click="clearUsers"
        >
          <YIcon name="cross-large" width="16" height="16" />
        </YButton>
      </YButton>
      <YSelectFilter
        title="Вид операции:"
        data-testid="ResultWork-ResponsibleBlock-SelectOperation"
        :enable-clear-all="state.isClearFilter"
        class="result-work__responsible-select-list"
        no-option-text="Все"
        :default-option="state.selectTypeOperation"
        :options="state.allTypeOperations"
        @change="selectOperation"
      />
      <YButton
        type="primary"
        size="small"
        :disabled="state.isClearDisabled"
        @click="clearResponsibleUser"
        data-testid="ResultWork-ResponsibleBlock-Clear"
      >
        Сбросить
      </YButton>
    </div>
    <TableResultWorkers
      v-if="!state.loader"
      v-model="state.obj"
      :date-range="state.dateRange"
    />
    <ModalUsersList
      v-show="state.openModal"
      :open-modal="state.openModal"
      :users-list="state.obj.userIds"
      :data-testid="`ResultWork-ModalUsersList${random(1, 999)}`"
      @close="state.openModal = false"
    />
  </main>
  <YLoader data-testid="ResultWork-Loader" v-if="state.loader" />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';

import TableResultWorkers from '@/components/ResultWork/Table.vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { useOperationStore } from '@/stores/operation';
import { getDefaultDate, areDatesEqual } from '@/utils';

import type { IRangeForDatePicker } from 'sep-yui';
import { useRoute } from 'vue-router';
import { useUsersStore } from '@/stores/users';

const operationStore = useOperationStore();
const userStore = useUsersStore();
const route = useRoute();

const state = reactive({
  obj: {
    users: [],
    typeOperation: null,
    userIds: null,
    updateData: false
  },
  userInitials: 'Все' as Array<string> | string,
  selectTypeOperation: 'Все',
  noOpenModal: false,
  countUsers: 0,
  loader: true,
  dateRange: getDefaultDate(),
  isClearDisabled: true,
  isClearFilter: false,
  openModal: false,
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  allTypeOperations: [],
  keyModalUser: 0
});

const selectUser = (): void => {
  setTimeout(() => (state.noOpenModal = false), 100);
  if (!state.noOpenModal) state.openModal = true;
};

watch(
  () => [state.selectTypeOperation, state.userInitials, state.dateRange],
  () => {
    const date = getDefaultDate();
    if (
      state.selectTypeOperation === 'Все' &&
      state.userInitials === 'Все' &&
      areDatesEqual(state.dateRange.start, date.start) &&
      areDatesEqual(state.dateRange.end, date.end)
    ) {
      state.isClearDisabled = true;
      state.isClearFilter = false;
    } else {
      state.isClearDisabled = false;
    }
  }
);

const clearUsers = (): void => {
  state.userInitials = 'Все';
  state.obj.userIds = null;
  state.countUsers = 0;
  state.noOpenModal = true;
};

const clearOneUser = (_: boolean, text: string): void => {
  state.userInitials =
    Array.isArray(state.userInitials) &&
    state.userInitials.filter(initial => initial != text);

  state.countUsers--;

  state.obj.userIds = state.obj.users
    .filter(user => user.login !== text && state.obj.userIds.includes(user.id))
    .map(user => user.id);

  if (state.countUsers < 0) {
    state.obj.userIds = null;
    state.userInitials = 'Все';
  }

  state.noOpenModal = true;
};

const clearResponsibleUser = (): void => {
  state.userInitials = 'Все';
  state.selectTypeOperation = 'Все';
  state.countUsers = 0;
  state.obj.userIds = null;
  state.obj.typeOperation = null;
  state.dateRange = getDefaultDate();
  state.isClearDisabled = true;
};

const selectOperation = (val: string): void => {
  state.obj.typeOperation = state.getTypeOperations.find(
    operation => operation.name === val
  )?.id;
  state.selectTypeOperation = val;
  state.isClearFilter = true;
};

const unmountUser = (user: any): void => {
  state.userInitials = user.length > 0 ? user.map(item => item.login) : 'Все';
  state.obj.userIds = user.map(item => item.id);
  state.countUsers = Math.max(0, user.length - 1);
};

const changeDatePicker = async (val: IRangeForDatePicker): Promise<void> => {
  if (val.start === null) {
    state.isClearDisabled = false;
    state.dateRange.end = val.end;
    state.dateRange.start = null;
    return;
  }
  if (val.end === null) {
    state.isClearDisabled = false;
    state.dateRange.start = val.start;
    state.dateRange.end = null;
    return;
  }
  state.dateRange = val;
};

onMounted(async () => {
  await operationStore.getAllTypeOperations(true);
  state.allTypeOperations = state.getTypeOperations.map(
    operation => operation.name
  );

  const responsibleUserId = Number(route.query?.userId);
  if (responsibleUserId) {
    const user = await userStore.getUserById(responsibleUserId);

    user && unmountUser([user]);
  }

  state.loader = false;
});
</script>

<style scoped>
.result-work {
  display: grid;
  justify-content: start;
  gap: 15px;
}

.result-work__title {
  font-size: 16px;
  color: var(--text-black);
  margin: 0;
  margin-top: 10px;
}

.result-work__responsible-block {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 10px;
}

button.button-yui-kit.outline-yui-kit.result-work__responsible-select-employee {
  border-radius: 10px;
  padding: 10px 13px;
  border-color: var(--border-grey);
  color: var(--text-grey);
  background: var(--white);
  font-size: 14px;
  &:hover {
    border-color: var(--border-blue);
  }
  &:focus-visible,
  &:focus {
    border-color: var(--border-grey);
  }
  &.active {
    cursor: pointer;
    color: var(--text-blue);
    border-color: var(--border-blue);
  }
}

.result-work__responsible-select-list {
  & :deep(.filter__header) {
    padding-block: 11px;
    width: inherit;
    max-width: calc(161px + 20ch);
  }

  & :deep(.filter__options) {
    max-height: 425px;
  }
}

:deep(button.date-picker-yui-kit__header-btn),
button.result-work__responsible-select-employee {
  & button.ghost-yui-kit {
    padding: 0;
    margin: 0;
    min-height: 24px;
  }
}

button.result-work__responsible-select-employee {
  & button.ghost-yui-kit {
    padding: 2px;
    min-height: 20px;
    & :deep(svg.icon-yui-kit) > g > path {
      stroke-width: 1.5;
    }
  }
}
.result-work__responsible-select-list :deep(button.ghost-yui-kit) {
  min-height: auto;
}

.result-work__responsible-select-employee-popover,
.result-work__responsible-select-employee-counter {
  position: relative;
  &:hover,
  &:focus {
    & .popover-hover-yui-kit {
      display: grid;
      gap: 5px;
    }
  }
  & .popover-hover-yui-kit {
    display: none;
    max-height: 225px;
    overflow-y: auto;
  }
}

.result-work__responsible-select-employee-counter {
  color: var(--grey6);
  &:hover,
  &:focus {
    color: var(--border-blue);
  }
}
</style>
