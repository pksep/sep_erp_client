<template>
  <YModal :open="state.openModal" @close="closeModal" class="modal-list-user">
    <section class="modal-list-user__section">
      <h3 class="modal-list-user__section-title">Выбрать сотрудника</h3>
      <!-- <UserTableList @unmount_user_to_show="setUser" is-light /> -->
      <YButton @click="returnUsers">Выбрать</YButton>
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
          v-if="!props.getOne"
        >
          <button class="btn-status" @click="() => {}">Отменить</button>
          <button
            class="btn-status btn-black"
            v-if="state.hasAcess"
            @click="response"
          >
            Сохранить
          </button>
        </div>
      </div>
    </section>
  </YModal>
  <Loader v-if="state.loader" />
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
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import type { IModalListUserProps } from '@/components/Users/interfaces/interfaces';

const usersStore = useUsersStore();
const authStore = useAuthStore();

const emits = defineEmits(['unmount', 'close']);
const props = withDefaults(defineProps<IModalListUserProps>(), {});

const state = reactive({
  selectUser: null,
  tr: null,
  loader: false,
  openModal: props.openModal,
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
  state.openModal = false;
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
  state.openModal = false;
};

const deleteUser = (user): void => {
  state.userListArr = state.userListArr.filter(u => u.id != user.id);
};

const returnUsers = (): void => {
  if (props.getOne) {
    returnOneUser();
    return;
  }
  addUserToList();
};

const closeModal = () => {
  state.openModal = false;

  setTimeout(() => {
    emits('close');
  }, 100);
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  state.loader = false;

  state.openModal = props.openModal;

  if (props.usersList && props.usersList?.length)
    state.userListArr = props.usersList;
});
</script>

<style scoped>
.modal-yui-kit {
  min-height: 100vh;
  display: grid;
  width: 40%;
  overflow-x: hidden;
}
</style>
