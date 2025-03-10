<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="returmFileSelectList"
      data-testid="ModalBaseFiles-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalBaseFiles-destroyModalRight"
    >
      <div :style="hiddens">
        <div
          class="nav-base-file-page"
          data-testid="ModalBaseFiles-navBaseFilePage"
        >
          <div class="left-div-bfp" data-testid="ModalBaseFiles-leftDivBFP">
            <h3 data-testid="ModalBaseFiles-headings-FileBase">База файлов</h3>

            <FileWindow
              @getFilesToClick="getFilesToClick"
              @dbPushFile="dbPushFile"
              data-testid="ModalBaseFiles-FileWindow"
            />

            <div class="btn-control wh_100p" v-if="state.hasAcess">
              <button
                class="btn-small btn-add"
                @click="addFile"
                data-testid="ModalBaseFiles-btn-SmallBtnAdd"
              >
                Выбрать
              </button>
            </div>

            <!-- File List -->
            <div
              class="table_select"
              v-if="state.modalArrFiles.length > 0"
              data-testid="ModalBaseFiles-table_select"
            >
              <table data-testid="ModalBaseFiles-table">
                <thead data-testid="ModalBaseFiles-thead">
                  <tr data-testid="ModalBaseFiles-tr">
                    <th data-testid="ModalBaseFiles-th-Selected">Выбранное</th>
                    <th data-testid="ModalBaseFiles-th-Actions">Действие</th>
                  </tr>
                </thead>
                <tbody data-testid="ModalBaseFiles-tbody">
                  <tr
                    v-for="file of state.modalArrFiles"
                    :key="file"
                    :data-testid="`ModalBaseFiles-TableRow${file.id}`"
                  >
                    <td :data-testid="`ModalBaseFiles-td-fileName${file.id}`">
                      {{ file.name }}
                    </td>
                    <td
                      class="delete_span"
                      @click="delFile(file.id)"
                      :data-testid="`ModalBaseFiles-td-deleteSpan${file.id}`"
                    >
                      удалить
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div
              class="container__out-btn-control"
              data-testid="ModalOpenFile-container-BtnControl"
            >
              <div
                class="btn-control out-btn-control"
                data-testid="ModalOpenFile-container-BtnControlWrapper"
                v-if="state.hasAcess"
              >
                <button
                  class="btn-status btn-black"
                  style="height: 0px"
                  @click="returmFileSelectList"
                  v-if="state.modalArrFiles"
                  data-testid="ModalBaseFiles-Btn-StatusBlack"
                >
                  Добавить выбранное
                </button>
              </div>
            </div>
          </div>
        </div>
        <ModalOpenFile
          :parametrs="state.itemFiles"
          v-if="state.WhenModalGenerateFileOpenShow"
          @unmount="unmount"
          :key="state.keyWhenModalGenerateFileOpen"
          :data-testid="`ModalBaseFiles-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
        />
      </div>
    </div>
  </div>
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
import { useModal } from '@/extensions/use-modal';
import { useFilesStore } from '@/stores/files';
import { useAuthStore } from '@/stores/auth';
import { IModalBaseFilesProps } from '@/components/FileBase/interfaces/interfaces';

const authStore = useAuthStore();
const filesStore = useFilesStore();
const props = withDefaults(defineProps<IModalBaseFilesProps>(), {});
const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  itemFiles: null,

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
  state.itemFiles = file;
};

const addFile = () => {
  if (!state.itemFiles) return false;

  let change = true;
  for (const file of state.modalArrFiles) {
    if (file.id == state.itemFiles.id) change = false;
  }
  if (change) state.modalArrFiles.push(state.itemFiles);
};

const delFile = id => {
  state.modalArrFiles = state.modalArrFiles.filter(file => file.id != id);
};

const dbPushFile = file => {
  if (state.itemFiles) {
    state.keyWhenModalGenerateFileOpen = random(5, 99);
    state.WhenModalGenerateFileOpenShow = true;
  } else {
    filesStore.fetchFileById(file.id).then(res => {
      state.itemFiles = res;
      state.keyWhenModalGenerateFileOpen = random(5, 99);
      state.WhenModalGenerateFileOpenShow = true;
    });
  }
};

const returmFileSelectList = () => {
  emit('unmount', state.modalArrFiles);
  destroyModalF();
};

onMounted(async () => {
  if (props.fileArrModal) state.modalArrFiles = props.fileArrModal;
});
</script>

<style scoped>
.delete_span {
  padding-top: 2px;
}

.table_select {
  margin-bottom: 100px;
}
table {
  max-width: 97%;
}

.out-btn-control {
  width: 48%;
  margin-top: 20px;
}

.table-base-detal {
  float: left;
  width: 400px;
}

.table-base-detal tr {
  height: 65px;
}

.scroll-table {
  height: 600px;
}

.tb-title {
  height: 50px;
  text-align: center;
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

.main_table_control {
  display: flex;
}

.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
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
