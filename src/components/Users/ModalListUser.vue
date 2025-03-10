<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-list-user"
    :data-testid="props.dataTestid"
  >
    <section
      class="modal-list-user__section"
      data-testid="ModalListUser-Section"
    >
      <h3
        class="modal-list-user__section-title"
        data-testid="ModalListUser-Section-Title"
      >
        Сотрудники
      </h3>
      <UserTableList
        @unmount-user-to-show="setUser"
        is-light
        :ids="state.userListArr.map(user => user.id)"
      />
      <YButton
        :disabled="getAddButton(state.userListArr)"
        size="small"
        class="modal-list-user__section-button-add"
        @click="returnUsers"
        data-testid="ModalListUser-Section-AddButton"
      >
        <template #left-icon>
          <YIcon
            name="plus"
            width="16"
            height="16"
            data-testid="ModalListUser-AddButton-Icon"
          />
        </template>
        Добавить
      </YButton>
      <div
        v-if="state.userListArr.length"
        class="table-yui-kit__border"
        data-testid="ModalListUser-Table-Wrapper"
      >
        <table class="table-yui-kit" data-testid="ModalListUser-Table">
          <thead
            class="table-yui-kit__thead"
            data-testid="ModalListUser-Table-Thead"
          >
            <tr
              class="table-yui-kit__tr"
              data-testid="ModalListUser-Thead-TableRow"
            >
              <th
                class="table-yui-kit__th colored"
                data-testid="ModalListUser-Thead-Number"
                width="5%"
              >
                №
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ModalListUser-Thead-Login"
                width="30%"
              >
                Табельный номер
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ModalListUser-Thead-Login"
                width="60%"
              >
                ФИО
              </th>
              <th
                class="table-yui-kit__th colored"
                data-testid="ModalListUser-Thead-Remove"
                width="5%"
              ></th>
            </tr>
          </thead>
          <tbody class="table-yui-kit__tbody" data-testid="ModalListUser-TBody">
            <tr
              v-for="(user, inx) in state.userListArr"
              :key="user.id"
              class="table-yui-kit__tr"
              :data-testid="`ModalListUser-TBody-TableRow${user.id}`"
            >
              <td
                data-testid="ModalListUser-TBody-Number"
                class="table-yui-kit__td"
              >
                {{ inx + 1 }}
              </td>
              <td
                class="table-yui-kit__td"
                data-testid="ModalListUser-TBody-Login"
              >
                {{ user.tabel }}
              </td>

              <td
                class="table-yui-kit__td"
                data-testid="ModalListUser-TBody-Login"
              >
                {{ user.login }}
              </td>
              <td
                class="table-yui-kit__td modal-list-user__table__td"
                data-testid="ModalListUser-TBody-Remove"
              >
                <YButton
                  type="ghost"
                  size="small"
                  data-testid="ModalListUser-TBody-Remove"
                  :disabled="state.userListArr.length === 1"
                  @click="removeUser(user.id)"
                >
                  <YIcon
                    name="delete-small"
                    data-testid="ModalListUser-TBody-RemoveIcon"
                  />
                </YButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <div
      class="modal-list-user__action-btns"
      v-if="!props.getOne"
      data-testid="ModalListUser-ActionButtons"
    >
      <YButton
        @click="closeModal"
        type="outline"
        size="medium"
        data-testid="ModalListUser-ActionButtons-Cancel"
        >Отменить</YButton
      >
      <YButton
        v-if="state.hasAcess"
        @click="response"
        size="medium"
        data-testid="ModalListUser-ActionButtons-Add"
      >
        Добавить
      </YButton>
    </div>
    <Loader v-if="state.loader" data-testid="ModalListUser-Loader" />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Действия пользователей => Выбрать сотрудника
 * [DiscoveryConditions]:
 * Кликнул на "иконку плюсик рядом с Сотрудник" => "Выбрать сотрудника"
 */

// import { eSelectSpan } from '@sep-erp-server/zod-shared';
import UserTableList from '@/components/Users/UserTableList';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import type { IModalListUserProps } from '@/components/Users/interfaces/interfaces';

const usersStore = useUsersStore();
const authStore = useAuthStore();

const emits = defineEmits(['unmount', 'close']);
const props = withDefaults(defineProps<IModalListUserProps>(), {
  dataTestid: 'ModalListUser'
});

const state = reactive({
  loader: false,
  selectUser: null,
  isSelectUser: true,
  openModal: false,
  userListArr: [],
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'employees', true)
  )
});

const getAddButton = (array: Array<any>): boolean =>
  state.isSelectUser || !array.some(item => item.id != state.selectUser?.id);

const setUser = (user): void => {
  state.selectUser = user;
  state.isSelectUser = false;
};

const response = () => {
  emits('unmount', state.userListArr);
  state.openModal = false;
};

const addUserToList = (): void => {
  if (!state.selectUser) return;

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

const removeUser = (userId: number): void => {
  if (state.userListArr.length > 1) {
    state.userListArr = state.userListArr.filter(
      userObj => userObj.id != userId
    );
  }
};

const returnOneUser = (): void => {
  if (!state.selectUser) return;

  emits('unmount', state.selectUser);
  state.openModal = false;
};

const returnUsers = (): void => {
  state.isSelectUser = true;
  if (props.getOne) {
    returnOneUser();
    return;
  }
  addUserToList();
};

const closeModal = (): void => {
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

  if (props.usersList && props.usersList?.length) {
    state.userListArr = props.usersList;
    return;
  }
  state.userListArr = state.getUsers.filter(
    item => item.initial === props.userInitial
  );
});
</script>

<style scoped>
.modal-yui-kit {
  min-height: 100vh;
  display: grid;
  width: 40%;
  padding: 30px;
  overflow-x: hidden;
}

.modal-list-user__section {
  display: grid;
  gap: 15px;
  padding: 30px;
}

.modal-list-user__section-title {
  color: var(--black);
  margin: 0;
  font-size: 20px;
  font-weight: bold;
}

.modal-list-user__section-button-add {
  justify-self: end;
}

.modal-list-user__action-btns {
  --shadow2: 0px 0px 22px 0px #00000012;
  display: grid;
  border: none;
  place-content: center;
  grid-auto-flow: column;
  position: sticky;
  bottom: 30px;
  left: 30px;
  right: 30px;
  background: var(--white);
  box-shadow: var(--shadow2);
  padding: 15px;
  margin-top: 30px;
  margin-left: 30px;
  margin-right: 30px;
  gap: 20px;
}

table.table-yui-kit {
  width: 100%;
  border: none;
  margin-top: 0;
  & th.table-yui-kit__th,
  td.table-yui-kit__td {
    font-size: 14px;
  }
}

table.table-yui-kit td.modal-list-user__table__td {
  & button.button-yui-kit {
    padding: 2px;
    & .icon-yui-kit {
      color: var(--color, var(--red5));
    }
  }
  & .disabled-yui-kit {
    background-color: transparent;
    & .icon-yui-kit {
      --color: #d5d5d6;
    }
  }
}
</style>
