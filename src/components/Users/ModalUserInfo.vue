<template>
  <ModalRight
    v-bind="props"
    width="587px"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    :loader="state.loader"
    @unmount-close="closeModal"
    @unmount-refresh="loadUser"
    data-tour-id="ModalUserInfo-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Информация о пользователе </template>
    <template #default v-if="state.user">
      <div class="modal-user-info-block">
        <AvatarBlock
          :alt="state.user.initial"
          :is-edit="false"
          :url="state.user.image"
          :width="125"
        />
        <div>
          <div class="modal-user-info-block__inital">
            {{ state.user.initial }}
          </div>
          <div class="modal-user-info-block__online">
            Был в сети:
            {{
              getLocalDateAndTime(
                new Date(Number(state.user.last_online)),
                true
              )
            }}
          </div>
          <div class="modal-user-info-block__role">
            <span>Должность: </span>{{ state.user.role.name }}
          </div>
        </div>
      </div>
      <h3 class="modal-user-info__contact-label">Контактные данные</h3>
      <UserContactInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Табельный номер</template>
          <template #default>{{ state.user.tabel }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Логин</template>
          <template #default>{{ state.user.login }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Телефон</template>
          <template #default>{{ state.user.requisites[0].value }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Эл. почта</template>
          <template #default>{{ state.user.requisites[1].value }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Телеграм</template>
          <template #default>{{ state.user.requisites[2].value }}</template>
        </UserRowInfo>
      </UserContactInfo>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { modalUserInfoTour } from './modal-user-info.tour';import { onUnmounted, reactive, watch } from 'vue';import ModalRight from '@/UI/ModalRight.vue';import { IModalUserInfo } from './interfaces/interfaces';import { IYModalEmit } from '@/UI/interfaces/interfaces';import { getLocalDateAndTime } from '@/utils/date/date-to-locale';import AvatarBlock from './AvatarBlock.vue';import UserContactInfo from './UserContactInfo.vue';import UserRowInfo from './UserRowInfo.vue';import useUsers from '@/api/users';import { isAbortError, showMessage } from '@/utils';import { isClientError } from '@pksep/reqi';const props = withDefaults(defineProps<IModalUserInfo>(), {  dataTestid: 'ModalUser'});const state = reactive({  loader: false,  isFetchError: false,  user: null});const { fetchGetUserById } = useUsers();/** Загружает основную информацию о пользователе. */const loadUser = async (): Promise<void> => {  // Не выполняем запрос без идентификатора пользователя.  if (!props.id) return;  // Сохраняем текущего пользователя для восстановления после ошибки.  const previousUser = state.user;  // Сбрасываем ошибку перед повторной загрузкой.  state.isFetchError = false;  state.loader = true;  try {    // Выполняем основной запрос модального окна.    const user = await fetchGetUserById({      id: props.id,      attributes: [        'id',        'tabel',        'login',        'last_online',        'image',        'requisites'      ],      includes: ['role']    });    if (!user) {      state.isFetchError = true;      return;    }    // Обновляем состояние только после успешного ответа.    state.user = user;  } catch (error) {    // Восстанавливаем последние успешно загруженные данные.    state.user = previousUser;    // Отменённый запрос не отображаем как ошибку.    if (isAbortError(error)) return;    state.isFetchError = true;    // Сообщение показываем только для клиентской ошибки.    if (isClientError(error)) {      showMessage('', error.message, 'e');      return;    }    throw error;  } finally {    // Всегда завершаем состояние загрузки.    state.loader = false;  }};watch(  () => props.open,  async () => {    if (props.open && props.id) {      // При открытии загружаем основную сущность.      await loadUser();    } else if (!props.open) {      // При закрытии сбрасываем состояние ошибки.      state.isFetchError = false;    }  });const emits = defineEmits<IYModalEmit>();/** Закрывает модальное окно и очищает его состояние. */const closeModal = (): void => {  // Очищаем данные текущего пользователя.  state.user = null;  state.isFetchError = false;  // Уведомляем родительский компонент о закрытии.  emits('unmount-close');};onUnmounted(() => {  closeModal();});const { startThisTour } = useTour('modal-user-info-tour', modalUserInfoTour);
</script>
<style scoped>
.modal-user-info-block {
  display: flex;
  gap: 20px;
  & .modal-user-info-block__inital {
    color: var(--text-brand);
    font-size: 20px;
    font-weight: 700;
    height: 20px;
  }
  & .modal-user-info-block__online {
    margin-top: 10px;
    color: var(--text-secondary);
    font-size: 16px;
    height: 19px;
  }
  & .modal-user-info-block__role {
    margin-top: 10px;
    font-size: 20px;
    height: 22px;
    font-size: 18px;
    color: var(--text-primary);
    & > span {
      color: var(--text-brand);
    }
  }
}
.modal-user-info__contact-label {
  margin: 5px 0 0;
  font-size: 18px;
  height: 22px;
}
</style>
<template>
  <ModalRight
    v-bind="props"
    width="587px"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    :loader="state.loader"
    @unmount-close="closeModal"
    @unmount-refresh="loadUser"
  >
    <template #title> Информация о пользователе </template>
    <template #default v-if="state.user">
      <div class="modal-user-info-block">
        <AvatarBlock
          :alt="state.user.initial"
          :is-edit="false"
          :url="state.user.image"
          :width="125"
        />
        <div>
          <div class="modal-user-info-block__inital">
            {{ state.user.initial }}
          </div>
          <div class="modal-user-info-block__online">
            Был в сети:
            {{
              getLocalDateAndTime(
                new Date(Number(state.user.last_online)),
                true
              )
            }}
          </div>
          <div class="modal-user-info-block__role">
            <span>Должность: </span>{{ state.user.role.name }}
          </div>
        </div>
      </div>
      <h3 class="modal-user-info__contact-label">Контактные данные</h3>
      <UserContactInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Табельный номер</template>
          <template #default>{{ state.user.tabel }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Логин</template>
          <template #default>{{ state.user.login }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Телефон</template>
          <template #default>{{ state.user.requisites[0].value }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Эл. почта</template>
          <template #default>{{ state.user.requisites[1].value }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>Телеграм</template>
          <template #default>{{ state.user.requisites[2].value }}</template>
        </UserRowInfo>
      </UserContactInfo>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { computed, onUnmounted, reactive, watch } from 'vue';import ModalRight from '@/UI/ModalRight.vue';import { IModalUserInfo } from './interfaces/interfaces';import { IYModalEmit } from '@/UI/interfaces/interfaces';import { getLocalDateAndTime } from '@/utils/date/date-to-locale';import AvatarBlock from './AvatarBlock.vue';import UserContactInfo from './UserContactInfo.vue';import UserRowInfo from './UserRowInfo.vue';import useUsers from '@/api/users';import { usePermissionsStore } from '@/stores/permissions';import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';import { isAbortError, showMessage } from '@/utils';import { isClientError } from '@pksep/reqi';const props = withDefaults(defineProps<IModalUserInfo>(), {  dataTestid: 'ModalUser'});const state = reactive({  loader: false,  isFetchError: false,  user: null});const { fetchGetUserById } = useUsers();const permissionsStore = usePermissionsStore();/** Определяет доступность подробной информации о сотрудниках. */const canViewEmployee = computed<boolean>(() =>  permissionsStore.can(    EMPLOYEES_VIEW_PERMISSION.resource,    EMPLOYEES_VIEW_PERMISSION.action  ));const emits = defineEmits<IYModalEmit>();/** Очищает чувствительные данные и закрывает модальное окно. */const closeModal = (): void => {  state.user = null;  emits('unmount-close');};/** Загружает основную информацию о пользователе. */const loadUser = async (): Promise<void> => {  // Не выполняем запрос без идентификатора пользователя.  if (!props.id) return;  if (!canViewEmployee.value) {    closeModal();    return;  }  // Сохраняем текущего пользователя для восстановления после ошибки.  const previousUser = state.user;  // Сбрасываем ошибку перед повторной загрузкой.  state.isFetchError = false;  state.loader = true;  try {    // Выполняем основной запрос модального окна.    const user = await fetchGetUserById({      id: props.id,      attributes: [        'id',        'tabel',        'login',        'last_online',        'image',        'requisites'      ],      includes: ['role']    });    if (!user) {      state.isFetchError = true;      return;    }    // Обновляем состояние только после успешного ответа.    state.user = user;  } catch (error) {    // Восстанавливаем последние успешно загруженные данные.    state.user = previousUser;    // Отменённый запрос не отображаем как ошибку.    if (isAbortError(error)) return;    state.isFetchError = true;    // Сообщение показываем только для клиентской ошибки.    if (isClientError(error)) {      showMessage('', error.message, 'e');      return;    }    throw error;  } finally {    // Всегда завершаем состояние загрузки.    state.loader = false;  }};watch(  () => props.open,  async () => {    if (props.open && props.id) {      // При открытии загружаем основную сущность.      await loadUser();    } else if (!props.open) {      // При закрытии сбрасываем состояние ошибки.      state.isFetchError = false;    }  });onUnmounted(() => {  closeModal();});
</script>
<style scoped>
.modal-user-info-block {
  display: flex;
  gap: 20px;
  & .modal-user-info-block__inital {
    color: var(--text-brand);
    font-size: 20px;
    font-weight: 700;
    height: 20px;
  }
  & .modal-user-info-block__online {
    margin-top: 10px;
    color: var(--text-secondary);
    font-size: 16px;
    height: 19px;
  }
  & .modal-user-info-block__role {
    margin-top: 10px;
    font-size: 20px;
    height: 22px;
    font-size: 18px;
    color: var(--text-primary);
    & > span {
      color: var(--text-brand);
    }
  }
}
.modal-user-info__contact-label {
  margin: 5px 0 0;
  font-size: 18px;
  height: 22px;
}
</style>
