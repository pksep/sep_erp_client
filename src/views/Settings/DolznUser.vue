<template>
  <BasePage class="dolzn-user">
    <template #title> Должности сотрудников </template>

    <template #default> </template>
  </BasePage>
  <div data-testid="DolznUser">
    <h3 data-testid="DolznUser-Title-EmployeePositions">
      13. Должности сотрудников
    </h3>
    <div class="cont" data-testid="DolznUser-Cont">
      <table data-testid="DolznUser-Table">
        <thead data-testid="DolznUser-Table-Thead">
          <tr data-testid="DolznUser-TableHead-TableRow">
            <th data-testid="DolznUser-TableHead-TableRowNumber">№</th>
            <th data-testid="DolznUser-TableHead-Name" class="width-350">
              Название должности
            </th>
          </tr>
        </thead>
        <tbody data-testid="DolznUser-Tbody">
          <tr
            class="td-row"
            v-for="role in state.allRoles"
            :key="role.id"
            @click="e => clickRole(role, e.currentTarget)"
            :data-testid="`DolznUser-Tbody-TableRow${role.id}`"
          >
            <td :data-testid="`DolznUser-TableData-Number${role.id}`">
              {{ role.id }}
            </td>
            <td :data-testid="`DolznUser-TableData-Name${role.id}`">
              {{ role.name }}
            </td>
          </tr>
        </tbody>
      </table>
      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="DolznUser-ButtonControl"
      >
        <button
          class="btn-small btn-add"
          @click="addRole"
          data-testid="DolznUser-Button-CreateRole"
        >
          Создать
        </button>
        <span v-if="state.role" data-testid="DolznUser-ButtonControl-Role">
          <button
            class="btn-small"
            @click="editRole"
            data-testid="DolznUser-Button-EditRole"
          >
            Редактировать
          </button>
          <button
            class="btn-small"
            @click="deleteRoleReq"
            data-testid="DolznUser-Button-ArchiveRole"
          >
            В архив
          </button>
        </span>
      </div>
    </div>
    <ModalAddRoles
      v-if="state.addPanel"
      :parametrs="state.parametrs"
      @unmount="unmountModalData"
      data-testid="DolznUser-Modal-AddRoles"
    />
    <ChangeRolesModal
      v-if="state.showChangeRoleModal"
      :parametrs="state.parametrs"
      @unmount="unmountChangeRoleData"
      data-testid="DolznUser-Modal-ChangeRoles"
    />
    <ModalChangeRoleVotiong
      v-if="state.showChangeModal"
      @unmount="unmountModalVotingData"
      data-testid="DolznUser-Modal-ChangeRoleVoting"
    />
    <Loader v-if="state.loader" data-testid="DolznUser-Loader" />
  </div>
</template>

<script setup lang="ts">
import { isEmpty } from 'lodash';
import { showMessage } from '@/utils';
import ModalAddRoles from '@/components/DolznUser/ModalAddRoles';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRolesStore } from '@/stores/roles';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { useUsersStore } from '@/stores/users';
import ChangeRolesModal from '@/components/DolznUser/ChangeRolesModal';
import ModalChangeRoleVotiong from '@/components/DolznUser/ModalChangeRoleVotiong';
import BasePage from '@/components/BasePage/BasePage.vue';

const authStore = useAuthStore();
const usersStore = useUsersStore();
const rolesStore = useRolesStore();
const state = reactive({
  role: null,
  element: null,
  addPanel: false,
  parametrs: null,
  loader: false,
  usersWithRole: [],
  showChangeModal: false,
  showChangeRoleModal: false,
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

const addRole = () => {
  state.parametrs = { type: 'create' };
  state.addPanel = true;
};

const unmountModalVotingData = data => {
  state.showChangeModal = false;
  state.showChangeRoleModal = data;
};
const unmountChangeRoleData = async role => {
  state.loader = true;
  state.showChangeRoleModal = false;
  if (state.role.id !== role.id) {
    const responce = await usersStore.changeRoleById(role.id, state.role.id);
    if (responce) {
      await deleteRole();
    }
  }
  state.loader = false;
};
const editRole = () => {
  if (isEmpty(state.role)) {
    return showMessage('Ошибка', 'Выберите объект для редактирования', 'e');
  }
  state.parametrs = {
    type: 'edit',
    id: state.role.id,
    description: state.role.description,
    name: state.role.name
  };
  state.addPanel = true;
};

const unmountModalData = async param => {
  state.addPanel = false;
  if (isEmpty(param)) return 0;

  state.loader = true;

  if (param.type == 'create') {
    const message = await rolesStore.createRole(param);

    message === 'error'
      ? showMessage('', 'Не удалось добавить роль', 'e')
      : showMessage('', 'Новая роль добавлена', 's');
  } else if (param.type == 'edit') {
    const message: any = await rolesStore.editRoleById(param);
    message?.length
      ? showMessage('', 'Не удалось обновить роль', 'e')
      : showMessage('', 'Роль успешно обновлена', 's');
  } else if (param.type == 'error') showMessage('', param.message, 'e');
  state.role = null;
  state.element.classList.remove('td-row-all');
  state.loader = false;
};

const clickRole = (role, e) => {
  state.element = eSelectSpan(state.element, e);
  state.role = role;
};
const deleteRole = async () => {
  state.loader = true;
  const result = await rolesStore.removeRole({ id: state.role.id });
  if (result == 'error')
    return showMessage('', 'Не получилось перенести роль в архив', 'e');
  showMessage('', 'Роль успешно удалена', 's');
  state.loader = false;
};

const deleteRoleReq = async () => {
  if (isEmpty(state.role)) return 0;
  state.loader = true;

  state.usersWithRole = await usersStore.getUserWithRole(state.role.id);
  if (!state.usersWithRole.length) {
    await deleteRole();
  } else {
    state.showChangeModal = true;
  }

  state.loader = false;
};

onMounted(async () => {
  state.loader = true;

  await rolesStore.fetchRoles();
  state.loader = false;
});
</script>
