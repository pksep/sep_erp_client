<template>
  <ModalRight
    v-bind="props"
    data-tour-id="ModalUserInfo-Main"
    width="587px"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    :loader="state.loader"
    @unmount-close="closeModal"
    @unmount-refresh="loadUser"
    @unmount-support="startThisTour"
  >
    <template #title>
      <span data-tour-id="ModalUserInfo-Title">Информация о пользователе</span>
    </template>
    <template #default v-if="state.user">
      <div class="modal-user-info-block">
        <AvatarBlock
          data-tour-id="ModalUserInfo-Avatar"
          :alt="state.user.initial"
          :is-edit="false"
          :url="state.user.image"
          :width="125"
        />

        <div class="modal-user-info-block__details">
          <div
            class="modal-user-info-block__initial"
            data-tour-id="ModalUserInfo-Name"
          >
            {{ state.user.initial }}
          </div>

          <div
            class="modal-user-info-block__online"
            data-tour-id="ModalUserInfo-LastOnline"
          >
            Был в сети:
            {{
              getLocalDateAndTime(
                new Date(Number(state.user.last_online)),
                true
              )
            }}
          </div>
          <div
            class="modal-user-info-block__role"
            data-tour-id="ModalUserInfo-Position"
          >
            <span>Должность: </span>{{ state.user.role.name }}
          </div>
        </div>
      </div>

      <h3 class="modal-user-info__contact-label">Контактные данные</h3>

      <UserContactInfo data-tour-id="ModalUserInfo-Contacts">
        <UserRowInfo
          data-tour-id="ModalUserInfo-PersonnelNumber"
          :is-show-delete="false"
        >
          <template #title>Табельный номер</template>

          <template #default>{{ state.user.tabel }}</template>
        </UserRowInfo>
        <UserRowInfo data-tour-id="ModalUserInfo-Login" :is-show-delete="false">
          <template #title>Логин</template>

          <template #default>{{ state.user.login }}</template>
        </UserRowInfo>
        <UserRowInfo data-tour-id="ModalUserInfo-Phone" :is-show-delete="false">
          <template #title>Телефон</template>

          <template #default>{{ state.user.requisites?.[0]?.value }}</template>
        </UserRowInfo>
        <UserRowInfo :is-show-delete="false">
          <template #title>{{
            $tt('staff.requisites', WORK_PHONE_KEY)
          }}</template>

          <template #default>{{
            formatWorkPhone(workPhone) ?? workPhone
          }}</template>
        </UserRowInfo>
        <UserRowInfo data-tour-id="ModalUserInfo-Email" :is-show-delete="false">
          <template #title>Эл. почта</template>

          <template #default>{{ state.user.requisites?.[1]?.value }}</template>
        </UserRowInfo>
        <UserRowInfo
          data-tour-id="ModalUserInfo-Telegram"
          :is-show-delete="false"
        >
          <template #title>Телеграм</template>

          <template #default>{{ state.user.requisites?.[2]?.value }}</template>
        </UserRowInfo>
      </UserContactInfo>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalUserInfoTour } from './modal-user-info.tour';
import { computed, onUnmounted, reactive, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import { IModalUserInfo } from './interfaces/interfaces';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import AvatarBlock from './AvatarBlock.vue';
import UserContactInfo from './UserContactInfo.vue';
import UserRowInfo from './UserRowInfo.vue';
import { findWorkPhone, formatWorkPhone, WORK_PHONE_KEY } from './work-phone';
import useUsers from '@/api/users';
import { usePermissionsStore } from '@/stores/permissions';
import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const props = withDefaults(defineProps<IModalUserInfo>(), {
  dataTestid: 'ModalUser'
});

const state = reactive({
  loader: false,
  isFetchError: false,
  user: null
});

/** Читает рабочий телефон из контактных данных карточки. */
const workPhone = computed<string>(
  () => findWorkPhone(state.user?.requisites)?.value ?? ''
);

const { fetchGetUserById } = useUsers();
const permissionsStore = usePermissionsStore();

/** Определяет доступность подробной информации о сотрудниках. */
const canViewEmployee = computed<boolean>(() =>
  permissionsStore.can(
    EMPLOYEES_VIEW_PERMISSION.resource,
    EMPLOYEES_VIEW_PERMISSION.action
  )
);
const emits = defineEmits<IYModalEmit>();

/** Очищает чувствительные данные и закрывает модальное окно. */
const closeModal = (): void => {
  state.user = null;
  emits('unmount-close');
};

/** Загружает основную информацию о пользователе. */
const loadUser = async (): Promise<void> => {
  // Не выполняем запрос без идентификатора пользователя.
  if (!props.id) return;
  if (!canViewEmployee.value) {
    closeModal();
    return;
  }
  // Сохраняем текущего пользователя для восстановления после ошибки.
  const previousUser = state.user;
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  state.loader = true;
  try {
    // Выполняем основной запрос модального окна.
    const user = await fetchGetUserById({
      id: props.id,
      attributes: [
        'id',
        'initial',
        'tabel',
        'login',
        'last_online',
        'image',
        'requisites'
      ],
      includes: ['role']
    });
    if (!user) {
      state.isFetchError = true;
      return;
    }
    // Обновляем состояние только после успешного ответа.
    state.user = user;
  } catch (error) {
    // Восстанавливаем последние успешно загруженные данные.
    state.user = previousUser;
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return;
    state.isFetchError = true;
    // Сообщение показываем только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Всегда завершаем состояние загрузки.
    state.loader = false;
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open && props.id) {
      // При открытии загружаем основную сущность.
      await loadUser();
    } else if (!props.open) {
      // При закрытии сбрасываем состояние ошибки.
      state.isFetchError = false;
    }
  }
);

onUnmounted(() => {
  closeModal();
});
const { startThisTour } = useTour('modal-user-info-tour', modalUserInfoTour);
</script>

<style scoped>
.modal-user-info-block {
  display: flex;
  gap: 20px;
}

.modal-user-info-block__details {
  display: grid;
  align-content: start;
  justify-items: start;
  min-width: 0;
  overflow-wrap: anywhere;
}

.modal-user-info-block__initial {
  color: var(--text-brand);
  font-size: 20px;
  font-weight: 700;
}

.modal-user-info-block__online {
  margin-top: 10px;
  color: var(--text-secondary);
  font-size: 16px;
}

.modal-user-info-block__role {
  margin-top: 10px;
  font-size: 18px;
  color: var(--text-primary);

  & > span {
    color: var(--text-brand);
  }
}

.modal-user-info__contact-label {
  margin: 5px 0 0;
  font-size: 18px;
  height: 22px;
}
</style>
