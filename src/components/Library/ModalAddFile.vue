<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddFile-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalAddFile-destroyModalRight"
    >
      <div :style="hiddens">
        <h3 data-testid="ModalAddFile-Title">
          {{ props.type_open == 'create' ? 'Добавление' : 'Редактирование' }}
          файла
        </h3>

        <div class="block" data-testid="ModalAddFile-Block-Wrapper">
          <div class="block" data-testid="ModalAddFile-Block">
            <p data-testid="ModalAddFile-Paragraph">
              <span data-testid="ModalAddFile-Paragraph-Name"
                >Имя {{ state.is_link ? 'ссылки' : 'файла' }}</span
              >
              <input
                type="text"
                v-model="state.name"
                data-testid="ModalAddFile-Name-Input"
              />
              <label for="link" data-testid="ModalAddFile-Link-Label"
                >Ссылка:</label
              >
              <input
                type="checkbox"
                id="link"
                v-model="state.is_link"
                data-testid="ModalAddFile-Link-Checkbox"
              />
            </p>
            <p v-if="state.is_link" data-testid="ModalAddFile-Link2-Paragraph">
              <span data-testid="ModalAddFile-Link2-Input">Ссылка</span>
              <input
                type="text"
                v-model="state.link"
                data-testid="ModalAddFile-Link-Input"
              />
            </p>
          </div>
          <div
            style="height: 50px"
            v-if="!state.is_link"
            data-testid="ModalAddFile-FileLoader-Wrapper"
          >
            <FileLoader
              :typeGetFile="'getfile'"
              @unmount="file_unmount"
              :is_one="true"
              data-testid="ModalAddFile-FileLoader"
            />
          </div>
          <div
            v-if="state.document"
            data-testid="ModalAddFile-Documents"
            style="
              margin-top: 50px;
              display: flex;
              justify-content: center;
              flex-direction: column;
            "
          >
            <h3 data-testid="ModalAddFile-AttachedFileTitle">
              Прикрепленный файл:
            </h3>
            <table
              style="width: 96%"
              data-testid="ModalAddFile-AttachedFileTable"
            >
              <thead data-testid="ModalAddFile-Thead">
                <tr data-testid="ModalAddFile-Thead-TableRow">
                  <th data-testid="ModalAddFile-Thead-HeaderName">
                    Наименование файла
                  </th>
                </tr>
              </thead>
              <tbody data-testid="ModalAddFile-Thead-Tbody">
                <tr
                  @click="openDocuments"
                  class="td-row"
                  data-testid="ModalAddFile-AttachedFileRow"
                >
                  <td data-testid="ModalAddFile-AttachedFileName">
                    {{ state.document.name }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div style="margin-top: 50px" data-testid="ModalAddFile-Description">
            <h3 data-testid="ModalAddFile-DescriptionTitle">Описание</h3>
            <textarea
              maxlength="250"
              rows="6"
              v-model="state.description"
              data-testid="ModalAddFile-Description-Textarea"
            ></textarea>
          </div>
        </div>
        <div
          class="container__out-btn-control"
          data-testid="ModalAddFile-Button-ControlWrapper"
        >
          <div
            class="btn-control out-btn-control"
            data-testid="ModalAddFile-Button-Control"
            v-if="state.hasAcess"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalAddFile-Button-Cancel"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              @click="loadToServer"
              v-if="props.type_open == 'create'"
              data-testid="ModalAddFile-Button-Save"
            >
              Сохранить
            </button>
            <button
              class="btn-status btn-black"
              @click="editFileLink"
              v-else
              data-testid="ModalAddFile-Button-Update"
            >
              Обновить
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalOpenFile
      :parametrs="state.document"
      v-if="state.isShowFileModal"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`ModalAddFile-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /library Библиотека
 * [DiscoveryConditions]:
 * Кликнул на " Добавить файл или ссылку "
 */

import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';
import { ModalAddFileProps } from '@/components/Library/interfaces/interfaces';

const authStore = useAuthStore();
const libraryStore = useLibraryStore();
const props = withDefaults(defineProps<ModalAddFileProps>(), {});
const emit = defineEmits(['unmount']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  formData: new FormData(),
  is_link: false,
  name: '',
  loader: false,
  link: '',
  description: '',
  id: null,
  document: null,
  isShowFileModal: false,
  keyWhenModalGenerateFileOpen: random(10, 999),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('library', 'changeEverything')
  ),
  getAuth: computed(() => authStore.getAuth)
});

const file_unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
};

const appendFormData = () => {
  if (!state.getAuth.id) return false;
  if (!state.name) return false;
  if (!state.link && state.is_link) return false;
  state.formData.append('is_link', `${state.is_link}`);
  state.formData.append('name', state.name);
  state.formData.append('link', state.link);
  state.formData.append('description', state.description);
  return true;
};

const loadToServer = () => {
  const res = appendFormData();
  state.formData.append('chapter_id', props.select_chapter.id.toString());
  state.formData.append('user_id', state.getAuth.id);
  state.loader = true;
  if (res) {
    libraryStore.saveNewLink(state.formData).then(() => {
      state.loader = false;
      destroyModalF();
    });
  } else {
    showMessage('', 'Не удалось загрузить файл', 'w');
    state.loader = false;
    destroyModalF();
  }
};

const openDocuments = () => {
  state.isShowFileModal = true;
  state.keyWhenModalGenerateFileOpen = random(1, 999);
};

const editFileLink = () => {
  appendFormData();
  if (!state.id) return false;
  state.loader = true;
  state.formData.append('id', state.id);
  libraryStore.updateFileLink(state.formData).then(() => {
    state.loader = false;
    destroyModalF();
  });
};

const updateVariable = () => {
  if (!props.links) return destroyModalF();

  const lin = props.links;
  state.is_link = lin.is_link;
  state.name = lin.name;
  state.id = lin.id;
  state.link = lin.link;
  state.description = lin.description;
  if (lin.documents && lin.documents.length) state.document = lin.documents[0];
};

onMounted(async () => {
  if (props.type_open == 'edit' && props.links) updateVariable();
});
</script>

<style scoped>
label {
  color: black;
  margin: 0px;
}
textarea {
  width: 400px;
}
p {
  display: flex;
  align-items: center;
}
p * {
  margin-left: 10px;
}
input[type='text'] {
  width: 50%;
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
