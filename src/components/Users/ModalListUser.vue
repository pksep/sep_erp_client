<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-list-user"
    :data-testid="props.dataTestid"
  >
    <div class="modal-list-user__section-content">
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
          :ids="state.userListArr.map(user => user.id) || []"
          :get-one="props.getOne"
        />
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
                  width="10%"
                >
                  №
                </th>
                <th
                  class="table-yui-kit__th colored"
                  data-testid="ModalListUser-Thead-Login"
                  width="25%"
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
                  width="10%"
                ></th>
              </tr>
            </thead>
            <tbody
              class="table-yui-kit__tbody"
              data-testid="ModalListUser-TBody"
            >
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
          :disabled="!state.userListArr.length"
          @click="response"
          size="medium"
          data-testid="ModalListUser-ActionButtons-Add"
        >
          Добавить
        </YButton>
      </div>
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

import UserTableList from '@/components/Users/UserTableList.vue';
import { computed, onMounted, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import type { IModalListUserProps } from '@/components/Users/interfaces/interfaces';

const usersStore = useUsersStore();
const authStore = useAuthStore();

const emits = defineEmits(['unmount', 'close', 'remove']);
const props = withDefaults(defineProps<IModalListUserProps>(), {
  dataTestid: 'ModalListUser',
  openModal: false
});

const state = reactive({
  loader: false,
  userListArr: [],
  openModal: false,
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'employees', true)
  )
});

const getUsersFromProps = (): void => {
  if (props.usersList) {
    state.userListArr = state.getUsers.filter(item =>
      props.usersList.includes(item.id)
    );
  } else {
    state.userListArr = [];
  }
};

const response = (enableClose: boolean = true): void => {
  if (props.getOne) {
    emits('unmount', state.userListArr[0]);
  } else {
    emits('unmount', state.userListArr);
  }
  if (enableClose) {
    closeModal();
  }
};

const removeUser = (userId: number): void => {
  state.userListArr = state.userListArr.filter(
    userObj => userObj?.id != userId
  );
};

const setUser = (userList): void => {
  state.userListArr = userList;
};

const closeModal = (): void => {
  state.openModal = false;
  emits('close');
  document.body.setAttribute('tabindex', '-1');
  document.body.focus();
};

watch([() => props.usersList, () => props.openModal], () => {
  state.openModal = props.openModal;
  getUsersFromProps();
});

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });
  state.loader = false;
  getUsersFromProps();

  state.openModal = props.openModal;

  getUsersFromProps();
});
</script>

<style scoped>
.modal-yui-kit {
  width: 42.5%;
  padding: 30px;
  overflow-x: hidden;
}

.modal-list-user__section-content {
  display: grid;
  align-content: space-between;
  height: 100%;
  gap: 30px;
  padding: 30px;
}

.modal-list-user__section {
  display: grid;
  gap: 15px;
}

:deep(.modal-yui-kit__modal-content) {
  height: 100vh;
}

.modal-list-user__section-title {
  color: var(--black);
  margin: 0;
  font-size: 20px;
  font-weight: bold;
}

.modal-list-user__action-btns {
  --shadow2: 0px 0px 22px 0px #00000012;
  border: none;
  display: grid;
  position: sticky;
  bottom: 30px;
  margin-top: 30px;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: var(--shadow2);
  padding: 15px;
  gap: 20px;
}
:deep(.table-yui-kit__th) {
  color: #181818;
}

table.table-yui-kit {
  width: 100%;
  border: none;
  margin-top: 0;
  & th.table-yui-kit__th,
  td.table-yui-kit__td {
    font-size: 14px;
  }
  & td.table-yui-kit__td:not(:first-child):not(:last-child) {
    text-align: left;
  }
  & th.table-yui-kit__th {
    padding-block: 11px;
  }
}

table.table-yui-kit td.modal-list-user__table__td {
  & button.button-yui-kit {
    padding: 2px;
    min-height: 22px;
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

table.table-yui-kit td.table-yui-kit__td {
  padding-block: 5.5px;
}

table.table-yui-kit
  tbody.table-yui-kit__tbody
  tr.table-yui-kit__tr:last-child
  > td.table-yui-kit__td {
  border-bottom: 0;
}

.modal-list-user__section-content .table-yui-kit {
  color: #181818;
}
</style>
