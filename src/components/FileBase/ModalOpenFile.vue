<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Карточка файла</h3>
        <div class="block" v-if="state.file.length">
          <div>
            <h4>Библиотека документов</h4>
            <div>
              <div
                class="span-type-files-pdf"
                v-if="state.docType?.typename == 'docx'"
              >
                <iframe
                  id="viewer-frame-pdf"
                  :src="`https://docs.google.com/viewer?url=${state.urlImg}&embedded=true`"
                  frameborder="0"
                  scrolling="no"
                ></iframe>
              </div>
              <div
                class="span-type-files-pdf"
                v-if="state.docType?.typename == 'pdf'"
              >
                <iframe
                  id="viewer-frame-pdf"
                  :src="state.urlImg"
                  frameborder="0"
                  scrolling="no"
                ></iframe>
              </div>
              <div
                class="fb-img-block"
                v-if="
                  state.docType?.type == 'doc' &&
                  state.docType?.typename != 'pdf' &&
                  state.docType?.typename != 'docx'
                "
              >
                <span class="span-type-files">
                  .{{ state.docType?.typename }}
                </span>
              </div>
              <div class="fb-img-block" v-if="state.docType?.type == 'img'">
                <div class="imgShow-modal-div">
                  <img class="imgShow-modal" :src="state.urlImg" alt="" />
                </div>
              </div>
              <div class="fb-img-block" v-if="state.docType?.type == 'movi'">
                <div class="imgShow-modal-div">
                  <video controls="controls">
                    <source :src="state.urlImg" />
                  </video>
                </div>
              </div>
              <div class="slider" v-if="state.file.length > 1">
                <span>
                  {{ state.file_increment }} / {{ state.file.length - 1 }}</span
                >
                <span class="btn-small btn-add abnf" @click="nextFile"
                  >Следующий</span
                >
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Файл</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      {{
                        state.file[state.file_increment]
                          ? state.file[state.file_increment].name
                          : ''
                      }}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="btn-control">
                <button
                  class="btn-small"
                  v-if="
                    state.hasAcess && props.parametrs.type_open_modal == 'edit'
                  "
                  @click="e => edit(e.target)"
                >
                  Редактировать
                </button>
                <button
                  class="btn-small"
                  v-if="
                    state.docType?.type == 'img' ||
                    state.docType?.typename == 'pdf'
                  "
                  @click="printDocument(state.urlImg, state.docType?.typename)"
                >
                  На печать
                </button>
                <button
                  class="btn-small"
                  v-if="state.file && state.file.length > 1"
                  @click="printAllDoc"
                >
                  Печать всего
                </button>
                <button class="btn-small" @click="openfile(state.urlImg)">
                  Открыть / Скачать
                </button>
              </div>
              <div class="main-fb-modal-block" v-if="!state.is_edit">
                <div class="left-block">
                  <h4>Детальная информация</h4>
                  <p>
                    <b>Файл: </b><span> {{ state.docType?.typename }}</span>
                  </p>
                  <p>
                    <b>Ответственный: </b>
                    <span>{{ state.responsible_name }}</span>
                  </p>
                  <p>
                    <b>Версия: </b>
                    <span>
                      {{
                        state.file[state.file_increment]
                          ? state.file[state.file_increment].version
                          : ''
                      }}
                    </span>
                  </p>
                  <p>
                    <b>Тип: </b
                    ><span>
                      {{
                        state.file[state.file_increment]
                          ? state.file[state.file_increment].type
                          : ''
                      }}</span
                    >
                  </p>
                  <p @click="changeAvaFile(state.file[state.file_increment])">
                    <label class="label">Главный: </label>
                    <span>
                      <input
                        type="checkbox"
                        v-model="state.file[state.file_increment].ava"
                      />
                    </span>
                  </p>
                  <h4>Принадлежность</h4>
                  <span></span>
                </div>
                <div class="right-block">
                  <h4>Примечание</h4>
                  <textarea
                    maxlength="250"
                    cols="30"
                    rows="10"
                    :value="
                      state.file[state.file_increment]
                        ? state.file[state.file_increment].description
                        : ''
                    "
                  ></textarea>
                  <h4>История изменений</h4>
                  <button class="btn-small">
                    Просмотреть другие версии документа
                  </button>
                </div>
              </div>
              <div class="main-fb-modal-block" v-else>
                <div>
                  <p>
                    <span>Наименование: </span>
                    <input type="text" v-model="state.name" />
                  </p>
                  <p>
                    <span>Версия: </span>
                    <input type="text" v-model="state.version" />
                  </p>
                  <p>
                    <span>Тип:</span>
                    <select v-model="state.type_document" class="select-small">
                      <option v-for="docs of state.typeDocs" :key="docs">
                        {{ docs }}
                      </option>
                    </select>
                  </p>
                  <p>
                    <span>Ответственный: </span>
                    <select
                      v-model="state.responsible_user_id"
                      class="select-small"
                    >
                      <option
                        v-for="user of state.getUsers"
                        :key="user"
                        :value="user.id"
                      >
                        {{ user.login }}
                      </option>
                    </select>
                  </p>
                  <h3>Описание:</h3>
                  <textarea
                    maxlength="250"
                    cols="30"
                    rows="10"
                    v-model="state.description"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /basebuyer База покупателей
 * [DiscoveryConditions]:
 * Кликнул на "покупателя в таблице" - на файл в документах
 */

import print from 'print-js';
import { isArray } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { showMessage } from '@/utils/';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useFilesStore } from '@/stores/files';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { IModalOpenFileProps } from '@/components/FileBase/interfaces/interfaces';
import { photoPreloadUrl } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const filesStore = useFilesStore();
const props = withDefaults(defineProps<IModalOpenFileProps>(), {});
const emit = defineEmits(['unmount', 'unmount_ava']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  typeDocs: ['МД', 'КД', 'ЧЖ', 'СД', 'DXF'],
  urlImg: '',
  imgShow: false,
  showDocType: false,
  docType: null,
  file: [],
  file_increment: 0,
  is_edit: false,
  responsible_name: '',

  description: '',
  version: '',
  type_document: '',
  responsible_user_id: 0,
  name: '',
  id: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  ),
  getUsers: computed(() => usersStore.getUsers)
});

const changeAvaFile = async file => {
  file.ava = !file.ava;
  emit('unmount_ava', { id: file.id, ava: file.ava });
  if (!file || !file.id)
    return showMessage('', 'Файл не передан для отправки на сервер', 'e');
  const result = await filesStore.fetchAvaChange(file.id);
  if (result) return showMessage('', 'Файл Изменен на основной', 's');
  return showMessage('', 'Произошла ошибка при изменении Файла', 'e');
};

const showDocs = file => {
  if (!file) return 0;
  photoPreloadUrl(
    file,
    res => {
      state.docType = { ...res };
    },
    true
  );
  state.urlImg = PATH_TO_FILE_CDN + file.path;
};

const nextFile = () => {
  if (state.file_increment == state.file.length - 1) state.file_increment = 0;
  else state.file_increment++;

  showDocs(state.file[state.file_increment]);
};

const openfile = url => {
  window.open(url, '_blank');
};

const update = async () => {
  const data = {
    name: state.name,
    version: state.version,
    type: state.type_document,
    responsible_user_id: state.responsible_user_id,
    id: state.id,
    description: state.description
  };

  const res = await filesStore.updateDataFile(data);
  if (res) {
    setTimeout(() => {
      destroyModalF();
      emit('unmount', {
        message: 'Документ успешно обновлен',
        type: 's'
      });
    }, 1000);
  } else
    emit('unmount', {
      message: 'Произошла ошибка при обновлении документа',
      type: 'e'
    });
};

const edit = e => {
  if (state.is_edit) {
    state.is_edit = false;
    e.innerText = 'Редактировать';
    update();
  } else {
    state.is_edit = true;
    e.innerText = 'Сохранить';
  }
};

const printDocument = (image, tp) => {
  print({
    printable: image,
    type: tp == 'pdf' ? 'pdf' : 'image',
    imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
  });
};

const printAllDoc = () => {
  if (!state.file.length) return showMessage('', 'Нет документов', 'w');
  const array_img = [];
  for (const doc of state.file) {
    photoPreloadUrl(
      { name: doc.path },
      res => {
        if (res.type == 'img') array_img.push(`${PATH_TO_FILE_CDN}${doc.path}`);
      },
      true
    );
  }

  if (!array_img.length) return showMessage('', 'Нет объектов для печати', 'w');
  print({
    printable: array_img,
    type: 'image',
    imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
  });
};

onMounted(async () => {
  usersStore.getAllUsers({ light: true, checked_caсhе: false });
  let file;
  if (props.parametrs.type == 'create') return 0;

  if (props.parametrs.type_open_modal == 'edit') {
    state.type_document = props.parametrs.type;
    state.description = props.parametrs.description;
    state.responsible_user_id = props.parametrs.responsible_user_id;
    state.name = props.parametrs.name;
    state.version = props.parametrs.version;
    state.id = props.parametrs.id;
    file = props.parametrs;
  } else {
    file = await filesStore.fetchFileById(props.parametrs.id);
  }
  if (props.parametrs && props.parametrs.responsible_user_id) {
    for (const user of state.getUsers) {
      if (user.id == props.parametrs.responsible_user_id) {
        state.responsible_name = user.login;
      }
    }
  }

  if (isArray(file)) state.file = file;
  else state.file.push(file);

  showDocs(state.file[0]);
});
</script>

<style scoped>
.main-fb-modal-block input {
  margin-left: 10px;
}
.span-type-files-pdf {
  height: 500px;
}
#viewer-frame-pdf {
  width: 100%;
  height: 100%;
}
.abnf {
  padding: 10px;
  cursor: pointer;
}
.slider {
  margin: 5px;
  display: flex;
  justify-content: space-between;
  align-content: center;
  padding: 10px;
  user-select: none;
}
.left-block {
  width: 40%;
}
.left-block p {
  margin-top: 8px;
}
.left-block p span {
  padding: 2px;
}
.right-block {
  width: 60%;
  display: flex;
  justify-content: flex-end;
  flex-direction: column;
}
textarea {
  height: 90px;
  width: 90%;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
h4 {
  font-weight: inherit;
  font-size: 20px;
}
.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 100%;
  height: 300px;
}
.scroll-table {
  width: 98%;
  height: 78vh;
}
table {
  width: 100%;
}
table th {
  text-align: start;
}
.span-type-files {
  width: 100%;
  display: flex;
  height: 100%;
  justify-content: center;
  align-items: center;
  font-size: 70px;
  color: #606060;
  background: #a4a4a4;
}
.imgShow-modal {
  height: 100%;
  max-width: 100%;
}
.imgShow-modal-div {
  display: flex;
  justify-content: center;
  widows: 100%;
  height: 100%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;

  width: 40vw;
}
.left-block-modal {
  width: 60vw;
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
    width: 1vw;
  }
  to {
    width: 40vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 60vw;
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
    width: 60vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50vw;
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
