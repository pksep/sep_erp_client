<template>
  <ModalRight
    class="modal-list-user"
    data-tour-id="ModalListUser-Main"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    :loader="state.loader"
    :open="state.openModal"
    @close="closeModal"
    @unmount-refresh="loadUsers"
    @unmount-support="startThisTour"
  >
    <template #title>
      <span data-tour-id="ModalListUser-Title">Сотрудники</span>
    </template>

    <template #default>
      <div class="modal-list-user__section-content">
        <section
          class="modal-list-user__section"
          data-testid="ModalListUser-Section"
        >
          <UserTableList
            :get-one="props.getOne"
            :ids="state.userListArr.map(user => user.id) || []"
            @unmount-user-to-show="setUser"
          />

          <YTable
            v-if="state.userListArr.length && !props.getOne"
            class="table-yui-kit modal-list-user__table"
            data-testid="ModalListUser-Table"
          >
            <template #colspan>
              <col style="width: 65px" />
              <col style="width: 25%" />
              <col style="width: 60%" />
              <col style="width: 50px" />
            </template>

            <template #head>
              <YHeadTableRow
                class="table-yui-kit__tr"
                data-testid="ModalListUser-Thead-TableRow"
                data-tour-id="ModalListUser-Selected"
              >
                <YTableTh
                  class="table-yui-kit__th colored"
                  data-testid="ModalListUser-Thead-Number"
                  data-tour-id="ModalListUser-Column-Element-1"
                >
                  №
                </YTableTh>
                <YTableTh
                  class="table-yui-kit__th colored"
                  data-testid="ModalListUser-Thead-Login"
                  data-tour-id="ModalListUser-Column-TabelnyiNomer-2"
                >
                  Табельный номер
                </YTableTh>
                <YTableTh
                  class="table-yui-kit__th colored"
                  data-testid="ModalListUser-Thead-Login"
                  data-tour-id="ModalListUser-Column-Fio-3"
                >
                  ФИО
                </YTableTh>
                <YTableTh
                  class="table-yui-kit__th colored"
                  data-testid="ModalListUser-Thead-Remove"
                  data-tour-id="ModalListUser-Column-Stolbec4-4"
                />
              </YHeadTableRow>
            </template>

            <template #body>
              <YTableRow
                v-for="(user, inx) in state.userListArr"
                :key="user.id"
                class="table-yui-kit__tr"
                :data-testid="`ModalListUser-TBody-TableRow${user.id}`"
              >
                <YTableTd
                  class="table-yui-kit__td center"
                  data-testid="ModalListUser-TBody-Number"
                >
                  {{ inx + 1 }}
                </YTableTd>

                <YTableTd
                  class="table-yui-kit__td"
                  data-testid="ModalListUser-TBody-Login"
                >
                  {{ user.tabel }}
                </YTableTd>

                <YTableTd
                  class="table-yui-kit__td"
                  data-testid="ModalListUser-TBody-Login"
                >
                  <span
                    :data-tour-id="
                      inx === 0 ? 'ModalListUser-SelectedLogin' : undefined
                    "
                    >{{ user.login }}</span
                  >
                </YTableTd>

                <YTableTd
                  class="table-yui-kit__td modal-list-user__table__td"
                  data-testid="ModalListUser-TBody-Remove"
                >
                  <div class="modal-list-user__wrapper">
                    <IconButton
                      :data-tour-id="
                        inx === 0 ? 'ModalListUser-Remove' : undefined
                      "
                      @click="removeUser(user.id)"
                    />
                  </div>
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </section>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-list-user__action-btns"
        data-testid="ModalListUser-ActionButtons"
      >
        <YButton
          data-testid="ModalListUser-ActionButtons-Cancel"
          data-tour-id="ModalListUser-Button-Otmenit-1"
          size="medium"
          type="outline"
          @click="closeModal"
          >Отменить</YButton
        >
        <YButton
          data-testid="ModalListUser-ActionButtons-Add"
          data-tour-id="ModalListUser-Button-Dobavit-2"
          size="medium"
          :disabled="!state.userListArr.length"
          @click="response"
        >
          Добавить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalListUserTour } from './modal-list-user.tour';
/**
 * [TemplateDiscovery]:
 * Действия пользователей => Выбрать сотрудника
 * [DiscoveryConditions]:
 * Кликнул на "иконку плюсик рядом с Сотрудник" => "Выбрать сотрудника"
 */

import UserTableList from '@/components/Users/UserTableList.vue';
import { onMounted, reactive, watch } from 'vue';
import type {
  IModalListUserProps,
  IModalListUserState
} from '@/components/Users/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import useUsers from '@/api/users';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import IconButton from '@/UI/Button/IconButton.vue';

const emits = defineEmits(['unmount', 'close', 'remove']);
const props = withDefaults(defineProps<IModalListUserProps>(), {
  dataTestid: 'ModalListUser',
  openModal: false
});
const { fetchGetAllUsers } = useUsers();

const state = reactive<IModalListUserState>({
  isFetchError: false,
  loader: false,
  userListArr: [],
  openModal: false,
  users: []
});

/** Восстанавливает выбранных пользователей из локального списка. */
const getUsersFromProps = (): void => {
  // Фильтруем локальные данные по переданным идентификаторам.
  if (props.usersList) {
    state.userListArr = state.users.filter(item =>
      props.usersList.includes(item.id)
    );
  } else {
    state.userListArr = [];
  }
};

/** Загружает основной список пользователей модального окна. */
const loadUsers = async (): Promise<void> => {
  // Сохраняем локальные данные для восстановления после ошибки обновления.
  const previousUsers = state.users;
  const previousSelectedUsers = state.userListArr;
  // Сбрасываем ошибку перед повторным запросом.
  state.isFetchError = false;
  // Показываем общий loader модального окна.
  state.loader = true;

  try {
    // Загружаем пользователей напрямую через API.
    const users = await fetchGetAllUsers({
      light: true,
      checkedCache: false
    });

    if (!users) {
      // Пустой ответ основного запроса отображаем на всё модальное окно.
      state.isFetchError = true;
      return;
    }

    // Сохраняем только активных пользователей, как ранее делал store.
    state.users = users.filter(user => !user.ban);
    // Восстанавливаем выбранные строки из актуального локального списка.
    getUsersFromProps();
  } catch (error) {
    // Восстанавливаем последние успешно загруженные данные.
    state.users = previousUsers;
    state.userListArr = previousSelectedUsers;

    // Отменённый запрос не отображаем как ошибку интерфейса.
    if (isAbortError(error)) return;

    // Ошибка основного запроса скрывает содержимое всего модального окна.
    state.isFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение только для клиентской ошибки.
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Завершаем общий loader при любом результате запроса.
    state.loader = false;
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
  // Закрываем локальное состояние модального окна.
  state.openModal = false;
  emits('close');
  document.body.setAttribute('tabindex', '-1');
  document.body.focus();
};

watch(
  [() => props.usersList, () => props.openModal],
  async ([, isOpen], [, wasOpen]) => {
    // Синхронизируем локальное состояние открытия с родительским компонентом.
    state.openModal = isOpen;

    if (!isOpen) {
      // После закрытия сбрасываем только визуальный статус ошибки модалки.
      state.isFetchError = false;
      return;
    }

    if (!wasOpen) {
      // При каждом новом открытии загружаем актуальный основной список.
      await loadUsers();
      return;
    }

    // При изменении входного выбора используем уже загруженные локальные данные.
    getUsersFromProps();
  }
);

onMounted(async () => {
  // Синхронизируем состояние открытия сразу, чтобы ModalRight показал loader.
  state.openModal = props.openModal;

  if (props.openModal) {
    // При изначально открытой модалке сразу выполняем основной запрос.
    await loadUsers();
  }
});

const { startThisTour } = useTour('modal-list-user-tour', modalListUserTour);
</script>

<style scoped>
.modal-yui-kit {
  width: 820px;
  overflow-x: hidden;
}

.modal-list-user__section-content {
  display: grid;
  align-content: space-between;
  height: 100%;
  gap: 30px;
}

.modal-list-user__section {
  display: grid;
  gap: 15px;
}

.modal-list-user__section-title {
  color: var(--text-primary);
  margin: 0;
  font-size: 20px;
  font-weight: bold;
}

.modal-list-user__action-btns {
  display: grid;
  bottom: 30px;
  place-content: center;
  grid-auto-flow: column;
  gap: 20px;
}
.table-yui-kit__th {
  height: 40px;
}

.modal-list-user__wrapper {
  display: flex;
  justify-content: center;
}
</style>
