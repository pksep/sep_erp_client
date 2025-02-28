<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="FileCard-CloseButton"
    ></div>
    <div :class="destroyModalRight" data-testid="FileCard-ContentContainer">
      <div :style="hiddens" data-testid="FileCard-FileContent">
        <h3 data-testid="FileCard-Title">Карточка файла</h3>
        <div
          class="block"
          v-if="state.file.length"
          data-testid="FileCard-FileBlock"
        >
          <div data-testid="FileCard-DocumentsLibrary">
            <h4 data-testid="FileCard-DocumentsLibrary-Title">
              Библиотека документов
            </h4>
            <div data-testid="FileCard-DocumentsLibrary-Content">
              <div
                class="span-type-files-pdf"
                v-if="state.docType?.typename == 'docx'"
                data-testid="FileCard-DocumentsLibrary-DocxViewer"
              >
                <iframe
                  id="viewer-frame-pdf"
                  :src="`https://docs.google.com/viewer?url=${state.urlImg}&embedded=true`"
                  frameborder="0"
                  scrolling="no"
                  data-testid="FileCard-DocumentsLibrary-DocxIframe"
                ></iframe>
              </div>
              <div
                class="span-type-files-pdf"
                v-if="state.docType?.typename == 'pdf'"
                data-testid="FileCard-DocumentsLibrary-PdfViewer"
              >
                <iframe
                  id="viewer-frame-pdf"
                  :src="state.urlImg"
                  frameborder="0"
                  scrolling="no"
                  data-testid="FileCard-DocumentsLibrary-PdfIframe"
                ></iframe>
              </div>
              <div
                class="fb-img-block"
                v-if="
                  state.docType?.type == 'doc' &&
                  state.docType?.typename != 'pdf' &&
                  state.docType?.typename != 'docx'
                "
                data-testid="FileCard-DocumentsLibrary-OtherDocViewer"
              >
                <span
                  class="span-type-files"
                  data-testid="FileCard-DocumentsLibrary-OtherDocSpan"
                >
                  .{{ state.docType?.typename }}
                </span>
              </div>
              <div
                class="fb-img-block"
                v-if="state.docType?.type == 'img'"
                data-testid="FileCard-DocumentsLibrary-ImageViewer"
              >
                <div
                  class="imgShow-modal-div"
                  data-testid="FileCard-DocumentsLibrary-ImageDiv"
                >
                  <img
                    class="imgShow-modal"
                    :src="state.urlImg"
                    alt=""
                    data-testid="FileCard-DocumentsLibrary-Image"
                  />
                </div>
              </div>
              <div
                class="fb-img-block"
                v-if="state.docType?.type == 'movi'"
                data-testid="FileCard-DocumentsLibrary-VideoViewer"
              >
                <div
                  class="imgShow-modal-div"
                  data-testid="FileCard-DocumentsLibrary-VideoDiv"
                >
                  <video
                    controls="controls"
                    data-testid="FileCard-DocumentsLibrary-Video"
                  >
                    <source
                      :src="state.urlImg"
                      data-testid="FileCard-DocumentsLibrary-VideoSource"
                    />
                  </video>
                </div>
              </div>
              <div
                class="slider"
                v-if="state.file.length > 1"
                data-testid="FileCard-Slider"
              >
                <span data-testid="FileCard-Slider-CurrentIndex">
                  {{ state.file_increment }} / {{ state.file.length - 1 }}
                </span>
                <span
                  class="btn-small btn-add abnf"
                  @click="nextFile"
                  data-testid="FileCard-Slider-NextButton"
                >
                  Следующий
                </span>
              </div>
              <table data-testid="FileCard-FileInfoTable">
                <thead>
                  <tr>
                    <th data-testid="FileCard-FileInfoTable-Header">Файл</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td data-testid="FileCard-FileInfoTable-FileName">
                      {{
                        state.file[state.file_increment]
                          ? state.file[state.file_increment].name
                          : ''
                      }}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="btn-control" data-testid="FileCard-ButtonControl">
                <button
                  class="btn-small"
                  v-if="
                    state.hasAcess && props.parametrs.type_open_modal == 'edit'
                  "
                  @click="e => edit(e.target)"
                  data-testid="FileCard-ButtonControl-EditButton"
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
                  data-testid="FileCard-ButtonControl-PrintButton"
                >
                  На печать
                </button>
                <button
                  class="btn-small"
                  v-if="state.file && state.file.length > 1"
                  @click="printAllDoc"
                  data-testid="FileCard-ButtonControl-PrintAllButton"
                >
                  Печать всего
                </button>
                <button
                  class="btn-small"
                  @click="openfile(state.urlImg)"
                  data-testid="FileCard-ButtonControl-OpenDownloadButton"
                >
                  Открыть / Скачать
                </button>
              </div>
              <div
                class="main-fb-modal-block"
                v-if="!state.is_edit"
                data-testid="FileCard-DetailsBlock"
              >
                <div
                  class="left-block"
                  data-testid="FileCard-DetailsBlock-Left"
                >
                  <h4 data-testid="FileCard-DetailsBlock-Left-DetailsTitle">
                    Детальная информация
                  </h4>
                  <p data-testid="FileCard-DetailsBlock-Left-FileType">
                    <b>Файл: </b><span> {{ state.docType?.typename }}</span>
                  </p>
                  <p data-testid="FileCard-DetailsBlock-Left-Responsible">
                    <b>Ответственный: </b>
                    <span>{{ state.responsible_name }}</span>
                  </p>
                  <p data-testid="FileCard-DetailsBlock-Left-Version">
                    <b>Версия: </b>
                    <span>
                      {{
                        state.file[state.file_increment]
                          ? state.file[state.file_increment].version
                          : ''
                      }}
                    </span>
                  </p>
                  <p data-testid="FileCard-DetailsBlock-Left-Type">
                    <b>Тип: </b
                    ><span>
                      {{
                        state.file[state.file_increment]
                          ? state.file[state.file_increment].type
                          : ''
                      }}</span
                    >
                  </p>
                  <p
                    @click="changeAvaFile(state.file[state.file_increment])"
                    data-testid="FileCard-DetailsBlock-Left-PrimaryCheckbox"
                  >
                    <label class="label">Главный: </label>
                    <span>
                      <input
                        type="checkbox"
                        v-model="state.file[state.file_increment].ava"
                        data-testid="FileCard-DetailsBlock-Left-PrimaryInput"
                      />
                    </span>
                  </p>
                  <h4 data-testid="FileCard-DetailsBlock-Left-BelongingTitle">
                    Принадлежность
                  </h4>
                  <span
                    data-testid="FileCard-DetailsBlock-Left-Belonging"
                  ></span>
                </div>
                <div
                  class="right-block"
                  data-testid="FileCard-DetailsBlock-Right"
                >
                  <h4 data-testid="FileCard-DetailsBlock-Right-NoteTitle">
                    Примечание
                  </h4>
                  <textarea
                    maxlength="250"
                    cols="30"
                    rows="10"
                    :value="
                      state.file[state.file_increment]
                        ? state.file[state.file_increment].description
                        : ''
                    "
                    data-testid="FileCard-DetailsBlock-Right-NoteTextarea"
                  ></textarea>
                  <h4 data-testid="FileCard-DetailsBlock-Right-HistoryTitle">
                    История изменений
                  </h4>
                  <button
                    class="btn-small"
                    data-testid="FileCard-DetailsBlock-Right-HistoryButton"
                  >
                    Просмотреть другие версии документа
                  </button>
                </div>
              </div>
              <div
                class="main-fb-modal-block"
                v-else
                data-testid="FileCard-EditBlock"
              >
                <div data-testid="FileCard-EditBlockForm">
                  <p data-testid="FileCard-EditBlockForm-Name">
                    <span>Наименование: </span>
                    <input
                      type="text"
                      v-model="state.name"
                      data-testid="FileCard-EditBlockForm-NameInput"
                    />
                  </p>
                  <p data-testid="FileCard-EditBlockForm-Version">
                    <span>Версия: </span>
                    <input
                      type="text"
                      v-model="state.version"
                      data-testid="FileCard-EditBlockForm-VersionInput"
                    />
                  </p>
                  <p data-testid="FileCard-EditBlockForm-Type">
                    <span>Тип:</span>
                    <select
                      v-model="state.type_document"
                      class="select-small"
                      data-testid="FileCard-EditBlockForm-TypeSelect"
                    >
                      <option
                        v-for="docs of state.typeDocs"
                        :key="docs"
                        :data-testid="`FileCard-EditBlockForm-TypeOption${toPascalCase(docs)}`"
                      >
                        {{ docs }}
                      </option>
                    </select>
                  </p>
                  <p data-testid="FileCard-EditBlockForm-Responsible">
                    <span>Ответственный: </span>
                    <select
                      v-model="state.responsible_user_id"
                      class="select-small"
                      data-testid="FileCard-EditBlockForm-ResponsibleSelect"
                    >
                      <option
                        v-for="user of state.getUsers"
                        :key="user"
                        :value="user.id"
                        :data-testid="`FileCard-EditBlockForm-ResponsibleOption${user.id}`"
                      >
                        {{ user.login }}
                      </option>
                    </select>
                  </p>
                  <h3 data-testid="FileCard-EditBlockForm-DescriptionTitle">
                    Описание:
                  </h3>
                  <textarea
                    maxlength="250"
                    cols="30"
                    rows="10"
                    v-model="state.description"
                    data-testid="FileCard-EditBlockForm-DescriptionTextarea"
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
import { toPascalCase, showMessage } from '@/utils/';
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
        message: 'Документ успено обновлен',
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
  usersStore.getAllUsers({ light: true, checkedCaсhе: false });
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
  width: 100%;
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
    width: 0;
  }
}
</style>
