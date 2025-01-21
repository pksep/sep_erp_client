<template>
  <YModal :open="state.openModal" class="modal-files right-menu-modal">
    <div class="modal-files-content">
      <h3>База файлов</h3>

      <FileWindow @getFilesToClick="getFilesToClick" @dbPushFile="dbPushFile" />

      <div class="btn-control" v-if="state.hasAcess">
        <YButton @click="addFile">Выбрать</YButton>
      </div>

      <table class="table-yui-kit" v-if="state.modalArrFiles.length > 0">
        <thead class="table-yui-kit__thead">
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="100%">Выбранное</th>
            <th class="table-yui-kit__th colored"></th>
          </tr>
        </thead>
        <tbody class="table-yui-kit__tbody">
          <tr
            class="table-yui-kit__tr"
            v-for="file of state.modalArrFiles"
            :key="file.id"
          >
            <td class="table-yui-kit__td">{{ file.name }}</td>
            <td class="table-yui-kit__td table-yui-kit__td_button">
              <YButton type="ghost" @click="deleteFile(file.id)" size="small">
                <YIcon name="delete-small" />
              </YButton>
            </td>
          </tr>
        </tbody>
      </table>

      <div class="base-modal__section-button-return">
        <YButton @click="state.openModal = false" type="outline">
          Отменить
        </YButton>
        <YButton @click="returnFileSelectList"> Добавить </YButton>
      </div>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFile"
      v-if="state.WhenModalGenerateFileOpenShow"
      @unmount="unmount"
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
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import FileWindow from '@/components/FileBase/FileWindow';
import { computed, onMounted, reactive } from 'vue';
import { useFilesStore } from '@/stores/files';
import { useAuthStore } from '@/stores/auth';
import { IModalBaseFilesProps } from '@/components/FileBase/interfaces/interfaces';

const authStore = useAuthStore();
const filesStore = useFilesStore();
const props = withDefaults(defineProps<IModalBaseFilesProps>(), {});
const emit = defineEmits(['unmount']);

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

/**
 * @TODO не определена функция.
 * @date 19.07.2024
 */
const unmount = data => {
  console.log(data);
};

const getFilesToClick = file => {
  state.itemFile = file;
};

const addFile = () => {
  if (!state.itemFile) return false;

  let change = true;
  for (const file of state.modalArrFiles) {
    if (file.id == state.itemFile.id) change = false;
  }
  if (change) state.modalArrFiles = [...state.modalArrFiles, state.itemFile];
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
  state.openModal = false;
};

onMounted(async () => {
  if (props.fileArrModal) state.modalArrFiles = props.fileArrModal;
  state.openModal = true;
});
</script>

<style scoped>
.modal-files {
  width: 50%;
  height: 100%;

  & .modal-files-content {
    padding: 30px;

    & > h3 {
      margin: 0 0 10px 0;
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

  & td.table-yui-kit__td {
    padding: 3px 8px;

    & button.button-yui-kit {
      padding: 2px;

      & .icon-yui-kit {
        color: var(--color, var(--red5));
      }
    }
  }
}

.base-modal__section-button-return {
  display: grid;
  place-content: center;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0 0 22px 0 #00000012;
  padding: 15px;
  gap: 20px;
  margin-top: 20px;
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

.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}

.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 50%;
}

.left-block-modal {
  width: 50%;
  height: 10000px;
  animation: width-right 1s 1 ease;
}

.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}

.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}

@keyframes width {
  from {
    width: 1%;
  }

  to {
    width: 50%;
  }
}

@keyframes width-right {
  from {
    width: 0%;
  }

  to {
    width: 50%;
  }
}

@keyframes hidden-content {
  from {
    opacity: 0;
  }

  80% {
    opacity: 0;
  }

  90% {
    opacity: 0.5;
  }

  to {
    opacity: 1;
  }
}

@keyframes width-replace {
  from {
    width: 30vw;
  }

  to {
    width: 00vw;
  }
}

@keyframes width-right-replace {
  from {
    width: 70vw;
  }

  to {
    width: 0vw;
  }
}

@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }

  20% {
    opacity: 0;
  }

  to {
    opacity: 0;
  }
}
</style>
