<template>
  <ModalRight
    v-bind="props"
    :data-testid="props.dataTestid"
    @unmount-close="closeModal"
    :loader="state.loader"
    width="587px"
  >
    <template #title> Информация о пользователе </template>
    <template #default v-if="state.user">
      <div class="modal-user-info-block">
        <AvatarBlock
          :url="state.user.image"
          :alt="state.user.initial"
          :is-edit="false"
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
          <template #title>День рождения</template>

          <template #default>{{ state.user.birthday }}</template>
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
import { onUnmounted, reactive, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import { IModalUserInfo } from './interfaces/interfaces';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import { useUsersStore } from '@/stores/users';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import AvatarBlock from './AvatarBlock.vue';
import UserContactInfo from './UserContactInfo.vue';
import UserRowInfo from './UserRowInfo.vue';

const props = withDefaults(defineProps<IModalUserInfo>(), {
  dataTestid: 'ModalUser'
});

const state = reactive({
  loader: false,
  user: null
});

const userStore = useUsersStore();

watch(
  () => props.open,
  async () => {
    if (!props.open || !props.id) return;

    state.loader = true;

    state.user = await userStore.getUserById(props.id);

    state.loader = false;
  }
);

const emits = defineEmits<IYModalEmit>();

const closeModal = () => {
  state.user = null;
  emits('unmount-close');
};

onUnmounted(() => {
  closeModal();
});
</script>

<style scoped>
.modal-user-info-block {
  display: flex;
  gap: 20px;

  & .modal-user-info-block__inital {
    color: var(--blue1);
    font-size: 20px;
    font-weight: 700;
    height: 20px;
  }

  & .modal-user-info-block__online {
    margin-top: 10px;
    color: var(--grey6);
    font-size: 16px;
    height: 19px;
  }

  & .modal-user-info-block__role {
    margin-top: 10px;
    font-size: 20px;
    height: 22px;
    font-size: 18px;
    color: var(--grey14);

    & > span {
      color: var(--blue1);
    }
  }
}

.modal-user-info__contact-label {
  margin: 5px 0 0;
  font-size: 18px;
  height: 22px;
}
</style>
