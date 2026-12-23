<template>
  <ModalRight
    class="file-modal"
    data-tour-id="ModalOpenFile-Main"
    width="758px"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    :open="props.open"
    @unmount-close="closeModal"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-refresh="setState"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <section
      class="file-modal__content"
      :data-testid="`${props.dataTestid}-Content`"
    >
      <BaseTitle
        class="file-modal__content__title"
        data-tour-id="ModalOpenFile-Title"
        :data-testid="`${props.dataTestid}-Content-Title`"
        @unmount-support="startThisTour"
      >
        Карточка файла
      </BaseTitle>

      <div
        class="file-modal__content__btns"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <YButton
          data-tour-id="ModalOpenFile-Button-Otkryt-1"
          size="small"
          :data-testid="`${props.dataTestid}-Buttons-OpenButton`"
          :disabled="!canOpen"
          @click="handleOpen(state.urlImg)"
        >
          Открыть
        </YButton>

        <YButton
          data-tour-id="ModalOpenFile-Button-Skachat-2"
          size="small"
          :data-testid="`${props.dataTestid}-Buttons-DownloadButton`"
          :disabled="!isFileReady"
          @click="handleDownload(state.fileName)"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="download" width="16" />
          </template>
          Скачать
        </YButton>

        <YButton
          data-tour-id="ModalOpenFile-Button-Pechat-3"
          size="small"
          :data-testid="`${props.dataTestid}-Buttons-PrintButton`"
          :disabled="!canPrint"
          @click="printDocument(state.urlImg)"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать
        </YButton>
      </div>

      <YPicture
        v-if="!state.isFetchError"
        class="file-modal__content__picture"
        data-tour-id="ModalOpenFile-Preview"
        :alt="state.name"
        :caption="
          state.typeFile && state.typeFile.get !== 'img'
            ? `.${state.typeFile.name}`
            : null
        "
        :data-testid="`${props.dataTestid}-Buttons-Pictire`"
        :type="state.typeFile?.get"
        :url="state.urlImg"
        @click="handleClickOnItem"
      />
      <div
        v-else
        class="file-modal__content__picture file-modal__content__picture_error"
        :data-testid="`${props.dataTestid}-PreviewError`"
      >
        <span>{{ FILE_LOAD_ERROR_MESSAGE }}</span>
        <YButton
          size="small"
          :data-testid="`${props.dataTestid}-RetryLoadButton`"
          @click="setState"
        >
          Повторить загрузку
        </YButton>
      </div>

      <div
        class="file-modal__content__file-name"
        :data-testid="`${props.dataTestid}-FileContent-FileName`"
      >
        <span
          class="file-modal__content__file-name__title"
          :data-testid="`${props.dataTestid}-FileContent-Title`"
          >Файл:
        </span>
        <span
          class="file-modal__content__file-name__content"
          data-tour-id="ModalOpenFile-FileName"
          :data-testid="`${props.dataTestid}-FileContent-Content`"
        >
          {{ fullName || '—' }}
        </span>
      </div>

      <div
        class="file-modal__content__btns mini-gap"
        :data-testid="`${props.dataTestid}-ContentBtns-MiniGap`"
      >
        <YButton
          data-tour-id="ModalOpenFile-Button-IstoriyaIzmenenii-4"
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-ContentBtns-HistoryAction`"
          @click="state.historyModal = true"
          >История изменений</YButton
        >
        <YButton
          data-tour-id="ModalOpenFile-Button-Prinadlezhnost-5"
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-ContentBtns-Accessory`"
          @click="state.accessoryModal = true"
          >Принадлежность</YButton
        >
        <YButton
          size="small"
          type="outline"
          disabled
          :data-testid="`${props.dataTestid}-ContentBtns-SeeVersion`"
          >Просмотреть другие версии документа
        </YButton>
      </div>

      <div
        class="file-modal__info"
        :data-testid="`${props.dataTestid}-ContentBtns-FileInfo`"
      >
        <h4
          class="file-modal__info__title"
          data-tour-id="ModalOpenFile-Details"
          :data-testid="`${props.dataTestid}-FileInfo-Title`"
        >
          Детальная информация
        </h4>
        <div
          class="file-modal__info__block"
          :data-testid="`${props.dataTestid}-FileModalInfo-Block`"
        >
          <YButton
            v-if="!state.isEdit && props.editable"
            v-permission-disabled="FILE_LIBRARY_UPDATE_PERMISSION"
            class="file-modal__info__editing"
            data-tour-id="ModalOpenFile-Button-Redaktirovat-7"
            size="small"
            type="secondary"
            :data-testid="`${props.dataTestid}-FileModalInfo-Editor`"
            @click="state.isEdit = true"
          >
            Редактировать
            <template v-slot:right-icon>
              <YIcon height="16" name="editing" width="16" />
            </template>
          </YButton>
          <div
            v-else
            :data-testid="`${props.dataTestid}-FileModalInfo-Empty`"
          ></div>

          <div
            class="file-modal__info__block__parameters"
            :data-testid="`${props.dataTestid}-Parameters-Block`"
          >
            <label
              class="file-modal__info__block__parameters__label"
              :data-testid="`${props.dataTestid}-Parameters-File`"
            >
              Файл:
            </label>

            <span
              v-if="!state.isEdit"
              :data-testid="`${props.dataTestid}-ParametersFile-Name`"
            >
              {{ fullName || '—' }}
            </span>
            <YInput
              v-else
              id="file"
              v-model="state.name"
              class="minor"
              data-tour-id="ModalOpenFile-Field-VvediteNaimenovanie-2"
              placeholder="Введите наименование"
              type="text"
              required
              :class="state.noUnique ? 'warning pressed' : 'initial'"
              :data-testid="`${props.dataTestid}-ParametersFile-Input`"
              :input-message="
                state.noUnique
                  ? 'Такое наименование уже существует '
                  : 'Введите наименование'
              "
              @update:model-value="checkUniqueName"
            />
          </div>

          <div
            class="file-modal__info__block__parameters"
            :data-testid="`${props.dataTestid}-Parameters-Block`"
          >
            <label
              class="file-modal__info__block__parameters__label"
              :data-testid="`${props.dataTestid}-ParametersBlock-Type`"
              >Тип:
            </label>
            <span
              v-if="!state.isEdit"
              class="file-modal__parameter-value"
              data-tour-id="ModalOpenFile-Type"
              :data-testid="`${props.dataTestid}-ParametersBlock-TypeDocument`"
              >{{ state.typeDocument || '-' }}</span
            >
            <YDropdown
              v-else
              id="type"
              class="file-modal__info__block__select-type"
              data-tour-id="ModalOpenFile-Type"
              :data-testid="`${props.dataTestid}-ParametersBlock-Dropdown`"
              :default-option="state.typeDocument"
              :options="Object.values(state.fileTypeMap)"
              @change="item => (state.typeDocument = item)"
            />
          </div>

          <div
            class="file-modal__info__block__parameters"
            :data-testid="`${props.dataTestid}-Parameters-Block`"
          >
            <label
              class="file-modal__info__block__parameters__label"
              :data-testid="`${props.dataTestid}-Parameters-Version`"
              >Версия:
            </label>
            <span
              v-if="!state.isEdit"
              class="file-modal__parameter-value"
              data-tour-id="ModalOpenFile-Version"
              :data-testid="`${props.dataTestid}-Edit-Version`"
              >{{ state.version || '-' }}</span
            >
            <YInputNumber
              v-else
              id="version"
              v-model="state.version"
              class="minor basefile__modal-inputs__number"
              data-tour-id="ModalOpenFile-Version"
              :data-testid="`${props.dataTestid}-InputNumber`"
              :min="props.parametrs.version"
            />
          </div>

          <div
            class="file-modal__info__block__parameters"
            :data-testid="`${props.dataTestid}-Parameters`"
          >
            <label
              class="file-modal__info__block__parameters__label"
              for="ava"
              :data-testid="`${props.dataTestid}-Parameters-Main`"
              >Главный:
            </label>
            <span
              v-if="!state.isEdit"
              class="file-modal__info__block__parameters__span file-modal__parameter-value"
              data-tour-id="ModalOpenFile-Primary"
              :data-testid="`${props.dataTestid}-Parameters-Ava`"
              >{{ state.ava ? 'Да' : 'Нет' }}
            </span>
            <YCheckbox
              v-else
              id="ava"
              v-model="state.ava"
              data-tour-id="ModalOpenFile-Primary"
              size="big"
              :data-testid="`${props.dataTestid}-Parameters-CheckboxAva`"
            />
          </div>

          <div
            class="file-modal__info__block__parameters"
            :data-testid="`${props.dataTestid}-Parameters-Responsible`"
          >
            <label
              class="file-modal__info__block__parameters__label"
              :data-testid="`${props.dataTestid}-ParametersResponsible-Label`"
              >Ответственный:
            </label>
            <span
              v-if="!state.isEdit"
              class="file-modal__info__block__parameters__span file-modal__parameter-value"
              data-tour-id="ModalOpenFile-Responsible"
              :data-testid="`${props.dataTestid}-ParametersResponsible-Name`"
              >{{ state.responsibleName || '-' }}</span
            >
            <YBaseFilter
              v-else
              v-model="defaultOptionResponsible"
              class="file-modal__info__block__parameters__responsible"
              data-tour-id="ModalOpenFile-Responsible"
              default-option="Не выбран"
              title="Ответственный:"
              is-search
              :data-testid="`${props.dataTestid}-SelectFilter`"
              :options="unwrapTitle(state.getUsers)"
              @change="selectUser"
            />
          </div>

          <div
            class="file-modal__info__block__parameters first"
            :data-testid="`${props.dataTestid}-FileModalInfo-Note`"
          >
            <label
              class="file-modal__info__block__parameters__label file-modal__info__block__parameters__label_black"
              for="description"
              :data-testid="`${props.dataTestid}-Note-Label`"
              >Примечание:
            </label>
            <YTextarea
              id="description"
              v-model="state.description"
              class="minor file-modal__textarea"
              cols="30"
              data-tour-id="ModalOpenFile-Note"
              maxlength="250"
              rows="10"
              :data-testid="`${props.dataTestid}-Note-Textarea`"
              :disabled="!state.isEdit"
              :placeholder="state.isEdit ? 'Введите примечание' : 'Отсутствует'"
              :readonly="!state.isEdit"
            />
          </div>

          <div
            v-if="state.isEdit"
            class="file-modal__info__block__buttons"
            :data-testid="`${props.dataTestid}-FileModalInfoBlock-Buttons`"
          >
            <YButton
              data-tour-id="ModalOpenFile-Button-Otmena-8"
              size="little"
              type="secondary"
              :data-testid="`${props.dataTestid}-FileModalInfoBlock-Cancel`"
              @click="handleCancelEdit"
              >Отмена
            </YButton>
            <YButton
              data-tour-id="ModalOpenFile-Button-Sohranit-9"
              size="little"
              :data-testid="`${props.dataTestid}-FileModalInfoBlock-Save`"
              @click="update"
              >Сохранить</YButton
            >
          </div>
        </div>
      </div>
    </section>
    <BaseModal
      class="editor__information-accessory"
      width="655px"
      :data-testid="`${props.dataTestid}-Accessory`"
      :open="state.accessoryModal"
      @close="state.accessoryModal = false"
    >
      <NodeTable
        class="modal-open-file__node-table"
        :data-testid="`${props.dataTestid}-Accessory-NodeTable`"
        :file="state.accessory"
      />
    </BaseModal>
    <ModalHistoryAction
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="state.id"
      :name="state.historyActionName"
      :open="state.historyModal"
      :type="ActionEntityTypes.document"
      @unmount-close="state.historyModal = false"
    />
    <ModalLoader v-if="state.loader" />

    <YSliderModal
      :items="[{ path: state.urlImg, name: state.name }]"
      :open="state.isShowSliderModal"
      @close="unmountCloseModal"
      @file-copied="showMessage('', 'Файл успешно скопирован', 's')"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalOpenFileTour } from './modal-open-file.tour';
/**
 * [TemplateDiscovery]:
 * /basebuyer База покупателей
 * [DiscoveryConditions]:
 * Кликнул на "покупателя в таблице" - на файл в документах
 */

import print from 'print-js';
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { ActionEntityTypes, FileType, ModelUser } from '@pksep/zod-shared';
import type { ModelDocuments } from '@pksep/zod-shared';
import {
  IModalOpenFileEmit,
  IModalOpenFileProps
} from '@/components/FileBase/interfaces/interfaces';
import { photoPreloadUrl } from '@pksep/zod-shared';
import { OptionsObject } from '@/utils/types/types';
import { debounce } from 'lodash';
import { showMessage } from '@/utils';
import NodeTable from '@/components/FileBase/NodeTable.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import ModalLoader from '@/UI/ModalLoader.vue';
import useFile from '@/extensions/file/use-file';
import ModalRight from '@/UI/ModalRight.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import useDocuments from '@/api/documents';
import { FILE_LIBRARY_UPDATE_PERMISSION } from '@/utils/permissions/permission-policies';
import { isClientError } from '@pksep/reqi';

const usersStore = useUsersStore();
const { downloadFile, getLoadFile } = useFile();
const { checkNameUniq, fetchFileById, updateDataFile } = useDocuments();

const props = withDefaults(defineProps<IModalOpenFileProps>(), {
  editable: false,
  open: true,
  dataTestid: 'ModalOpenFile'
});

const printableFormats = ['jpg', 'png', 'jpeg', 'webp', 'svg', 'pdf'];
const FILE_LOAD_ERROR_MESSAGE = 'Не удалось загрузить файл.';
const emit = defineEmits<IModalOpenFileEmit>();

const defaultOptionResponsible = ref(null);
let fileLoadRequest = 0;

const state = reactive({
  loader: false,
  isFetchError: false,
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
  getUsers: computed(() => usersStore.getUsers),
  type: '',
  ava: false,
  noUnique: false,
  accessoryModal: false,
  accessory: {},
  historyModal: false,
  isShowSliderModal: false,
  historyActionName: computed(() => [
    {
      key: 'Название файла:',
      value: state.name
    }
  ]),
  fileName: ''
});

const isFileReady = computed(() => Boolean(props.open && state.urlImg));

const canPrint = computed(
  () =>
    isFileReady.value && printableFormats.includes(state.typeFile?.name ?? '')
);

const fullName = computed(() =>
  state.typeFile?.name ? `${state.name}.${state.typeFile.name}` : state.name
);

const checkUniqueName = debounce(async (): Promise<void> => {
  const id = Number(await checkNameUniq(fullName.value));

  state.noUnique = id !== 0 && id !== state.id;
}, 300);

const unmountCloseModal = (): void => {
  state.isShowSliderModal = false;
};

const handleClickOnItem = (): void => {
  if (isFileReady.value) state.isShowSliderModal = true;
};

const unwrapTitle = (objectItems: ModelUser[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.login, value: item.initial }));

const selectUser = (val: string): void => {
  state.responsibleUserId =
    state.getUsers.find(item => item.initial === val)?.id || 0;
};

/** Подготавливает тип файла для предпросмотра и скачивания. */
const showDocs = (file: Pick<ModelDocuments, 'name' | 'path'>): void => {
  photoPreloadUrl(
    file,
    res => {
      state.typeFile = { get: res.type, name: res.typename };
    },
    true
  );

  state.fileName = file.path;
};

const handleOpen = (url: string): void => {
  if (!canOpen.value) return;

  if (state.typeFile?.get !== 'img') {
    window.open(url, '_blank');
    return;
  }

  const newWin = window.open('', '_blank');
  const style = newWin.document.createElement('style');
  style.textContent = `
      *{ margin: 0; padding: 0; box-sizing: border-box; }
      img {
        width: 100vw;
        height: 100vh;
        object-fit: contain;
      }
    `;
  newWin.document.head.appendChild(style);

  const img = newWin.document.createElement('img');
  img.src = url;
  img.alt = state.name;
  newWin.document.body.appendChild(img);
};

const handleDownload = async (fileName: string): Promise<void> => {
  if (!isFileReady.value) return;

  try {
    await downloadFile(fileName, fullName.value);
  } catch (error) {
    console.error('Error downloading file:', error);
    showMessage('', 'Не удалось скачать файл.', 'e');
  }
};

const handleCancelEdit = () => {
  setState();
  state.isEdit = false;
};

const closeModal = (): void => {
  fileLoadRequest++;
  state.isShowSliderModal = false;

  nextTick(() => {
    emit('unmount-close');
  });
};

const update = async (): Promise<void> => {
  if (state.noUnique) {
    showMessage('', 'Файл с таким именем уже существует', 'w');
    return;
  }

  if (state.name.length < 3) {
    showMessage('', 'Имя файла должно быть длинее 3-символов', 'w');
    return;
  }

  const data = {
    name: fullName.value,
    version: state.version,
    responsibleUserId: state.responsibleUserId,
    id: state.id,
    description: state.description,
    ava: state.ava,
    type: Object.keys(state.fileTypeMap).find(
      key => state.fileTypeMap[key] === state.typeDocument
    )
  };

  try {
    const res = await updateDataFile(data);

    emit('unmount-change', res);
    emit('unmount-status', {
      status: 'OK',
      message: 'Документ успешно обновлен',
      type: 's'
    });

    emit('unmount-close');
  } catch (error) {
    if (isClientError(error)) {
      emit('unmount-status', {
        message: 'Произошла ошибка при обновлении документа',
        type: 'e'
      });
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const printDocument = (image: string) => {
  try {
    state.loader = true;
    print({
      printable: image,
      type: state.typeFile.get !== 'img' ? 'pdf' : 'image',
      imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
    });
    state.loader = false;
  } catch (error) {
    showMessage('', 'Не удалось распечатать файл.', 'e');
  }
};

/**
 * Возвращает ожидаемый тип файла для безопасной загрузки превью.
 */
const getExpectedFileType = (): 'img' | 'pdf' | undefined => {
  // Для модального просмотра важны только изображения и pdf.
  if (state.typeFile?.name === 'pdf') {
    return 'pdf';
  }

  if (state.typeFile?.get === 'img') {
    return 'img';
  }

  return undefined;
};

const canOpen = computed(
  () => isFileReady.value && getExpectedFileType() !== undefined
);

/**
 * Возвращает id документа из пропса `parametrs`.
 */
const getDocumentId = (): number | null => {
  // Уведомления передают в модалку только числовой id документа.
  if (typeof props.parametrs === 'number') {
    return props.parametrs;
  }

  // Остальные сценарии проекта передают полноценную модель файла.
  if (props.parametrs?.id) {
    return Number(props.parametrs.id);
  }

  return null;
};

/**
 * Заполняет карточку и открывает действия после проверки доступности файла.
 */
const setState = async (): Promise<void> => {
  reset();
  const request = fileLoadRequest;
  const id = getDocumentId();

  if (!id) {
    closeModal();
    return;
  }

  try {
    // В режиме редактирования используем уже загруженную модель без повторного запроса.
    const file =
      props.parametrs?.type_open_modal === 'edit'
        ? props.parametrs
        : await fetchFileById(id);

    if (request !== fileLoadRequest) return;
    if (!file?.name || !file.path) throw new Error(FILE_LOAD_ERROR_MESSAGE);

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

    state.responsibleName =
      file.responible_user?.login ||
      file.responsible_user?.login ||
      props.parametrs?.responible_user?.login ||
      '';

    state.accessory = file;
    await usersStore.getAllUsers({ light: true, checkedCache: false });
    if (request !== fileLoadRequest) return;

    defaultOptionResponsible.value = state.getUsers.find(
      val => val.id === state.responsibleUserId
    )?.login;

    showDocs(file);
    const url = await getLoadFile(file.path, getExpectedFileType());
    if (request !== fileLoadRequest) return;
    if (!url) throw new Error(FILE_LOAD_ERROR_MESSAGE);

    state.urlImg = url;
  } catch (error) {
    // Поздний результат предыдущего открытия не влияет на текущую карточку.
    if (request !== fileLoadRequest) return;

    state.isFetchError = true;
    const message = isClientError(error) ? error.message : '';
    showMessage('', message || FILE_LOAD_ERROR_MESSAGE, 'e');
  }
};

/** Сбрасывает готовность и отменяет применение ответов предыдущей загрузки. */
const reset = (): void => {
  fileLoadRequest++;
  state.isFetchError = false;
  state.urlImg = '';
  state.name = '';
  state.typeFile = null;
  state.fileName = '';
  state.id = null;
};

onBeforeUnmount((): void => {
  fileLoadRequest++;
});

watch(
  () => props.open,
  () => {
    if (props.open) {
      setState();
    } else {
      reset();
    }
  },
  {
    immediate: true
  }
);

const { startThisTour } = useTour('modal-open-file-tour', modalOpenFileTour);
</script>
<style scoped>
section.file-modal__content {
  display: grid;
  gap: 15px;
}

.file-modal__content__title {
  --base-title-font-size: 20px;
  width: fit-content;

  :deep(.base-title__title) {
    font-weight: bold;
    line-height: normal;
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
  justify-content: start;

  & .file-modal__content__file-name__title {
    color: var(--text-secondary);
    font-size: 18px;
  }

  & .file-modal__content__file-name__content {
    color: var(--text-primary);
    min-width: 0;
    max-width: 630px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}

.file-modal__info {
  & .file-modal__info__title {
    width: fit-content;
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
    background-color: var(--surface-overlay);
  }
}

:deep(.file-modal__info .button-yui-kit) {
  min-height: 30px;
  padding: 6.5px 12.5px;
}

.file-modal__info__block {
  width: 698px;
  display: grid;
  gap: 10px;
  padding: 10px 25px 25px 25px;
  border-radius: 15px;
  background-color: var(--surface-input-secondary);

  & .file-modal__info__editing {
    justify-self: end;
  }
}

.file-modal__parameter-value {
  justify-self: start;
}

.file-modal__info__block__parameters__responsible {
  --width: fit-content;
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
      color: var(--text-secondary);
    }

    &.file-modal__info__block__parameters__label_black {
      color: var(--text-primary);
      align-self: start;
    }

    font-size: 16px;
    font-weight: normal;
  }

  & .file-modal__info__block__parameters__span {
    color: var(--text-primary);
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
  display: flex;
  justify-content: center;
  margin: 0;
}

.file-modal__content__picture_error {
  align-items: center;
  flex-direction: column;
  gap: 15px;
  background-color: var(--surface-overlay);
  border-radius: 15px;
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

:deep(.file-modal__info__block__parameters__responsible .filter__options) {
  max-height: 176px;
}

.editor__information-accessory {
  --background: var(--surface-overlay);

  &:deep(.dialog-yui-kit__dialog-content) {
    display: block !important;
    padding: 0 !important;
  }
}

.modal-open-file__node-table {
  height: Max(160px, 60dvh);
}
</style>
