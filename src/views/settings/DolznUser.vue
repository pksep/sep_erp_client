<template>
  <div>
    <h3>13. Должности сотрудников</h3>
    <div class="cont">
      <table>
        <tr>
          <th>№</th>
          <th class="width-350">Название должности</th>
        </tr>
        <tr
          class="td-row"
          v-for="role in state.allRoles"
          :key="role.id"
          @click="clickRole(role)"
        >
          <td>{{ role.id }}</td>
          <td>{{ role.description }}</td>
        </tr>
      </table>
      <div class="btn-control" v-if="state.hasAcess">
        <button class="btn-small btn-add" @click="addRole">Создать</button>
        <button class="btn-small" @click="editRole">Редактировать</button>
        <button class="btn-small" @click="delitRole">Удалить</button>
      </div>
    </div>
    <ModalAddRoles
      v-if="state.addPanel"
      :parametrs="state.parametrs"
      @unmount="unmountModalData"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup>
import { isEmpty } from 'lodash';
import { showMessage } from '@/js/';
import ModalAddRoles from '@/components/DolznUser/ModalAddRoles';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';
import { useRolesStore } from '@/stores/roles.ts';

const authStore = useAuthStore();
const rolesStore = useRolesStore();
const state = reactive({
  role: Object,
  addPanel: false,
  parametrs: '',
  loader: false,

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

const editRole = () => {
  if (isEmpty(state.role)) {
    return showMessage('Ошибка', 'Выберите объект для редактирования', 'e');
  }
  state.parametrs = {
    type: 'edit',
    id: state.role.id,
    value: state.role.value,
    description: state.role.description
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
    const message = await rolesStore.editRoleById(param);
    message === 'error'
      ? showMessage('', 'Не удалось обновить роль', 'e')
      : showMessage('', 'Роль успешно обновлена', 's');
  } else if (param.type == 'error') showMessage('', param.message, 'e');

  state.loader = false;
};

const clickRole = role => {
  state.role = role;
};

const delitRole = async () => {
  if (isEmpty(state.role)) return 0;

  state.loader = true;
  const result = await rolesStore.removeRole({ id: state.role.id });
  state.loader = false;

  if (result == 'error')
    return showMessage('', 'Не получилось удалить роль', 'e');
  showMessage('', 'Роль успешно удалена', 's');
};

onMounted(async () => {
  state.loader = true;

  await rolesStore.fetchRoles();
  state.loader = false;
});
</script>
