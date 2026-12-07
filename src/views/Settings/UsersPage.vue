<template>
  <BasePage
    class="users-page"
    data-tour-id="UsersPage-Main"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $tt('settings.staff') }}</template>

    <template #default>
      <div class="users-page__content">
        <div class="users-page__column">
          <div ref="roleFilter" class="users-page__role-filter">
            <YBaseFilter
              class="roles-select"
              data-tour-id="UsersPage-Filter-Rol-1"
              default-option="Не выбран"
              title="Роль:"
              is-posible-to-clear
              is-search
              :model-value="''"
              :options="unwrapTitle(state.roles)"
              @change="handleSelectRole"
            />
          </div>
          <div class="users-page__list-wrapper">
            <div class="users-page__list-title">
              {{ $tt('settings.staff') }}
            </div>
            <UserTableListNew
              ref="table"
              class="users-page__table"
              :is-error-fetch="stateTable.isErrorFetch"
              :is-loading="stateTable.isLoading"
              :is-paginating="stateTable.isPaginating"
              :searchStr
              :select-id="state.selectUser?.id"
              :users
              @unmount-choose="unmountsChoose"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="unmontsScrollTable"
              @unmount-search="unmountsSearchTable"
            />
          </div>

          <div class="users-page__buttons">
            <YButton
              v-permission-disabled="SETTINGS_EMPLOYEES_PERMISSIONS.create"
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-1"
              data-tour-id="UsersPage-Button-Dobavit-1"
              size="small"
              @click="unmountsChooseCreate"
            >
              <template #left-icon>
                <YIcon
                  class="users-page__button-icon"
                  data-testid="UsersPage-Content-Buttons-Button-1-Icon"
                  name="plus16"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Добавить </template>
            </YButton>

            <YButton
              v-permission-disabled="SETTINGS_EMPLOYEES_PERMISSIONS.update"
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-3"
              data-tour-id="UsersPage-Button-Redaktirovat-2"
              size="small"
              :disabled="!isUserChoosen"
              @click="unmountsChooseEdit"
            >
              <template #left-icon>
                <YIcon
                  data-testid="UsersPage-Content-Buttons-Button-2-Icon"
                  name="editing"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Редактировать</template>
            </YButton>

            <YButton
              v-permission-disabled="SETTINGS_EMPLOYEES_PERMISSIONS.archive"
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-4"
              data-tour-id="UsersPage-Button-Arhiv-3"
              size="small"
              :disabled="!isUserChoosen"
              @click="showConfirm"
            >
              <template #left-icon>
                <YIcon
                  data-testid="UsersPage-Content-Buttons-Button-2-Icon"
                  name="archive"
                  :height="16"
                  :width="16"
                />
              </template>

              <template #default> Архив</template>
            </YButton>
          </div>
        </div>

        <div
          class="users-page__column users-page__column_user"
          :data-tour-id="
            state.selectStatus === 'create'
              ? 'UsersPage-CreateCard'
              : 'UsersPage-ExistingCard'
          "
          :style="{ '--role-filter-height': `${roleFilterHeight}px` }"
        >
          <Transition name="profile">
            <UsersBlock
              v-if="state.selectUser || state.selectStatus === 'create'"
              data-tour-id="UsersPage-UserBlock"
              :is-fetch-error="state.isUserDataFetchError"
              :is-loading="state.loader"
              :save-permission="employeeSavePermission"
              :type="state.selectStatus"
              :user="state.userData"
              @unmount-cancel="unmountsCancelUser"
              @unmount-refresh="unmountRefreshUserBlock"
              @unmount-save="unmountsSaveUser"
            />
          </Transition>
        </div>
      </div>

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="hideConfirm"
        @unmount-confirm="banUser"
      >
        <template #title>Архив</template>

        <template #default>
          Вы уверены, что хотите перенести сотрудника “{{
            state.selectUser.initial
          }}”в архив?
        </template>
      </ModalConfirm>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { usersPageTour } from './users-page.tour';
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  useTemplateRef
} from 'vue';
import { useUsersStore } from '@/stores/users';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage.vue';
import UserTableListNew from '@/components/Users/UserTableListNew.vue';
import useUsersTable from '@/components/Users/extensions/use-users-table';
import { IUser, IUserData } from '@/stores/interfaces/users';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { isAbortError, showMessage } from '@/utils';
import UsersBlock from '@/components/Users/UsersBlock.vue';
import {
  IUserForm,
  IUsersBlockFiles,
  TUsersBlockType
} from '@/components/Users/interfaces/interfaces';
import getFormData from '@/utils/formData/get-form-data';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { ModelDocuments, ModelRole } from '@pksep/zod-shared';
import { v4 } from 'uuid';
import { useRolesStore } from '@/stores/roles';
import { OptionsObject } from '@/utils/types/types';
import useUsers from '@/api/users';
import useDocuments from '@/api/documents';
import { isClientError } from '@pksep/reqi';
import { usePermissionsStore } from '@/stores/permissions';
import { SETTINGS_EMPLOYEES_PERMISSIONS } from '@/utils/permissions/permission-policies';

const usersStore = useUsersStore();
const { fetchGetUserById } = useUsers();
const authStore = useAuthStore();
const permissionsStore = usePermissionsStore();
const { pushDocuments } = useDocuments();
const useRoles = useRolesStore();

const state = reactive<{
  loader: boolean;
  isUserDataFetchError: boolean;
  selectUser: IUser | null;
  userData: IUserData | null;
  isShowConfirm: boolean;
  selectStatus: TUsersBlockType;
  roles: ModelRole[];
}>({
  loader: false,
  isUserDataFetchError: false,
  selectUser: null,
  selectStatus: 'show',

  isShowConfirm: false,
  userData: null,
  roles: []
});

const isUserChoosen = computed(() => Boolean(state.selectUser));

/** Возвращает разрешение сохранения для текущего режима формы сотрудника. */
const employeeSavePermission = computed(() =>
  state.selectStatus === 'create'
    ? SETTINGS_EMPLOYEES_PERMISSIONS.create
    : SETTINGS_EMPLOYEES_PERMISSIONS.update
);

const checkFirstOpenTable = async (): Promise<void> => {
  // Ждем отрисовку строк после выключения полного skeleton.
  await nextTick();

  if (tableRef.value) {
    const clientHeight = tableRef.value.$el.clientHeight;

    const children = tableRef.value.$el.querySelectorAll(
      '.user-table-list-new__row'
    );
    const tr = children[0];

    if (tr) {
      const rect = tr.getBoundingClientRect();

      const totalHeight = rect.height * children.length;
      if (totalHeight < clientHeight) {
        await paginationWithSkeleton();
      }
    }
  }
};

const {
  callPagination,
  users,
  searchStr,
  paginationWithSkeleton,
  fetchUsersWithSkeleton,
  roleId,
  state: stateTable
} = useUsersTable({
  search: checkFirstOpenTable
});

const tableRef = useTemplateRef<InstanceType<typeof UserTableListNew>>('table');
const roleFilterRef = useTemplateRef<HTMLDivElement>('roleFilter');
const roleFilterHeight = ref(0);
let roleFilterObserver: ResizeObserver | null = null;

/** Keeps the user card aligned with the top of the employee list. */
function observeRoleFilter(): void {
  const element = roleFilterRef.value;

  // The filter is mounted with the page and defines the list's vertical offset.
  if (!element) return;

  // Observe later changes in the filter height, including font and layout changes.
  roleFilterObserver = new ResizeObserver((): void => {
    roleFilterHeight.value = element.getBoundingClientRect().height;
  });
  roleFilterObserver.observe(element);
  roleFilterHeight.value = element.getBoundingClientRect().height;
}

const unmontsScrollTable = (e: Event): void => callPagination(e);

const unmountsSearchTable = (value: string): void => {
  searchStr.value = value;
};

/**
 * Повторно загружает сотрудников с текущими поиском и ролью после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Повторяем загрузку текущей страницы списка с полным skeleton.
  await fetchUsersWithSkeleton();
};

/** Загружает данные выбранного пользователя из таблицы. */
const unmountsChoose = async (id: number | null): Promise<void> => {
  // Сбрасываем предыдущую ошибку перед загрузкой новой выбранной строки.
  state.isUserDataFetchError = false;
  // Показываем loader карточки пользователя на время запроса.
  state.loader = true;
  state.selectStatus = 'show';
  state.selectUser = users.value.find(user => user.id === id) || null;

  try {
    if (id) {
      // Загружаем расширенные данные выбранного пользователя.
      state.userData = await getUserData(id);
    } else {
      // Очищаем локальные данные, если выбор пользователя снят.
      state.userData = null;
    }
  } catch (error) {
    // Отменённый запрос не отображаем как ошибку карточки.
    if (isAbortError(error)) return;

    // Передаём ошибку в UsersBlock для замены контента экраном ошибки.
    state.isUserDataFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение только для клиентской ошибки.
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику приложения.
    throw error;
  } finally {
    // Завершаем loader независимо от результата выбора.
    state.loader = false;
  }
};

/** Повторно загружает данные выбранного пользователя по запросу UsersBlock. */
const unmountRefreshUserBlock = async (): Promise<void> => {
  // В режиме создания или без выбранной строки обновлять пользователя не нужно.
  if (!state.selectUser || state.selectStatus === 'create') return;

  // Скрываем предыдущую ошибку перед повторной загрузкой пользователя.
  state.isUserDataFetchError = false;
  // Показываем loader карточки на время повторного запроса.
  state.loader = true;

  try {
    // Запрашиваем актуальную расширенную модель выбранного пользователя.
    state.userData = await getUserData(state.selectUser.id);
  } catch (error) {
    // Отменённый запрос не отображаем как ошибку карточки.
    if (isAbortError(error)) return;

    // Повторная ошибка сохраняет полноэкранное состояние UsersBlock.
    state.isUserDataFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение только для клиентской ошибки.
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику приложения.
    throw error;
  } finally {
    // Скрываем loader независимо от результата повторного запроса.
    state.loader = false;
  }
};

/** Переводит карточку сотрудника в режим редактирования при наличии права. */
const unmountsChooseEdit = (): void => {
  // Защищаем программный вызов независимо от состояния DOM-кнопки.
  if (!permissionsStore.canRequirement(SETTINGS_EMPLOYEES_PERMISSIONS.update))
    return;

  state.selectStatus = 'edit';
};

/** Открывает форму создания сотрудника при наличии права. */
const unmountsChooseCreate = (): void => {
  // Защищаем программный вызов независимо от состояния DOM-кнопки.
  if (!permissionsStore.canRequirement(SETTINGS_EMPLOYEES_PERMISSIONS.create))
    return;

  // Сбрасываем ошибку выбранного пользователя перед созданием нового.
  state.isUserDataFetchError = false;
  state.selectStatus = 'create';

  state.selectUser = null;
  state.userData = null;
};

const unmountsCancelUser = (): void => {
  state.selectStatus = 'show';
};

/** Сохраняет сотрудника согласно разрешению текущего режима формы. */
const unmountsSaveUser = async (
  form: IUserForm,
  files?: IUsersBlockFiles
): Promise<void> => {
  // Действие сохранения зависит от режима создания или редактирования.
  if (!permissionsStore.canRequirement(employeeSavePermission.value)) {
    showMessage('', 'У вас нет прав для данного действия', 'w');

    return;
  }

  state.loader = true;
  const formData = getFormData({
    birthday: form.birthday,
    dateWork: form.dateWork,
    haracteristic: form.haracteristic,
    initial: form.initial,
    login: form.login,
    primetch: form.primetch,
    remoteWork: JSON.stringify(form.remote_work),
    roles: String(form.rolesId),
    subdivision: form?.subdivision || null,
    tabel: form.tabel,
    dateUnWork: form.dateUnWork,
    requisites: JSON.stringify(form.requisites)
  });

  if (files.avatar) {
    const imageData = new FormData();
    imageData.append('document', files.avatar);
    imageData.append(
      'docs',
      JSON.stringify([
        {
          type: '',
          version: 1,
          description: '',
          name: v4() + '_' + files.avatar.name,
          newVersion: false,
          ava: true
        }
      ])
    );

    const res = await saveFiles(imageData);

    if (res[0]) {
      const idImage = res[0].id;
      formData.append('imageId', String(idImage));
    }
  } else {
    if (state.selectStatus === 'create') {
      formData.append('imageId', '0');
    }
  }

  if (files.filebase) {
    formData.append('documentIds', JSON.stringify(files.filebase));
  }

  if (state.selectStatus === 'edit') {
    if (form.newPassword) {
      formData.append('newPassword', form.newPassword);
    }

    formData.append('id', String(state.selectUser.id));

    const res = await usersStore.updateUser(formData);

    if (res) {
      const newUser = await fetchGetUserById({
        id: res.id,
        attributes: [
          'tabel',
          'login',
          'initial',
          'id',
          'image',
          'remote_work',
          'dateWork',
          'dateUnWork',
          'birthday',
          'haracteristic',
          'primetch',
          'requisites',
          'banReason',
          'last_online',
          'rolesId',
          'subdivision',
          'createdAt',
          'updatedAt'
        ],
        includes: ['role', 'documents']
      });
      const user = users.value.find(user => user.id === state.selectUser.id);
      if (user) {
        Object.assign(user, newUser);
      }

      state.userData = JSON.parse(JSON.stringify(newUser));
      showMessage('', 'Пользователь успешно обновлен', 's');
    }
  } else if (state.selectStatus === 'create') {
    if (form.newPassword) {
      formData.append('password', form.newPassword);
    }
    const res = await usersStore.saveUser(formData);
    if (res.result) {
      const resNewUser = await fetchGetUserById({
        id: res.result.id,
        attributes: [
          'tabel',
          'login',
          'initial',
          'id',
          'image',
          'remote_work',
          'dateWork',
          'dateUnWork',
          'birthday',
          'haracteristic',
          'primetch',
          'requisites',
          'banReason',
          'last_online',
          'rolesId',
          'subdivision',
          'createdAt',
          'updatedAt'
        ],
        includes: ['role', 'documents']
      });

      const newUser = JSON.parse(JSON.stringify(resNewUser));

      users.value.push(newUser);
      state.userData = newUser;
      nextTick(() => {
        state.selectUser =
          users.value.find(user => user.id === newUser.id) || null;
      });
      showMessage('', 'Пользователь успешно создан', 's');
    } else {
      showMessage('', 'Ошибка создания пользователя', 'e');
    }
  }

  state.selectStatus = 'show';
  state.loader = false;
};

const hideConfirm = (): void => {
  state.isShowConfirm = false;
};

/** Открывает подтверждение архивирования при наличии права. */
const showConfirm = (): void => {
  // Не допускаем программное открытие запрещённого действия.
  if (!permissionsStore.canRequirement(SETTINGS_EMPLOYEES_PERMISSIONS.archive))
    return;

  state.isShowConfirm = true;
};

const saveFiles = async (formData: FormData): Promise<ModelDocuments[]> => {
  const res = await pushDocuments(formData);
  return res;
};

const getUserData = async (id: number): Promise<IUserData> => {
  const res = await fetchGetUserById({
    id,
    attributes: [
      'tabel',
      'login',
      'initial',
      'id',
      'image',
      'remote_work',
      'dateWork',
      'dateUnWork',
      'birthday',
      'haracteristic',
      'primetch',
      'requisites',
      'banReason',
      'last_online',
      'rolesId',
      'subdivision',
      'createdAt',
      'updatedAt'
    ],
    includes: ['role', 'documents']
  });
  const user: IUserData = JSON.parse(JSON.stringify(res));
  user.documents = user.documents.filter(docs => !docs.ban);
  return user;
};

/** Архивирует выбранного сотрудника при наличии соответствующего разрешения. */
const banUser = async (): Promise<void> => {
  // Повторно проверяем разрешение непосредственно перед запросом архивирования.
  if (!permissionsStore.canRequirement(SETTINGS_EMPLOYEES_PERMISSIONS.archive))
    return;

  if (!state.selectUser) showMessage('', 'Пользователь не выбран', 'w');
  state.loader = true;

  const mes = await usersStore.banUserById(state.selectUser.id);
  showMessage('', mes.message, mes.type);
  authStore.removeSession(state.selectUser.id);

  if (mes.type == 's') {
    users.value = users.value.filter(user => user.id !== state.selectUser.id);
  }

  state.selectUser = null;
  state.loader = false;

  hideConfirm();
};

const handleSelectRole = (newVal: string): void => {
  roleId.value = state.roles.find(role => role.name === newVal)?.id || null;
};

const unwrapTitle = (objectItems: ModelRole[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.name, value: item.name }));

onMounted(async () => {
  state.roles = await useRoles.fetchRoles();
  await fetchUsersWithSkeleton();
  await checkFirstOpenTable();
});

onMounted(observeRoleFilter);

onUnmounted(() => {
  roleFilterObserver?.disconnect();
  changeStyleProperties({
    overflow: 'initial'
  });
});

const { startThisTour } = useTour('users-page-tour', usersPageTour);
</script>

<style scoped>
:global(body) {
  overflow-y: scroll;
}
.users-page__table {
  height: calc(100vh - 331px);
}

.users-page__content {
  position: relative;
  display: flex;
  gap: 20px;
}

.users-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
}

.users-page__column:first-child {
  position: sticky;
  top: 83px;
  max-width: 35.5%;
  height: 100%;
  flex-shrink: 0;
}

.users-page__column_user {
  padding-top: calc(var(--role-filter-height) + 10px);
}

.users-page__list-wrapper {
  padding: 15px 3px 12px 12px;

  display: flex;
  flex-direction: column;
  gap: 15px;

  border-radius: 5px;
  background-color: var(--surface-overlay);
}

.users-page__list-title {
  align-self: center;
  color: var(--text-brand);
  font-weight: 700;
}

.users-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.users-page__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.users-page__button-icon {
  display: flex;
}

.profile-enter-active,
.profile-leave-active {
  transition: all 0.2s ease;
}
.profile-enter-from,
.profile-leave-to {
  opacity: 0;
}
.profile-enter-to,
.profile-leave-from {
  opacity: 1;
}

:deep(.roles-select .filter__options) {
  max-height: 427px;
  width: 296px;
}
</style>
