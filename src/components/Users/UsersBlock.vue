<template>
  <div class="users-block" data-testId="UsersBlock">
    <div class="users-block__block" data-testId="UsersBlock-Block-1"></div>

    <div class="users-block__block" data-testId="UsersBlock-Block-2"></div>

    <div class="users-block__block" data-testId="UsersBlock-Block-3">
      <div class="users-block__info">
        <div class="users-block__info-title">Примечание</div>

        <YTextarea
          v-model="user.primetch"
          type="minor"
          class="users-block__textarea"
        />
      </div>

      <div class="users-block__info">
        <div class="users-block__info-title">Характеристики</div>

        <YTextarea
          v-model="user.haracteristic"
          type="minor"
          class="users-block__textarea"
        />
      </div>
    </div>

    <div class="users-block__block" data-testId="UsersBlock-Block-4"></div>

    <div class="users-block__block" data-testId="UsersBlock-Block-5"></div>

    <div class="users-block__bottom" data-testId="UsersBlock-Bottom">
      <YButton type="outline">Отменить</YButton>

      <YButton>Сохранить</YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  IUserForm,
  IUsersBlockProps
} from '@/components/Users/interfaces/interfaces';
import { ref, watchEffect } from 'vue';

defineOptions({
  name: 'UsersBlock'
});

const props = defineProps<IUsersBlockProps>();

const getResetForm = (): IUserForm => ({
  adress: '',
  adressProps: '',
  birhday: '',
  dateUnWork: '',
  dateWork: '',
  email: '',
  haracteristic: '',
  initial: '',
  last_online: '',
  login: '',
  phone: '',
  primetch: '',
  remote_work: false,
  rolesId: null,
  role: null,
  tabel: '',
  image: ''
});

const user = ref<IUserForm>(getResetForm());

watchEffect(() => {
  if (props.user) {
    user.value = {
      role: props.user.role,
      adress: props.user.adress,
      adressProps: props.user.adressProps,
      birhday: props.user.birhday,
      dateUnWork: props.user.dateUnWork,
      dateWork: props.user.dateWork,
      email: props.user.email,
      haracteristic: props.user.haracteristic,
      initial: props.user.initial,
      last_online: props.user.last_online,
      login: props.user.login,
      phone: props.user.phone,
      primetch: props.user.primetch,
      remote_work: props.user.remote_work,
      rolesId: props.user.rolesId,
      tabel: props.user.tabel,
      image: props.user.image
    };
  } else {
    user.value = getResetForm();
  }
});
</script>

<style scoped>
.users-block {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;

  padding: 30px;

  background-color: var(--white);
}

.users-block__block {
  height: 20vh;
}

:deep(fieldset.users-block__textarea textarea.input-yui-kit__input) {
  height: 127px;
}

.users-block__bottom {
  position: sticky;
  bottom: 30px;
  padding: 15px;

  display: flex;
  justify-content: center;
  gap: 20px;

  background-color: var(--white);

  border-radius: 10px;

  box-shadow: 0 0 22px 0 rgba(0, 0, 0, 0.07);
}
</style>
