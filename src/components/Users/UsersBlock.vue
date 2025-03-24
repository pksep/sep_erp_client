<template>
  <div class="users-block" data-testId="UsersBlock">
    <div class="users-block__block" data-testId="UsersBlock-Block-1">
      <AvatarBlock
        :url="user.image"
        :alt="user.initial"
        :is-edit="isCreated || isEdit"
        @unmmount-edit="handleEditAvatar"
      />

      <div class="users-block__header">
        <div class="users-block__head">
          <div v-if="isShow" class="users-block__name">{{ user.initial }}</div>

          <YInput
            v-if="isCreated || isEdit"
            v-model="user.initial"
            class="users-block__input"
            placeholder="Введите ФИО"
            required
            :inputMessage="inputMessage"
          />

          <div class="users-block__online">
            Был в сети:
            {{ onlineDate }}
          </div>
        </div>

        <div class="users-block__attr">
          <label class="users-block__label">
            <span class="users-block__label-text">Удаленное подключение</span>
            <YCheckbox
              :disabled="isShow"
              v-model="user.remote_work"
              class="users-block__checkbox"
            />
          </label>
        </div>
      </div>
    </div>

    <div class="users-block__block" data-testId="UsersBlock-Block-2"></div>

    <div
      class="users-block__block users-block__block_textarea"
      data-testId="UsersBlock-Block-3"
    >
      <div class="users-block__info">
        <div class="users-block__info-title">Примечание</div>

        <YTextarea
          :readonly="isShow"
          v-model="user.primetch"
          type="minor"
          class="users-block__textarea"
        />
      </div>

      <div class="users-block__info">
        <div class="users-block__info-title">Характеристики</div>

        <YTextarea
          :readonly="isShow"
          v-model="user.haracteristic"
          type="minor"
          class="users-block__textarea"
        />
      </div>
    </div>

    <div class="users-block__block" data-testId="UsersBlock-Block-4">
      <div class="users-block__info-title">Медиа файлы</div>

      <div class="users-block__flex">
        <YSlide />

        <div class="users-block__column">
          <UsersFileTable :files="formatedFile" />
          <FileUpload accept=".png" />
        </div>
      </div>
    </div>

    <div class="users-block__block" data-testId="UsersBlock-Block-5"></div>

    <div
      v-if="isCreated || isEdit"
      class="users-block__bottom"
      data-testId="UsersBlock-Bottom"
    >
      <YButton type="outline">Отменить</YButton>

      <YButton>Сохранить</YButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import FileUpload from '@/components/FileUpload/FileUpload.vue';
import AvatarBlock from '@/components/Users/AvatarBlock.vue';
import {
  IUserForm,
  IUsersBlockProps,
  IUsersFile
} from '@/components/Users/interfaces/interfaces';
import UsersFileTable from '@/components/Users/UsersFileTable.vue';
import { IFile } from '@/stores/interfaces/files';
import { computed, ref, watchEffect } from 'vue';

defineOptions({
  name: 'UsersBlock'
});

const props = withDefaults(defineProps<IUsersBlockProps>(), {
  type: 'show'
});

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
const files = ref<IFile[] | null>(null);
const inputMessage = ref<string>('Введите ФИО');
const formatedFile = computed<IUsersFile[]>(() =>
  files.value.map(file => ({ id: file.id, name: file.name }))
);
const isShow = computed(() => props.type === 'show');
const isCreated = computed(() => props.type === 'create');
const isEdit = computed(() => props.type === 'edit');
const onlineDate = computed(() => {
  if (user.value.last_online) {
    const date = new Date(Number(user.value.last_online));
    const formatedDate = date.toLocaleDateString();
    const time = date.toLocaleTimeString().slice(0, 5);
    return `${formatedDate} ${time}`;
  }

  return 'никогда';
});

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

    files.value = props.user.documents;
  } else {
    user.value = getResetForm();
    files.value = [];
  }
});

watchEffect(() => {
  if (user.value && user.value.initial.length) {
    inputMessage.value = 'ФИО';
    return;
  }
  inputMessage.value = 'Введите Фио';
});

const handleEditAvatar = (): void => {
  console.log('edit avata by user ');
};
</script>

<style scoped>
.users-block,
.users-block__info,
.users-block__header,
.users-block__head {
  display: flex;
  flex-direction: column;
}

.users-block {
  position: relative;
  gap: 20px;

  padding: 30px;

  background-color: var(--white);
}

.users-block__block {
  display: flex;
  gap: 20px;
}

.users-block__block:nth-child(4) {
  flex-direction: column;
  gap: 10px;
}

.users-block__block_textarea {
  flex-wrap: wrap;
}

.users-block__info {
  flex: 1 1 0;

  gap: 10px;
}

.users-block__info-title {
  font-size: 18px;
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

.users-block__header {
  gap: 30px;
}

.users-block__head {
  gap: 10px;
}

.users-block__name {
  color: var(--blue1);
  font-size: 20px;
  font-weight: 700;
}

.users-block__online {
  color: var(--grey6);
}

.users-block__input {
  width: 423px;
  margin: 0;
}

.users-block__attr {
}

.users-block__label {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 10px;
}

.users-block__label:has(.users-block__checkbox:disabled) {
  cursor: default;
}

.users-block__label-text {
}

.users-block .users-block__checkbox {
  margin: 0;
  --size: 20px;
}
</style>
