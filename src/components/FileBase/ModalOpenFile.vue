<template>
  <YModal :open="state.openModal" @close="closeModal" class="file-modal">
    <section class="file-modal__content">
      <h3 class="file-modal__content__title">Карточка файла</h3>
      <div class="file-modal__content__btns">
        <YButton size="small" @click="handleOpen(state.urlImg)">
          Открыть
        </YButton>
        <YButton size="small" @click="handleDownload(state.urlImg)">
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="upload-cloud" />
          </template>
          Скачать
        </YButton>
        <YButton
          size="small"
          @click="printDocument(state.urlImg, state.typeDocument)"
          :disabled="!printableFormats.includes(state.typeFile.name)"
        >
          <template v-slot:left-icon>
            <YIcon width="16" height="16" name="printer" />
          </template>
          Печать
        </YButton>
      </div>

      <YPicture
        class="file-modal__content__picture"
        :type="state.typeFile?.get"
        :url="state.urlImg"
        :alt="state.name"
        :caption="
          state.typeFile?.get != 'img' ? `.${state.typeFile?.name}` : null
        "
      />

      <div class="file-modal__content__file-name">
        <span class="file-modal__content__file-name__title">Файл: </span>
        <span class="file-modal__content__file-name__content">
          {{ state.name + '.' + state.typeFile.name }}
        </span>
      </div>

      <div class="file-modal__content__btns mini-gap">
        <YButton type="outline" size="small" @click="state.historyModal = true"
          >История изменений</YButton
        >
        <YButton
          type="outline"
          size="small"
          @click="state.accessoryModal = true"
          >Принадлежность</YButton
        >
        <YButton disabled type="outline" size="small"
          >Просмотреть другие версии документа
        </YButton>
      </div>

      <div class="file-modal__info">
        <h4 class="file-modal__info__title">Детальная информация</h4>
        <div class="file-modal__info__block">
          <YButton
            type="secondary"
            size="small"
            class="file-modal__info__editing"
            @click="state.isEdit = true"
            v-if="!state.isEdit && props.editable && state.hasAccess"
          >
            Редактировать
            <template v-slot:right-icon>
              <YIcon width="16" height="16" name="editing" />
            </template>
          </YButton>
          <div v-else></div>
          <div class="file-modal__info__block__parameters first">
            <label
              class="file-modal__info__block__parameters__label file-modal__info__block__parameters__label_black"
              for="description"
              >Примечание:
            </label>
            <YTextarea
              id="description"
              class="initial"
              :readonly="!state.isEdit"
              :disabled="!state.isEdit"
              maxlength="250"
              cols="30"
              rows="10"
              v-model="state.description"
              :placeholder="state.isEdit ? 'Введите примечание' : 'Отсутствует'"
            />
          </div>

          <div class="file-modal__info__block__parameters">
            <label class="file-modal__info__block__parameters__label" for="ava"
              >Главный:
            </label>
            <span
              v-if="!state.isEdit"
              class="file-modal__info__block__parameters__span"
              >{{ state.ava ? 'Да' : 'Нет' }}
            </span>
            <YCheckbox v-else size="big" id="ava" v-model="state.ava" />
          </div>
          <div class="file-modal__info__block__parameters">
            <label class="file-modal__info__block__parameters__label"
              >Версия:
            </label>
            <span v-if="!state.isEdit">{{ state.version || '-' }}</span>
            <YInputNumber
              v-else
              id="version"
              class="initial basefile__modal-inputs__number"
              v-model="state.version"
              :min="props.parametrs.version"
            />
          </div>
          <div class="file-modal__info__block__parameters">
            <label class="file-modal__info__block__parameters__label"
              >Ответственный:
            </label>
            <span
              class="file-modal__info__block__parameters__span"
              v-if="!state.isEdit"
              >{{ state.responsibleName || '-' }}</span
            >
            <YSelectFilter
              v-else
              :options="unwrapTitle(state.getUsers)"
              :default-option="defaultOptionResponsible"
              title="Ответственный:"
              @change="selectUser"
              class="file-modal__info__block__parameters__responsible"
            />
          </div>
          <div class="file-modal__info__block__parameters">
            <label class="file-modal__info__block__parameters__label">
              Файл:
            </label>

            <span v-if="!state.isEdit">
              {{ state.name + '.' + state.typeFile.name }}
            </span>
            <YInput
              v-else
              id="file"
              type="text"
              placeholder="Введите наименование"
              class="initial"
              v-model="state.name"
              :class="state.noUnique ? 'warning pressed' : 'initial'"
              :input-message="
                state.noUnique
                  ? 'Такое наименование уже существует'
                  : 'Введите наименование'
              "
              @update:modelValue="checkUniqueName"
              required
            />
          </div>
          <div class="file-modal__info__block__parameters">
            <label class="file-modal__info__block__parameters__label"
              >Тип:
            </label>
            <span v-if="!state.isEdit">{{ state.typeDocument || '-' }}</span>
            <YDropdown
              class="file-modal__info__block__select-type"
              v-else
              id="type"
              :options="Object.values(state.fileTypeMap)"
              @change="item => (state.typeDocument = item)"
              :default-option="state.typeDocument"
            />
          </div>

          <div v-if="state.isEdit" class="file-modal__info__block__buttons">
            <YButton type="secondary" size="little" @click="handleCancelEdit"
              >Отмена
            </YButton>
            <YButton size="little" @click="update">Сохранить</YButton>
          </div>
        </div>
      </div>
    </section>
    <YDialog
      width="655px"
      height="649px"
      class="editor__information-accessory"
      :open="state.accessoryModal"
      @close="state.accessoryModal = false"
    >
      <NodeTable :file="state.accessory" />
    </YDialog>
    <ModalHistoryAction
      v-if="state.historyModal"
      @close="state.historyModal = false"
      :type="ActionEntityTypes.document"
      :object-id="state.id"
      :name="state.historyActionName"
    />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /basebuyer База покупателей
 * [DiscoveryConditions]:
 * Кликнул на "покупателя в таблице" - на файл в документах
 */

import print from 'print-js';
import { computed, onMounted, reactive, ref } from 'vue';
import { useFilesStore } from '@/stores/files';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { ActionEntityTypes, FileType } from '@sep-erp-server/zod-shared';
import { IModalOpenFileProps } from '@/components/FileBase/interfaces/interfaces';
import { ModelUser } from '@sep-erp-server/zod-shared/dist/user/schemas/user.schema';
import { photoPreloadUrl } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { OptionsObject } from '@/utils/types/types';
import { debounce } from 'lodash';
import { showMessage } from '@/utils';
import NodeTable from '@/components/FileBase/NodeTable.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const filesStore = useFilesStore();
const props = withDefaults(defineProps<IModalOpenFileProps>(), {
  editable: false
});

const printableFormats = [
  'jpg',
  'png',
  'jpeg',
  'webp',
  'svg',
  'doc',
  'docx',
  'pdf'
];
const emit = defineEmits(['unmount', 'unmount_ava']);

const defaultOptionResponsible = ref(null);

const state = reactive({
  fileTypeMap: {
    ['']: 'Без типа',
    [FileType.MD]: 'Медиа (тип МД)',
    [FileType.KD]: 'Конструкторская документация (тип КД)',
    [FileType.CHZ]: 'Чертежи (тип ЧЖ)',
    [FileType.DXF]: 'DXF',
    [FileType.SD]: 'Сопутствующие документы (тип СД)'
  },
  urlImg: '',
  typeFile: null,
  fileIncrement: 0,
  isEdit: false,
  responsibleName: '',
  description: '',
  version: '',
  typeDocument: '',
  responsibleUserId: 0,
  name: '',
  id: null,
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  ),
  getUsers: computed(() => usersStore.getUsers),
  openModal: false,
  type: '',
  ava: false,
  noUnique: false,
  accessoryModal: false,
  accessory: {},
  historyModal: false,
  historyActionName: computed(() => [
    {
      key: 'Название файла:',
      value: state.name
    }
  ])
});

const checkUniqueName = debounce(async (): Promise<void> => {
  const id = await filesStore.checkNameUniq(
    state.name + '.' + state.typeFile.name
  );
  state.noUnique = id !== 0 && id !== state.id;
}, 300);

const unwrapTitle = (objectItems: ModelUser[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.login, value: item.initial }));

const selectUser = (val: string): void => {
  state.responsibleUserId =
    state.getUsers.find(item => item.initial === val)?.id || 0;
};

const showDocs = file => {
  if (!file) return 0;
  photoPreloadUrl(
    file,
    res => {
      state.typeFile = { get: res.type, name: res.typename };
    },
    true
  );
  state.urlImg = PATH_TO_FILE_CDN + file.path;
};

/*
const changeAvaFile = async file => {
file.ava = !file.ava;
emit('unmount_ava', { id: file.id, ava: file.ava });
if (!file || !file.id)
return showMessage('', 'Файл не передан для отправки на сервер', 'e');
const result = await filesStore.fetchAvaChange(file.id);
if (result) return showMessage('', 'Файл Изменен на основной', 's');
return showMessage('', 'Произошла ошибка при изменении Файла', 'e');
};
*/

const handleOpen = (url: string): void => {
  window.open(url, '_blank');
};

const handleDownload = async (url: string): Promise<void> => {
  if (!url) {
    console.error('Invalid URL provided');
    return;
  }

  try {
    const response = await fetch(url);
    if (!response.ok)
      throw new Error(`Failed to fetch file: ${response.statusText}`);

    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = url.split('/').pop() || 'downloaded-file';
    document.body.appendChild(anchor);
    anchor.click();

    document.body.removeChild(anchor);
    URL.revokeObjectURL(blobUrl); // Освобождаем память
  } catch (error) {
    console.error('Error downloading file:', error);
  }
};

const handleCancelEdit = () => {
  setState();
  state.isEdit = false;
};

const closeModal = (): void => {
  state.openModal = false;
  emit('unmount');
};

const update = async (): Promise<void> => {
  if (state.noUnique) {
    showMessage('', 'Файл с таким именем уже существует', 'w');
    return;
  }

  if (state.name.length < 3) {
    showMessage('', 'Наименование должно быть длинее 3-символов', 'w');
    return;
  }

  const data = {
    name: state.name + '.' + state.typeFile.name,
    version: state.version,
    responsible_user_id: state.responsibleUserId,
    id: state.id,
    description: state.description,
    ava: state.ava
  };

  data.type = Object.keys(state.fileTypeMap).find(
    key => state.fileTypeMap[key] === state.typeDocument
  );

  const res = await filesStore.updateDataFile(data);
  if (res) {
    setTimeout(() => {
      emit('unmount', {
        status: 'OK',
        message: 'Документ успешно обновлен',
        type: 's'
      });
    }, 1000);
  } else
    emit('unmount', {
      message: 'Произошла ошибка при обновлении документа',
      type: 'e'
    });

  state.openModal = false;
};

const printDocument = image => {
  console.log('PRINTING START...'); // no delete!
  print({
    printable: image,
    type: state.typeFile.get !== 'img' ? 'pdf' : 'image',
    imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
  });
};

const setState = async () => {
  if (!props.parametrs) {
    return;
  }
  let file;

  if (props.parametrs.type == 'create') return 0;

  if (props.parametrs.type_open_modal == 'edit') {
    file = props.parametrs;
  } else {
    file = await filesStore.fetchFileById(props.parametrs.id);
  }
  state.typeDocument = state.fileTypeMap[file.type];
  state.description = file.description;
  state.responsibleUserId = file.responsible_user_id;
  const nameParts = file.name.split('.');
  if (nameParts.length > 1) {
    nameParts.pop();
  }
  state.name = nameParts.join('.');
  state.version = file.version;
  state.id = file.id;
  state.ava = file.ava;
  if (props.parametrs && props.parametrs.responsible_user_id) {
    for (const user of state.getUsers) {
      if (user.id == props.parametrs.responsible_user_id) {
        state.responsibleName = user.login;
      }
    }
  }

  state.accessory = file;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  defaultOptionResponsible.value = state.getUsers.find(
    val => val.id === state.responsibleUserId
  )?.login;

  if (!Array.isArray(file)) {
    showDocs(file);
  } else {
    showDocs(file[0]);
  }

  state.openModal = true;
};

onMounted(() => {
  setState();
});
</script>
<style scoped>
.file-modal {
  min-height: 100vh;
}
section.file-modal__content {
  padding: 30px 30px 64px 30px;
  display: grid;
  gap: 15px;
  & h3.file-modal__content__title {
    margin: 0;
    font-size: 20px;
    font-weight: bold;
  }
}
.file-modal__content__btns {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 15px;

  &.mini-gap {
    gap: 10px;
  }
}
.file-modal__content__file-name {
  display: flex;
  column-gap: 10px;
  align-items: center;
  justify-content: start;
  & .file-modal__content__file-name__title {
    color: var(--grey6);
    font-size: 18px;
  }
  & .file-modal__content__file-name__content {
    color: var(--text-black);
  }
}
.file-modal__info {
  & .file-modal__info__title {
    font-size: 20px;
    margin: 5px 0 15px;
    font-weight: normal;
  }
  & .file-modal__info__block__buttons {
    display: flex;
    justify-content: center;
    gap: 7px;
    margin-top: 3px;
  }
  :deep(.secondary-yui-kit) {
    background-color: var(--white);
  }
}
:deep(.file-modal__info .button-yui-kit) {
  min-height: 30px;
  padding: 6.5px 12.5px;
}
.file-modal__info__block {
  display: grid;
  gap: 10px;
  padding: 10px 25px 25px 25px;
  border-radius: 15px;
  background-color: var(--blue9);
  & .file-modal__info__editing {
    justify-self: end;
  }
}
.file-modal__info__block__select-type {
  --width: 487px;
}

:deep(.file-modal__info__block__select-type) {
  font-size: 14px;
}

:deep(.file-modal__info__block__select-type .select-list-yui-kit__current) {
  height: 40px;
}

:deep(.select-list-yui-kit) {
  & :deep(.filter__options) {
    width: initial;
    max-height: 220px;
  }
}
.file-modal__info__block__parameters {
  display: grid;
  grid-template-columns: 0.1fr 0.9fr;
  align-items: center;

  &:not(:last-child) {
    margin-bottom: 5px;
  }

  &.first {
    margin-bottom: 10px;
  }
  & .file-modal__info__block__parameters__label {
    width: 161px;
    margin: 0;
    &:not(.file-modal__info__block__parameters__label_black) {
      color: var(--text-grey);
    }
    &.file-modal__info__block__parameters__label_black {
      color: var(--text-black);
      align-self: start;
    }
    font-size: 16px;
    font-weight: normal;
  }
  & .file-modal__info__block__parameters__span {
    color: var(--text-black);
  }
}
.file-modal__info__editing {
  padding-top: 6.5px;
  padding-bottom: 6.5px;
}
.file-modal__content__picture,
:deep(.picture-yui-kit__caption) {
  width: 698px;
  height: 496px;
}
.file-modal__content__picture {
  margin: 0;
}

:deep(fieldset.input-yui-kit) {
  width: 487px;
  margin: 0;
}

:deep(fieldset.basefile__modal-inputs__number) {
  width: 91px;
}

:deep(.checkbox-yui-kit) {
  margin: 0;
}

:deep(.picture-yui-kit__picture__image) {
  padding: 20px;
}

:deep(fieldset.input-yui-kit:disabled .input-yui-kit__input) {
  background-color: white !important;
}

:deep(.file-modal__info__block__parameters__responsible .filter__options) {
  max-height: 176px;
}

.editor__information-accessory {
  --background: var(--white);

  &:deep(.dialog-yui-kit__dialog-content) {
    display: block !important;
    padding: 0 !important;
  }
}
</style>
