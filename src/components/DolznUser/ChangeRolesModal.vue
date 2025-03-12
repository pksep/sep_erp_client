<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Смена должности</h3>
        <table data-testid="ChangeRolesModal-Table">
          <thead data-testid="ChangeRolesModal-Thead">
            <tr data-testid="ChangeRolesModal-Tr">
              <th data-testid="ChangeRolesModal-TableHeader-Number">№</th>
              <th
                class="width-350"
                data-testid="ChangeRolesModal-TableHeader-RoleName"
              >
                Название должности
              </th>
            </tr>
          </thead>
          <tbody data-testid="ChangeRolesModal-Tbody">
            <tr
              class="td-row"
              v-for="role in state.allRoles"
              :key="role.id"
              @click="e => clickRole(role, e.currentTarget)"
              :data-testid="`ChangeRolesModal-TableRow-Role${role.id}`"
            >
              <td :data-testid="`ChangeRolesModal-TableRow-Id${role.id}`">
                {{ role.id }}
              </td>
              <td :data-testid="`ChangeRolesModal-TableRow-Name${role.id}`">
                {{ role.name }}
              </td>
            </tr>
          </tbody>
        </table>
        <div
          class="container__out-btn-control"
          v-if="state.hasAcess"
          data-testid="ChangeRolesModal-BtnControl"
        >
          <div
            class="btn-control out-btn-control"
            data-testid="ChangeRolesModal-BtnControlOut"
          >
            <button
              class="btn-status btn-black"
              @click="
                () => {
                  emit('unmount', state.role);
                  destroyModalF();
                }
              "
              data-testid="ChangeRolesModal-SelectButton"
            >
              Выбрать
            </button>
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ChangeRolesModal-CancelButton"
            >
              Отменить
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /dolznuser
 * [DiscoveryConditions]:
 * Кликнул на 'Создать"
 */

import { computed, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useRolesStore } from '@/stores/roles';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import type { IDataTestidProp } from '@/utils/types/types';

const authStore = useAuthStore();
const rolesStore = useRolesStore();
const emit = defineEmits(['unmount']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  role: null,
  element: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'settings',
      'changeEverything',
      'positionEmployees',
      true
    )
  ),
  allRoles: computed(() => rolesStore.allRoles)
});

const props = defineProps<IDataTestidProp>();

const clickRole = (role, e) => {
  state.element = eSelectSpan(state.element, e);
  state.role = role;
};
</script>

<style scoped>
.right-menu-p > input {
  width: 70%;
}

.right-menu-p__description {
  position: relative;
  display: flex;
  align-items: flex-start;
  flex-direction: column;
}

.right-menu-p__description > textarea {
  width: 95%;
  resize: none;
}
</style>
