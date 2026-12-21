<template>
  <YModal
    class="modal-files"
    data-tour-id="ModalBaseFiles-Main"
    :data-testid="props.dataTestid"
    :open="state.openModal"
    @close="handleClose"
  >
    <div
      class="modal-files-content"
      :data-testid="`${props.dataTestid}-Files-Content`"
    >
      <div class="modal-files-main">
        <BaseTitle
          class="modal-base-files__title"
          data-tour-id="ModalBaseFiles-Title"
          :data-testid="`${props.dataTestid}-Files-Title`"
          @unmount-support="startThisTour"
        >
          База файлов
        </BaseTitle>

        <div
          v-permission-disabled="FILE_LIBRARY_VIEW_PERMISSION"
          data-tour-id="ModalBaseFiles-Library"
        >
          <FileWindow
            in-modal
            :data-testid="`${props.dataTestid}-FileWindow`"
            :selected-documents="state.modalArrFiles"
            @dbPushFile="dbPushFile"
            @getFilesToClick="getFilesToClick"
            @setFiles="setFiles"
          />
        </div>
        <YTableSimple
          v-if="state.modalArrFiles.length > 0"
          class="table-yui-kit"
          :data-testid="`${props.dataTestid}-Table`"
        >
          <thead
            class="table-yui-kit__thead"
            data-tour-id="ModalBaseFiles-SelectedTable"
            :data-testid="`${props.dataTestid}-Table-Thead`"
          >
            <YHeadTableRow
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <YTableTh
                class="table-yui-kit__th"
                data-tour-id="ModalBaseFiles-Column-Element-1"
                width="40px"
                :data-testid="`${props.dataTestid}-Thead-Number`"
              >
                №
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th"
                data-tour-id="ModalBaseFiles-Column-Tip-2"
                width="50px"
                :data-testid="`${props.dataTestid}-Thead-Type`"
              >
                Тип
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th"
                data-tour-id="ModalBaseFiles-Column-Vybrannoe-3"
                width="380px"
                :data-testid="`${props.dataTestid}-Thead-Name`"
              >
                Выбранное
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th"
                width="34px"
                :data-testid="`${props.dataTestid}-Thead-Remove`"
              />
            </YHeadTableRow>
          </thead>
          <tbody
            class="table-yui-kit__tbody"
            :data-testid="`${props.dataTestid}-Tbody`"
          >
            <YTableRow
              v-for="(file, i) of state.modalArrFiles"
              :key="file.id"
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Tbody-TableRow${file.id}`"
            >
              <YTableTd
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-Tbody-Number${file.id}`"
              >
                {{ i + 1 }}
              </YTableTd>

              <YTableTd
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-Tbody-Type${file.id}`"
              >
                {{ file.type }}
              </YTableTd>

              <YTableTd
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-Tbody-Name${file.id}`"
              >
                {{ file.name }}
              </YTableTd>

              <YTableTd
                class="table-yui-kit__td table-yui-kit__td_button"
                :data-testid="`${props.dataTestid}-Tbody-Remove${file.id}`"
              >
                <div class="modal-base-files__wrapper">
                  <YButton
                    v-permission-disabled="detachPermission"
                    size="small"
                    type="ghost"
                    :data-testid="`${props.dataTestid}-ButtonRemove${file.id}`"
                    :data-tour-id="
                      i === 0 ? 'ModalBaseFiles-RemoveSelected' : undefined
                    "
                    @click="deleteFile(file.id)"
                  >
                    <YIcon
                      name="delete-small"
                      :data-testid="`${props.dataTestid}-ButtonRemove-Icon${file.id}`"
                    />
                  </YButton>
                </div>
              </YTableTd>
            </YTableRow>
          </tbody>
        </YTableSimple>
      </div>
      <div
        class="base-modal__footer"
        :data-testid="`${props.dataTestid}-Footer`"
      >
        <div
          class="base-modal__section-button-return"
          :data-testid="`${props.dataTestid}-Footer-Buttons`"
        >
          <YButton
            data-tour-id="ModalBaseFiles-Button-Otmenit-2"
            type="outline"
            :data-testid="`${props.dataTestid}-FooterButtons-CancelButton`"
            @click="handleClose"
          >
            Отменить</YButton
          >
          <YButton
            v-permission-disabled="attachPermission"
            data-tour-id="ModalBaseFiles-Button-Dobavit-3"
            :data-testid="`${props.dataTestid}-FooterButtons-AddButton`"
            :disabled="
              JSON.stringify(props.fileArrModal) ===
              JSON.stringify(state.modalArrFiles)
            "
            @click="returnFileSelectList"
          >
            Добавить</YButton
          >
        </div>
      </div>
    </div>
    <ModalOpenFile
      :data-testid="`${props.dataTestid}-ModalOpenFile`"
      :open="state.WhenModalGenerateFileOpenShow"
      :parametrs="state.itemFile"
      @unmount-close="closeModal"
    />
  </YModal>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalBaseFilesTour } from './modal-base-files.tour';
/**
 * [TemplateDiscovery]:
 * /detal/add Добавление детали
 * [DiscoveryConditions]:
 * Кликнул на столбец "Добавить из базы"
 */

import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { computed, onMounted, reactive } from 'vue';
import { IModalBaseFilesProps } from '@/components/FileBase/interfaces/interfaces';
import useDocuments from '@/api/documents';
import { ModelDocuments } from '@pksep/zod-shared';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';
import type { IPermissionDisabledDirectiveValue } from '@/utils/directives/interface/v-permission-disabled.interface';
import { FILE_LIBRARY_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';

const { fetchFileById } = useDocuments();
const props = withDefaults(defineProps<IModalBaseFilesProps>(), {
  dataTestid: 'ModalBaseFiles'
});

const permissionFor = (
  action: 'attach' | 'detach'
): IPermissionDisabledDirectiveValue | undefined =>
  props.permissionResource
    ? { resource: props.permissionResource, action }
    : undefined;
const attachPermission = computed(() => permissionFor('attach'));
const detachPermission = computed(() => permissionFor('detach'));

const emit = defineEmits(['unmount', 'close']);

const state = reactive({
  itemFile: null,
  openModal: false,
  openModalFile: false,

  WhenModalGenerateFileOpenShow: false,

  modalArrFiles: []
});

const handleClose = () => {
  state.openModal = false;
  emit('close');
};

/**
 * @TODO не определена функция.
 * @date 19.07.2024
 */

const getFilesToClick = file => {
  state.itemFile = file;
};

const setFiles = files => {
  state.modalArrFiles = files;
};

const deleteFile = id => {
  state.modalArrFiles = state.modalArrFiles.filter(file => file.id != id);
};

const dbPushFile = async (file: ModelDocuments): Promise<void> => {
  try {
    const res = await fetchFileById(file.id);

    state.itemFile = res;
    state.WhenModalGenerateFileOpenShow = true;
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const closeModal = (): void => {
  state.itemFile = false;
  state.WhenModalGenerateFileOpenShow = false;
};

const returnFileSelectList = () => {
  emit('unmount', state.modalArrFiles);
  handleClose();
};

onMounted(async () => {
  if (props.fileArrModal) state.modalArrFiles = props.fileArrModal;
  state.openModal = true;
});

const { startThisTour } = useTour('modal-base-files-tour', modalBaseFilesTour);
</script>

<style scoped>
.modal-base-files__title {
  --base-title-font-size: 20px;
  width: fit-content;
  margin-bottom: 15px;

  :deep(.base-title__title) {
    font-weight: bold;
    line-height: normal;
  }
}

.modal-files {
  overflow-y: scroll;
  width: 600px;
  height: 100%;

  & .modal-files-content {
    padding: 30px;
    display: flex;
    flex-direction: column;
    gap: 30px;
  }

  & :deep(.file-window__table) {
    margin: 0;
  }
}

table.table-yui-kit {
  margin-top: 20px;
  overflow: hidden;

  & td.table-yui-kit__td {
    padding: 2px 5px;

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--status-error));
      }
    }
  }
}

.base-modal__footer {
  position: sticky;
  bottom: 30px;
  background-color: var(--surface-overlay);
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--surface-overlay);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 100%;
  border-radius: 5px;
}

.table-base-detal tr {
  height: 65px;
}

.btn-control {
  margin-top: 20px;
  flex-direction: column;
  align-items: flex-end;
}

.btn-control button {
  margin: 2px;
}

table {
  font-size: 14px;
}

.modal-base-files__wrapper {
  display: flex;
  justify-content: center;
}

:deep(.file-window__filters) {
  justify-content: start;
}

:deep(.file-window__dropdown) {
  --width: 204px;
}
</style>
