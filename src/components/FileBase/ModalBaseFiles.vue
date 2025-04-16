<template>
  <YModal
    :open="state.openModal"
    @close="handleClose"
    class="modal-files right-menu-modal"
  >
    <div class="modal-files-content">
      <h3>База файлов</h3>

      <FileWindow
        @getFilesToClick="getFilesToClick"
        @dbPushFile="dbPushFile"
        in-modal
        :selected-documents="state.modalArrFiles"
        @setFiles="setFiles"
      />
      <div>
        <table class="table-yui-kit" v-if="state.modalArrFiles.length > 0">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" width="65px">№</th>
              <th class="table-yui-kit__th colored" width="150px">Тип</th>
              <th class="table-yui-kit__th colored" width="550px">Выбранное</th>
              <th class="table-yui-kit__th colored" width="50px"></th>
            </tr>
          </thead>
          <tbody class="table-yui-kit__tbody">
            <tr
              class="table-yui-kit__tr"
              v-for="(file, i) of state.modalArrFiles"
              :key="file.id"
            >
              <td class="table-yui-kit__td" width="65px">{{ i + 1 }}</td>
              <td class="table-yui-kit__td" width="150px">{{ file.type }}</td>
              <td class="table-yui-kit__td" width="550px">{{ file.name }}</td>
              <td
                class="table-yui-kit__td table-yui-kit__td_button"
                width="50px"
              >
                <YButton type="ghost" @click="deleteFile(file.id)" size="small">
                  <YIcon name="delete-small" />
                </YButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="base-modal__footer">
        <div class="base-modal__section-button-return">
          <YButton @click="handleClose" type="outline"> Отменить</YButton>
          <YButton
            @click="returnFileSelectList"
            :disabled="
              JSON.stringify(props.fileArrModal) ===
              JSON.stringify(state.modalArrFiles)
            "
          >
            Добавить</YButton
          >
        </div>
      </div>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFile"
      v-if="state.WhenModalGenerateFileOpenShow"
      :key="state.keyWhenModalGenerateFileOpen"
    />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /detal/add Добавление детали
 * [DiscoveryConditions]:
 * Кликнул на столбец "Добавить из базы"
 */

import { random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import FileWindow from '@/components/FileBase/FileWindow.vue';
import { computed, onMounted, reactive } from 'vue';
import { useFilesStore } from '@/stores/files';
import { useAuthStore } from '@/stores/auth';
import { IModalBaseFilesProps } from '@/components/FileBase/interfaces/interfaces';

const authStore = useAuthStore();
const filesStore = useFilesStore();
const props = withDefaults(defineProps<IModalBaseFilesProps>(), {});
const emit = defineEmits(['unmount', 'close']);

const state = reactive({
  itemFile: null,
  openModal: false,

  keyWhenModalGenerate: random(10, 99),
  keyWhenModalGenerateFileOpen: random(10, 99),
  WhenModalGenerateFileOpenShow: false,

  modalArrFiles: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const handleClose = () => {
  state.openModal = false;
  setTimeout(() => {
    emit('close');
  }, 0);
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

const dbPushFile = file => {
  if (state.itemFile) {
    state.keyWhenModalGenerateFileOpen = random(5, 99);
    state.WhenModalGenerateFileOpenShow = true;
  } else {
    filesStore.fetchFileById(file.id).then(res => {
      state.itemFile = res;
      state.keyWhenModalGenerateFileOpen = random(5, 99);
      state.WhenModalGenerateFileOpenShow = true;
    });
  }
};

const returnFileSelectList = () => {
  emit('unmount', state.modalArrFiles);
  handleClose();
};

onMounted(async () => {
  if (props.fileArrModal) state.modalArrFiles = props.fileArrModal;
  state.openModal = true;
});
</script>

<style scoped>
.modal-files {
  overflow-y: scroll;
  width: 1028px;
  height: 100%;

  & .modal-files-content {
    padding: 30px;

    & > h3 {
      margin: 0 0 10px 0;
    }

    &:after {
      content: '';
      display: block;
      height: 97px;
    }
  }

  & :deep(.file-window__switch) {
    padding: 0;
  }

  & :deep(.file-window__table) {
    margin: 0;
  }
}

table.table-yui-kit {
  margin-top: 20px;
  margin-right: 144px;
  overflow: hidden;

  & td.table-yui-kit__td {
    padding: 3px 8px;
    text-align: left;
    max-width: 550px;

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--red5));
      }
    }
  }
}

.base-modal__footer {
  position: fixed;
  bottom: 0;
  background-color: var(--white);
  padding-bottom: 30px;
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  width: 962px;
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

:deep(.file-window__filters) {
  justify-content: start;
}

:deep(.switch-yui-kit-list) {
  --white: #f8f9fd;
  padding: 0 6px !important;
}

:deep(.select-list-yui-kit__current) {
  --white: #f8f9fd;
}
</style>
