<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Смена должности</h3>
        <table>
          <thead>
            <tr>
              <th>№</th>
              <th class="width-350">Название должности</th>
            </tr>
          </thead>
          <tbody>
            <tr
              class="td-row"
              v-for="role in state.allRoles"
              :key="role.id"
              @click="e => clickRole(role, e.currentTarget)"
            >
              <td>{{ role.id }}</td>
              <td>{{ role.name }}</td>
            </tr>
          </tbody>
        </table>
        <div class="container__out-btn-control" v-if="state.hasAcess">
          <div class="btn-control out-btn-control">
            <button
              class="btn-status btn-black"
              @click="
                () => {
                  emit('unmount', state.role);
                  destroyModalF();
                }
              "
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
