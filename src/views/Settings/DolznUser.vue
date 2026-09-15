<template>
  <BasePage
    class="dolzn-user"
    data-tour-id="DolznUser-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Должности сотрудников </template>
    <template #default>
      <div class="dolzn-user__column">
        <TableDolzn
          ref="tableRef"
          class="dolzn-user__table"
          :choosed-role
          :is-loading="state.isTableLoading"
          :roles="allRoles"
          @unmount-choose="handleChoose"
        />
        <div class="dolzn-user__buttons">
          <YButton
            class="dolzn-user__button"
            size="small"
            :disabled="!state.hasAcess"
            @click="handleCreate"
            data-tour-id="DolznUser-Button-Dobavit-1"
          >
            <template #left-icon>
              <YIcon name="plus16" :height="16" :width="16" />
            </template>
            <template #default>Добавить</template>
          </YButton>
          {{ state.paramters }}
          <YButton
            class="dolzn-user__button"
            size="small"
            :disabled="!state.isCanChange"
            @click="handleEdit"
            data-tour-id="DolznUser-Button-Redaktirovat-2"
          >
            <template #left-icon>
              <YIcon name="editing" :height="16" :width="16" />
            </template>
            <template #default>Редактировать</template>
          </YButton>
          <YButton
            class="dolzn-user__button"
            size="small"
            :disabled="!state.isCanChange"
            @click="handleDelete"
            data-tour-id="DolznUser-Button-Arhiv-3"
          >
            <template #left-icon>
              <YIcon name="archive" :height="16" :width="16" />
            </template>
            <template #default>Архив</template>
          </YButton>
        </div>
      </div>
      <ModalRoles
        :open="state.isShowModal"
        :parametrs="parametrs"
        @unmount-action="handleAction"
        @unmount-cancel="hideModal"
      />
      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="hideModal"
        @unmount-confirm="deleteRole"
      >
        <template #title>Архив</template> Вы уверены, что хотите перенести в
        архив “{{ choosedRole?.name }}”?
      </ModalConfirm>
      <Loader v-if="state.loader" data-testid="DolznUser-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { dolznUserTour } from './dolzn-user.tour';import {  computed,  ComputedRef,  onMounted,  onUnmounted,  reactive,  useTemplateRef} from 'vue';import { useAuthStore } from '@/stores/auth';import BasePage from '@/components/BasePage/BasePage.vue';import TableDolzn from '@/components/DolznUser/TableDolzn.vue';import useDolznUser from '@/components/DolznUser/extensions/use-dolzn-user';import ModalRoles from '@/components/DolznUser/ModalRoles.vue';import { IRole } from '@/stores/interfaces/roles/interface';import { IModalRoleActionDto } from '@/components/DolznUser/interfaces/interfaces';import changeStyleProperties from '@/utils/changeStyleProperties';import ModalConfirm from '@/UI/ModalConfirm.vue';import { ActionsEnum } from '@/layouts/enums/enums';const authStore = useAuthStore();const {  allRoles,  choosedRole,  createRole,  updateRole,  fetchRoles,  deleteRole,  handleChoose: composableHandleChoose} = useDolznUser();const state = reactive<{  isShowModal: boolean;  isShowConfirm: boolean;  loader: boolean;  isTableLoading: boolean;  type: ActionsEnum.create | ActionsEnum.update;  hasAcess: ComputedRef<boolean>;  isCanChange: ComputedRef<boolean>;}>({  isShowConfirm: false,  isShowModal: false,  loader: false,  isTableLoading: false,  type: ActionsEnum.create,  hasAcess: computed(() =>    authStore.hasRoleAccess(      'settings',      'changeEverything',      'positionEmployees',      true    )  ),  isCanChange: computed(() => state.hasAcess && Boolean(choosedRole.value))});const parametrs = computed<{  type: ActionsEnum.create | ActionsEnum.update;  role: IRole | null;  id: number;  name: string;  description: string;}>(() => ({  type: state.type,  role: choosedRole.value,  id: choosedRole.value?.id,  description: choosedRole.value?.description,  name: choosedRole.value?.name}));const tableRef = useTemplateRef<InstanceType<typeof TableDolzn>>('tableRef');const hideModal = (): void => {  state.isShowModal = false;  state.isShowConfirm = false;};const showModalRoles = (): void => {  state.isShowModal = true;};const showConfirm = (): void => {  state.isShowConfirm = true;};const handleChoose = (role: IRole | null): void => {  composableHandleChoose(role);};const handleCreate = (): void => {  (state.type = ActionsEnum.create), showModalRoles();};const handleDelete = (): void => {  showConfirm();};const handleEdit = (): void => {  state.type = ActionsEnum.update;  showModalRoles();};const handleAction = async (data: IModalRoleActionDto): Promise<void> => {  state.loader = true;  if (state.type === ActionsEnum.create) {    await createRole({      description: data.description,      name: data.name    });  } else if (state.type === ActionsEnum.update) {    await updateRole(data.name, data.description);  }  state.loader = false;};/** * Загружает список должностей с табличным skeleton. */const fetchRolesWithSkeleton = async (): Promise<void> => {  // Включаем skeleton только для данных таблицы.  state.isTableLoading = true;  try {    // Запрашиваем актуальный список должностей сотрудников.    await fetchRoles();  } finally {    // Снимаем skeleton даже при ошибке запроса.    state.isTableLoading = false;  }};const setHeight = (): void => {  if (tableRef.value) {    const height = document.documentElement.clientHeight;    const tableHeight = height - 209 - 66;    changeStyleProperties(      {        '--table-body-max-height': tableHeight + 'px'      },      tableRef.value.$el    );  }};onMounted(async () => {  setHeight();  window.addEventListener('resize', setHeight);  await fetchRolesWithSkeleton();});onUnmounted(() => {  window.removeEventListener('resize', setHeight);});const { startThisTour } = useTour('dolzn-user-tour', dolznUserTour);
</script>
<style scoped>
.dolzn-user {
  --base-page-font-size: 16px;
}
.dolzn-user__column {
  display: flex;
  flex-direction: column;
  max-width: 770px;
  gap: 10px;
}
.dolzn-user__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}
.dolzn-user__button {
  padding: 10.5px 13px;
  gap: 10px;
}
.dolzn-user__button:first-child :deep(svg) {
  display: flex;
}
.dolzn-user__table {
  max-height: calc(100vh - 207px);
}
</style>
<template>
  <BasePage class="dolzn-user">
    <template #title> Должности сотрудников </template>
    <template #default>
      <div class="dolzn-user__column">
        <TableDolzn
          ref="tableRef"
          class="dolzn-user__table"
          :choosed-role
          :is-loading="state.isTableLoading"
          :roles="allRoles"
          @unmount-choose="handleChoose"
        />
        <div class="dolzn-user__buttons">
          <YButton
            v-permission-disabled="SETTINGS_POSITIONS_PERMISSIONS.create"
            class="dolzn-user__button"
            size="small"
            @click="handleCreate"
          >
            <template #left-icon>
              <YIcon name="plus16" :height="16" :width="16" />
            </template>
            <template #default>Добавить</template>
          </YButton>
          {{ state.paramters }}
          <YButton
            v-permission-disabled="SETTINGS_POSITIONS_PERMISSIONS.update"
            class="dolzn-user__button"
            size="small"
            :disabled="!state.isCanChange"
            @click="handleEdit"
          >
            <template #left-icon>
              <YIcon name="editing" :height="16" :width="16" />
            </template>
            <template #default>Редактировать</template>
          </YButton>
          <span
            class="dolzn-user__archive-control"
            :title="archiveDisabledReason"
          >
            <YButton
              v-permission-disabled="SETTINGS_POSITIONS_PERMISSIONS.archive"
              class="dolzn-user__button"
              size="small"
              :disabled="!state.isCanArchive"
              @click="handleArchive"
            >
              <template #left-icon>
                <YIcon name="archive" :height="16" :width="16" />
              </template>
              <template #default>Архив</template>
            </YButton>
          </span>
        </div>
      </div>
      <ModalRoles
        :open="state.isShowModal"
        :parametrs="parametrs"
        @unmount-action="handleAction"
        @unmount-cancel="hideModal"
      />
      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="hideModal"
        @unmount-confirm="handleArchiveConfirm"
      >
        <template #title>Архив</template> Вы уверены, что хотите перенести в
        архив “{{ choosedRole?.name }}”?
      </ModalConfirm>
      <Loader v-if="state.loader" data-testid="DolznUser-Loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import {  computed,  ComputedRef,  onMounted,  onUnmounted,  reactive,  useTemplateRef} from 'vue';import BasePage from '@/components/BasePage/BasePage.vue';import TableDolzn from '@/components/DolznUser/TableDolzn.vue';import useDolznUser from '@/components/DolznUser/extensions/use-dolzn-user';import ModalRoles from '@/components/DolznUser/ModalRoles.vue';import { IRole } from '@/stores/interfaces/roles/interface';import { IModalRoleActionDto } from '@/components/DolznUser/interfaces/interfaces';import changeStyleProperties from '@/utils/changeStyleProperties';import ModalConfirm from '@/UI/ModalConfirm.vue';import { ActionsEnum } from '@/layouts/enums/enums';import { SETTINGS_POSITIONS_PERMISSIONS } from '@/utils/permissions/permission-policies';import { usePermissionsStore } from '@/stores/permissions';const permissionsStore = usePermissionsStore();const {  allRoles,  choosedRole,  createRole,  updateRole,  fetchRoles,  archiveRole,  handleChoose: composableHandleChoose} = useDolznUser();const state = reactive<{  isShowModal: boolean;  isShowConfirm: boolean;  loader: boolean;  isTableLoading: boolean;  type: ActionsEnum.create | ActionsEnum.update;  isCanChange: ComputedRef<boolean>;  isCanArchive: ComputedRef<boolean>;}>({  isShowConfirm: false,  isShowModal: false,  loader: false,  isTableLoading: false,  type: ActionsEnum.create,  isCanChange: computed(() => Boolean(choosedRole.value)),  isCanArchive: computed(    () => Boolean(choosedRole.value) && !choosedRole.value?.is_system  )});/** Объясняет бизнес-причину недоступности архивирования роли. */const archiveDisabledReason = computed(() => {  // Без выбранной строки действие неприменимо.  if (!choosedRole.value) return 'Выберите роль';  // Администратор является постоянной системной ролью.  if (choosedRole.value.is_system) {    return 'Системную роль «Администратор» нельзя архивировать';  }  // Разрешённая обычная роль не требует дополнительной подсказки.  return undefined;});const parametrs = computed<{  type: ActionsEnum.create | ActionsEnum.update;  role: IRole | null;  id: number;  name: string;  description: string;}>(() => ({  type: state.type,  role: choosedRole.value,  id: choosedRole.value?.id,  description: choosedRole.value?.description,  name: choosedRole.value?.name}));const tableRef = useTemplateRef<InstanceType<typeof TableDolzn>>('tableRef');const hideModal = (): void => {  state.isShowModal = false;  state.isShowConfirm = false;};const showModalRoles = (): void => {  state.isShowModal = true;};/** Открывает подтверждение при наличии разрешения на архивирование должностей. */const showConfirm = (): void => {  // Программный вызов не должен обходить состояние disabled на кнопке.  if (!permissionsStore.canRequirement(SETTINGS_POSITIONS_PERMISSIONS.archive))    return;  state.isShowConfirm = true;};const handleChoose = (role: IRole | null): void => {  composableHandleChoose(role);};const handleCreate = (): void => {  (state.type = ActionsEnum.create), showModalRoles();};const handleArchive = (): void => {  showConfirm();};/** Архивирует выбранную должность только при актуальном разрешении роли. */const handleArchiveConfirm = async (): Promise<void> => {  // Повторная проверка защищает момент непосредственной отправки запроса.  if (!permissionsStore.canRequirement(SETTINGS_POSITIONS_PERMISSIONS.archive))    return;  await archiveRole();};const handleEdit = (): void => {  state.type = ActionsEnum.update;  showModalRoles();};const handleAction = async (data: IModalRoleActionDto): Promise<void> => {  state.loader = true;  if (state.type === ActionsEnum.create) {    await createRole({      description: data.description,      name: data.name    });  } else if (state.type === ActionsEnum.update) {    await updateRole(data.name, data.description);  }  state.loader = false;};/** * Загружает список должностей с табличным skeleton. */const fetchRolesWithSkeleton = async (): Promise<void> => {  // Включаем skeleton только для данных таблицы.  state.isTableLoading = true;  try {    // Запрашиваем актуальный список должностей сотрудников.    await fetchRoles();  } finally {    // Снимаем skeleton даже при ошибке запроса.    state.isTableLoading = false;  }};const setHeight = (): void => {  if (tableRef.value) {    const height = document.documentElement.clientHeight;    const tableHeight = height - 209 - 66;    changeStyleProperties(      {        '--table-body-max-height': tableHeight + 'px'      },      tableRef.value.$el    );  }};onMounted(async () => {  setHeight();  window.addEventListener('resize', setHeight);  await fetchRolesWithSkeleton();});onUnmounted(() => {  window.removeEventListener('resize', setHeight);});
</script>
<style scoped>
.dolzn-user {
  --base-page-font-size: 16px;
}
.dolzn-user__column {
  display: flex;
  flex-direction: column;
  max-width: 770px;
  gap: 10px;
}
.dolzn-user__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}
.dolzn-user__button {
  padding: 10.5px 13px;
  gap: 10px;
}
.dolzn-user__button:first-child :deep(svg) {
  display: flex;
}
.dolzn-user__table {
  max-height: calc(100vh - 207px);
}
</style>
