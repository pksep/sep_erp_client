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

    <div
      v-if="files.length || isEdit || isCreated"
      class="users-block__block"
      data-testId="UsersBlock-Block-4"
    >
      <div class="users-block__info-title">Медиа файлы</div>

      <div class="users-block__flex">
        <YSlider v-if="files.length" :items="filesPath" />

        <div class="users-block__column">
          <UsersFileTable
            class="users-block__file-table"
            v-if="files.length"
            :files="formatedFile"
            @unmount-change="handleChangeChooseFiles"
          />

          <div v-if="files.length" class="users-block__buttons">
            <YButton
              :disabled="!choosenFiles.length"
              class="users-block__button small"
              @click="printFiles"
            >
              <template #left-icon>
                <YIcon
                  class="users-block__icon"
                  :width="16"
                  :height="16"
                  name="printer"
                />
              </template>

              <template #default> Печать</template>
            </YButton>

            <YButton
              :disabled="!choosenFiles.length"
              v-if="isEdit || isCreated"
              class="users-block__button"
              @click="handleDeleteFiles"
            >
              <template #left-icon>
                <YIcon
                  class="users-block__icon"
                  :width="16"
                  :height="16"
                  name="trash"
                />
              </template>

              <template #default> Удалить</template>
            </YButton>
          </div>

          <FileUpload
            v-if="isEdit || isCreated"
            accept=".png"
            multiple
            @unmount-change="handleChooseFile"
          />

          <YButton
            v-if="isCreated || isEdit"
            class="users-block__button users-block__button_end"
            @click="showFileBaseModal"
          >
            <template #left-icon>
              <YIcon
                class="users-block__icon"
                :width="16"
                :height="16"
                name="plus16"
              />
            </template>

            <template #default> Добавить из базы</template>
          </YButton>
        </div>
      </div>
    </div>

    <div class="users-block__block" data-testId="UsersBlock-Block-5"></div>

    <div
      v-if="isCreated || isEdit"
      class="users-block__bottom"
      data-testId="UsersBlock-Bottom"
    >
      <YButton type="outline" @click="rejectSave">Отменить</YButton>

      <YButton @click="saveData">Сохранить</YButton>
    </div>

    <ModalAddFile
      v-if="isShowFileModal"
      :parametrs="loadedFiles"
      @unmount-close="hideModal"
      @unmount="handleAddedFile"
    />

    <ModalBaseFiles
      v-if="isShowFileBaseModal"
      @unmount-close="hideModal"
      @unmount="handleChangeBaseFile"
    />

    <Loader v-if="loader" />
  </div>
</template>

<script setup lang="ts">
import FileUpload from '@/components/FileUpload/FileUpload.vue';
import AvatarBlock from '@/components/Users/AvatarBlock.vue';
import {
  IUserForm,
  IUsersBlockEmit,
  IUsersBlockProps,
  IUsersFile
} from '@/components/Users/interfaces/interfaces';
import ModalAddFile from '@/components/Users/ModalAddFile.vue';
import ModalBaseFiles from '@/components/Users/ModalBaseFiles.vue';
import UsersFileTable from '@/components/Users/UsersFileTable.vue';
import { useFilesStore } from '@/stores/files';
import { IFile } from '@/stores/interfaces/files';
import { useUsersStore } from '@/stores/users';
import Loader from '@/UI/Loader.vue';
import { showMessage } from '@/utils';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { photoPreloadUrl } from '@sep-erp-server/zod-shared';
import { isArray } from 'lodash';
import printJS from 'print-js';
import { computed, ref, watchEffect } from 'vue';

defineOptions({
  name: 'UsersBlock'
});
const usersStore = useUsersStore();
const filesStore = useFilesStore();
const props = withDefaults(defineProps<IUsersBlockProps>(), {
  type: 'show'
});
const emit = defineEmits<IUsersBlockEmit>();

const getResetForm = (): IUserForm => ({
  adress: '',
  adressProps: '',
  birthday: '',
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
const loader = ref<boolean>(false);
const user = ref<IUserForm>(getResetForm());
const files = ref<IFile[] | null>(null);
const loadedFiles = ref<File[]>();
const unstageFiles = ref<{
  default: File[];
  existing: IFile[];
  delete: IFile[];
  formData?: FormData;
}>({
  default: [],
  existing: [],
  delete: []
});
const inputMessage = ref<string>('Введите ФИО');
const formatedFile = computed<IUsersFile[]>(() =>
  files.value
    .map(file => ({
      id: file.id,
      name: file.name
    }))
    .concat(
      ...unstageFiles.value.default.map(file => ({
        id: file.lastModified,
        name: file.name
      }))
    )
    .concat(
      ...unstageFiles.value.existing.map(file => ({
        id: file.id,
        name: file.name
      }))
    )
    .filter(
      file =>
        !unstageFiles.value.delete.map(value => value.id).includes(file.id)
    )
);
const filesPath = computed(() => {
  if (files.value) {
    return files.value.map(file => ({
      path: import.meta.env.VITE_PATH_TO_SERVER + '/' + file.path
    }));
  }

  return [];
});
const choosenFiles = ref<IUsersFile[]>([]);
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

const isShowFileModal = ref<boolean>(false);
const isShowFileBaseModal = ref<boolean>(false);

watchEffect(() => {
  if (props.user && props.type !== 'create') {
    user.value = {
      role: props.user.role,
      adress: props.user.adress,
      adressProps: props.user.adressProps,
      birthday: props.user.birthday,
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

const setStageData = (): void => {
  if (props.user) {
    user.value = {
      role: props.user.role,
      adress: props.user.adress,
      adressProps: props.user.adressProps,
      birthday: props.user.birthday,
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
  }
};

const setResetData = (): void => {
  user.value = getResetForm();
  files.value = [];
};

watchEffect(() => {
  if (user.value && user.value.initial.length) {
    inputMessage.value = 'ФИО';
    return;
  }
  inputMessage.value = 'Введите Фио';
});

const hideModal = (): void => {
  isShowFileModal.value = false;
  isShowFileBaseModal.value = false;
};
const showFileModal = (): void => {
  isShowFileModal.value = true;
};

const showFileBaseModal = (): void => {
  isShowFileBaseModal.value = true;
};

const handleEditAvatar = (): void => {
  console.log('edit avata by user ');
};

const handleChooseFile = (files: FileList | null): void => {
  if (files) {
    const itemFiles: File[] = [];

    for (const file of files) {
      itemFiles.push(file);
    }
    loadedFiles.value = itemFiles;

    showFileModal();
  }
};

const handleAddedFile = async (value: FormData): Promise<void> => {
  unstageFiles.value.formData = value;
  value.forEach(data => {
    if (data instanceof File) {
      unstageFiles.value.default.push(data);
    }
  });
};

const handleChangeChooseFiles = (ids: number[]): void => {
  choosenFiles.value = files.value
    .map(file => ({ id: file.id, name: file.name }))
    .filter(file => ids.includes(file.id))
    .concat(
      ...unstageFiles.value.existing.filter(file => ids.includes(file.id))
    )
    .concat(
      ...unstageFiles.value.default.map(file => {
        const obj = structuredClone(file);
        return {
          id: obj.lastModified,
          name: obj.name
        };
      })
    );
};

const handleChangeBaseFile = (value: IFile[]): void => {
  unstageFiles.value.existing.push(...value);
};

const saveFiles = async (): Promise<void> => {
  if (unstageFiles.value.formData) {
    const res = await filesStore.pushDocuments(unstageFiles.value.formData);

    res.forEach(file => {
      unstageFiles.value.existing.push(file);
    });
    addFiles(res);
  }
};

const addFiles = (value: IFile[]): void => {
  if (files.value) {
    if (isArray(value)) {
      files.value.push(...value);
    } else {
      files.value.push(value);
    }
  } else {
    if (isArray(value)) {
      files.value = value;
    } else {
      files.value = [value];
    }
  }
};

const deleteFiles = async (): Promise<void> => {
  const choosenIds = choosenFiles.value.map(file => file.id);
  const choosenDeleteFiles = files.value.filter(file =>
    choosenIds.includes(file.id)
  );
  const requests = [];
  choosenDeleteFiles.forEach(file => {
    requests.push(usersStore.removeFileToUser(props.user.id, file.id));
  });
  await Promise.all(requests);
  unstageFiles.value.default = [];
};

const handleDeleteFiles = async (): Promise<void> => {
  if (choosenFiles.value) {
    const choosenIds = choosenFiles.value.map(file => file.id);
    unstageFiles.value.delete.push(
      ...files.value.filter(file => choosenIds.includes(file.id))
    );

    unstageFiles.value.default = unstageFiles.value.default.filter(
      file => !choosenIds.includes(file.lastModified)
    );

    unstageFiles.value.existing = unstageFiles.value.existing.filter(
      file => !choosenIds.includes(file.id)
    );
  }
};

const printFiles = async (): Promise<void> => {
  const choosenIds = choosenFiles.value.map(file => file.id);
  const printendFiles = files.value.filter(file =>
    choosenIds.includes(file.id)
  );

  if (!printendFiles.length) {
    showMessage('', 'Нет объектов для печати', 'w');
    return;
  }

  const imagesArray: string[] = [];
  const docsArray: string[] = [];

  const checkFileExists = async (url: string): Promise<boolean> => {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      return response.ok; // Если 200 OK, значит файл доступен
    } catch {
      return false;
    }
  };

  const preloadPromises = printendFiles.map(async file => {
    return new Promise<void>(resolve => {
      photoPreloadUrl(
        { name: file.path },
        async res => {
          if (!res) return resolve();

          const fullPath = file.path.includes(PATH_TO_FILE_CDN)
            ? file.path
            : `${PATH_TO_FILE_CDN}${file.path}`;

          // Проверяем доступность файла перед добавлением
          if (!(await checkFileExists(fullPath))) {
            console.warn(`Файл недоступен: ${fullPath}`);
            return resolve();
          }

          if (res.type === 'img') {
            imagesArray.push(fullPath);
          } else if (res.typename === 'pdf') {
            docsArray.push(fullPath);
          }

          resolve();
        },
        true
      );
    });
  });

  await Promise.all(preloadPromises.filter(Boolean)); // Дожидаемся завершения всех проверок

  if (imagesArray.length) {
    await new Promise<void>(resolve => {
      printJS({
        printable: imagesArray,
        type: 'image',
        imageStyle: 'max-height: 95vh; margin-bottom: 10px;',
        onLoadingEnd: () => {
          resolve();
        }
      });
    });
  }

  if (docsArray.length) {
    printJS({
      printable: docsArray,
      type: 'pdf',
      imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
    });
  }
};

const saveData = async () => {
  loader.value = true;

  await deleteFiles();

  await saveFiles();

  const filebaseIds = unstageFiles.value.existing.map(file => file.id);
  emit('unmount-save', user.value, filebaseIds);

  unstageFiles.value = {
    default: [],
    delete: [],
    existing: [],
    formData: undefined
  };
  loader.value = false;
};

const rejectSave = () => {
  unstageFiles.value = {
    default: [],
    delete: [],
    existing: [],
    formData: undefined
  };

  if (props.user && props.type !== 'create') {
    setStageData();
  } else {
    setResetData();
  }

  emit('unmount-cancel');
};
</script>

<style scoped>
.users-block,
.users-block__info,
.users-block__header,
.users-block__head,
.users-block__column {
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

.users-block__flex {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.users-block__flex > * {
  max-width: 50%;
  flex: 1 1 45%;
}

@media (max-width: 1700px) {
  .users-block__flex {
    flex-direction: column;
  }

  .users-block__flex > * {
    max-width: none;
    flex: auto;
  }
}

.users-block__file-table {
  max-height: 260px;
}
.users-block__column {
  gap: 10px;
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

.users-block__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.users-block__button {
  padding: 10.5px 13px;
}

.users-block__button_end {
  align-self: flex-end;
}

.users-block__icon {
  display: flex;
}
</style>
