<template>
  <div class="right-menu-modal" data-testid="ModalListUser-right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalListUser-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalListUser-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalListUser-hiddens">
        <h3 data-testid="ModalListUser-h3-Выбрать-сотрудника">
          Выбрать сотрудника
        </h3>
        <UserTableList
          @unmount_user_to_show="setUser"
          data-testid="ModalListUser-UserTableList"
        />
        <div class="btn-control">
          <button
            class="btn-add btn-small"
            v-if="!props.get_one"
            @click="addUserToList"
            data-testid="ModalListUser-button-Выбрать-1"
          >
            Выбрать
          </button>
          <button
            class="btn-add btn-small"
            v-if="props.get_one"
            @click="returnOneUser"
            data-testid="ModalListUser-button-Выбрать-2"
          >
            Выбрать
          </button>
        </div>
        <div v-if="state.userListArr.length">
          <table>
            <thead>
              <tr v-for="(user, inx) in state.userListArr" :key="user">
                <th>{{ inx + 1 }}</th>
                <th>{{ user.login }}</th>
                <th
                  class="delete_span"
                  v-if="state.hasAcess"
                  @click="deleteUser(user)"
                  data-testid="ModalListUser-button-удалить"
                >
                  удалить
                </th>
              </tr>
            </thead>
          </table>
        </div>

        <div class="container__out-btn-control">
          <div
            class="btn-control out-btn-control"
            style="margin-top: 100px"
            v-if="!props.get_one"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalListUser-button-Отменить"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              v-if="state.hasAcess"
              @click="response"
              data-testid="ModalListUser-button-Сохранить"
            >
              Сохранить
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <Loader v-if="state.loader" data-testid="ModalListUser-Loader" />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Действия пользователей => Выбрать сотрудника
 * [DiscoveryConditions]:
 * Кликнул на "иконку плюсик рядом с Сотрудник" => "Выбрать сотрудника"
 */

import { eSelectSpan } from '@sep-erp-server/zod-shared';
import UserTableList from '@/components/Users/UserTableList';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { IModalListUserProps } from '@/components/Users/interfaces/interfaces';

const usersStore = useUsersStore();
const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalListUserProps>(), {});
const authStore = useAuthStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  selectUser: null,
  tr: null,
  loader: false,
  userListArr: [],
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'employees', true)
  )
});
const setUser = (user, e) => {
  state.selectUser = user;
  state.tr = eSelectSpan(state.tr, e);
};
const response = () => {
  emits('unmount', state.userListArr);
  destroyModalF();
};
const addUserToList = () => {
  if (!state.selectUser) return 0;

  let check = true;
  for (const user of state.userListArr) {
    if (user.id == state.selectUser.id) check = false;
  }

  if (check) {
    state.userListArr.push({
      id: state.selectUser.id,
      login: state.selectUser.login,
      tabel: state.selectUser.tabel
    });
  }
};
const returnOneUser = () => {
  if (!state.selectUser) return 0;

  emits('unmount', state.selectUser);
  return destroyModalF();
};
const deleteUser = user => {
  state.userListArr = state.userListArr.filter(u => u.id != user.id);
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  state.loader = false;

  if (props.usersList && props.usersList?.length)
    state.userListArr = props.usersList;
});
</script>

<style scoped>
textarea {
  height: 130px;
}
table td:first-child {
  text-align: center;
}
</style>
