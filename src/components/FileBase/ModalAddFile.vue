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
        <h3
          v-if="props.parametrs.length > 1"
          data-testid="ModalAddFile-heading-multiple-documents"
        >
          Добавление документов всего: {{ props.parametrs.length }} шт
        </h3>
        <h3 v-else data-testid="ModalAddFile-heading-single-document">
          Добавление документа
        </h3>
        <div class="block scroll-table" data-testid="ModalAddFile-scroll-table">
          <div
            v-for="(file, index) of state.arrItemsFile"
            :key="file.id"
            :data-testid="`ModalAddFile-File-Item${file.id}`"
          >
            <h4 :data-testid="`ModalAddFile-File-Title${file.id}`">
              Файл {{ index + 1 }}
            </h4>
            <div
              class="main_info"
              :data-testid="`ModalAddFile-MainInfo${file.id}`"
            >
              <div
                class="fb-img-block"
                :data-testid="`ModalAddFile-Image-Block${file.id}`"
              >
                <span
                  class="span-type-files"
                  v-if="file.typefile != 'img'"
                  :data-testid="`ModalAddFile-SpanType-Files${file.id}`"
                >
                  .{{ file.typename }}
                </span>
                <div
                  class="imgShow-modal-div"
                  v-if="file.typefile == 'img'"
                  :data-testid="`ModalAddFile-imgShow-ModalDiv${file.id}`"
                >
                  <img
                    class="imgShow-modal"
                    :src="file.url"
                    alt=""
                    :data-testid="`ModalAddFile-imgShow-modal${file.id}`"
                  />
                </div>
              </div>
              <div
                class="main-fb-modal-block"
                :data-testid="`ModalAddFile-MainBlock-block${file.id}`"
              >
                <div :data-testid="`ModalAddFile-MainBlock${file.id}`">
                  <span :data-testid="`ModalAddFile-MainBlock-File${file.id}`"
                    >Файл:
                  </span>
                  <div
                    class="tooltip"
                    :data-testid="`ModalAddFile-Tooltip${file.id}`"
                  >
                    <input
                      type="text"
                      :data-testid="`ModalAddFile-tooltipInput-FileName${file.id}`"
                      :placeholder="file.name"
                      :class="
                        returnZnachName(file.name) && !file.newVersion
                          ? 'succsess_border'
                          : 'del_border'
                      "
                    />
                    <span
                      class="tooltiptext"
                      v-if="returnNamesExist(file.name).length"
                      :data-testid="`ModalAddFile-TooltipText${file.id}`"
                    >
                      <strong
                        :data-testid="`ModalAddFile-TooltipText-ListSomeFiles${file.id}`"
                        >Список похожих файлов:
                      </strong>
                      <span
                        v-for="(name, inx) of returnNamesExist(file.name)"
                        :key="name"
                        :data-testid="`ModalAddFile-Tooltip${file.id}-${toPascalCase(name)}`"
                        >{{ inx + 1 + ' . ' + name }}</span
                      >
                    </span>
                  </div>
                  <span :data-testid="`ModalAddFile-TypeText${file.id}`"
                    >Тип:</span
                  >
                  <select
                    class="select-small"
                    :data-testid="`ModalAddFile-DocumentType${file.id}`"
                    @change="
                      e =>
                        fileRead(
                          (e.target as HTMLInputElement).value,
                          'TypeDocument',
                          index
                        )
                    "
                  >
                    <option
                      :data-testid="`ModalAddFile-DocumentType-Option${file.id}`"
                      value=""
                    >
                      Изменить тип
                    </option>
                    <option
                      value="МД"
                      :data-testid="`ModalAddFile-DocumentType-Media${file.id}`"
                    >
                      Медиа (тип МД)
                    </option>
                    <option
                      value="КД"
                      :data-testid="`ModalAddFile-DocumentType-Construct${file.id}`"
                    >
                      Конструкторская документация (тип КД)
                    </option>
                    <option
                      value="ЧЖ"
                      :data-testid="`ModalAddFile-DocumentType-Drawings${file.id}`"
                    >
                      Чертежи (тип ЧЖ)
                    </option>
                    <option
                      value="СД"
                      :data-testid="`ModalAddFile-DocumentType-CoEmpty${file.id}`"
                    >
                      Сопутствующие документы (тип СД)
                    </option>
                    <option
                      value="DXF"
                      :data-testid="`ModalAddFile-DocumentType-DXF${file.id}`"
                    >
                      Резка листа (тип DXF)
                    </option>
                  </select>
                </div>
                <div :data-testid="`ModalAddFile-Rename${file.id}`">
                  <span :data-testid="`ModalAddFile-Rename-Text${file.id}`"
                    >Переименовать:
                  </span>
                  <input
                    type="text"
                    :value="
                      file.name.slice(
                        0,
                        file.name.length -
                          1 -
                          file.name.split('.')[file.name.split('.').length - 1]
                            .length
                      )
                    "
                    @change="
                      e =>
                        fileRead(
                          (e.target as HTMLInputElement).value,
                          'NameDocument',
                          index
                        )
                    "
                    :data-testid="`ModalAddFile-InputRename-File${file.id}`"
                  />
                  <p
                    v-if="!returnZnachName(file.name)"
                    :data-testid="`ModalAddFile-NewVersion${file.id}`"
                  >
                    <label
                      for="newVersion"
                      class="newVersion_label"
                      :data-testid="`ModalAddFile-Label-NewVersion${file.id}`"
                    >
                      Новая версия
                    </label>
                    <input
                      type="checkbox"
                      id="newVersion"
                      :value="file.newVersion"
                      @click="
                        e => fileRead(!file.newVersion, 'newVersion', index)
                      "
                      :data-testid="`ModalAddFile-Checkbox-NewVersion${file.id}`"
                    />
                  </p>
                </div>
                <p :data-testid="`ModalAddFile-Version${file.id}`">
                  <span :data-testid="`ModalAddFile-Version-Title${file.id}`"
                    >Версия:
                  </span>
                  <input
                    type="text"
                    disabled
                    placeholder="1"
                    @change="
                      e =>
                        fileRead(
                          (e.target as HTMLInputElement).value,
                          'VersionDocument',
                          index
                        )
                    "
                    :data-testid="`ModalAddFile-InputVersion${file.id}`"
                  />
                  <span>
                    <label
                      class="label"
                      for="base"
                      :data-testid="`ModalAddFile-LabelBase${file.id}`"
                    >
                      Главный:
                    </label>
                    <span>
                      <input
                        id="base"
                        type="checkbox"
                        @change="e => fileRead(!file.ava, 'ava', index)"
                        :data-testid="`ModalAddFile-CheckboxBase${file.id}`"
                      />
                    </span>
                  </span>
                </p>
                <p
                  class="right-menu-p"
                  :data-testid="`ModalAddFile-Description-Paragraph${file.id}`"
                >
                  <span :data-testid="`ModalAddFile-Description${file.id}`"
                    >Примечание:
                  </span>
                  <input
                    type="text"
                    placeholder="Описание файла"
                    @change="
                      e =>
                        fileRead(
                          (e.target as HTMLInputElement).value,
                          'DescriptionDocument',
                          index
                        )
                    "
                    :data-testid="`ModalAddFile-Input-Description${file.id}`"
                  />
                </p>
              </div>
            </div>
          </div>
        </div>
        <div
          class="container__out-btn-control"
          v-if="state.hasAcess"
          data-testid="ModalAddFile-Control-Container"
        >
          <div
            class="btn-control out-btn-control"
            data-testid="ModalAddFile-Control"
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
              @click="addFiles('getfile')"
              v-if="props.typeGetFile == 'getfile'"
              data-testid="ModalAddFile-Button-LoadFiles"
            >
              Загрузить файлы
            </button>
            <button
              class="btn-status btn-black"
              @click="
                async () => {
                  await addFiles();
                }
              "
              v-if="props.typeGetFile !== 'getfile'"
              data-testid="ModalAddFile-Button-LoadAllFiles"
            >
              Загрузить все файлы
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Перенесите сюда файлы или кликните для добавления с вашего компьютера'
 */

import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useFilesStore } from '@/stores/files';
import { IModalAddFileProps } from '@/components/FileBase/interfaces/interfaces';
import { photoPreloadUrl } from '@sep-erp-server/zod-shared';
import { toPascalCase } from '@/utils';

const filesStore = useFilesStore();
const authStore = useAuthStore();

const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalAddFileProps>(), {});

const state = reactive({
  typeDocs: ['МД', 'КД', 'ЧЖ', 'СД'],
  urlImg: '',
  imgShow: false,
  showDocType: false,
  docType: '',
  arrItemsFile: [],
  data_names: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseFile', 'changeEverything')
  )
});

const addFiles = async (getFormData = 'pushfile') => {
  const formData = new FormData();
  const dataArr = [];

  for (const inx in state.arrItemsFile) {
    const currentFileItem = state.arrItemsFile[inx];

    formData.append('document', currentFileItem);

    dataArr.push({
      type: currentFileItem.TypeDocument,
      version: currentFileItem.VersionDocument,
      description: currentFileItem.DescriptionDocument,
      name: currentFileItem.NameDocument,
      newVersion: currentFileItem.newVersion,
      ava: currentFileItem.ava
    });
  }
  formData.append('docs', JSON.stringify(dataArr));

  if (getFormData == 'getfile') {
    emit('unmount', {
      formData
    });

    destroyModalF();
    return 0;
  }

  const res = await filesStore.pushDocuments(formData);
  emit('unmount', {
    files: res,
    type: 'w',
    message: 'Файлы переданы на сервер для обработки'
  });
  destroyModalF();
};

const fileRead = (val, folder, index) => {
  state.arrItemsFile[index][folder] = val;
};

const returnZnachName = file_name => {
  for (const name of state.data_names) {
    if (name.name?.toLocaleLowerCase() == file_name.toLocaleLowerCase())
      return false;
  }
  return true;
};

const returnNamesExist = file_name => {
  const arr_names = [];
  for (const name of state.data_names) {
    if (name.name == file_name) arr_names.push(name.name);
  }
  return arr_names;
};

onMounted(async () => {
  if (props.parametrs.type == 'create') {
    return 0;
  }

  const arr = props.parametrs;
  arr.forEach((doc, index) => {
    photoPreloadUrl(doc, res => {
      if (res.type == 'img') {
        arr[index].TypeDocument = '';
        arr[index].VersionDocument = 1;
        arr[index].DescriptionDocument = '';
        arr[index].url = res.url;
        arr[index].NameDocument = '';
        arr[index].newVersion = false;
        arr[index].typefile = res.type;
        state.arrItemsFile.push(...[arr[index]]);
      } else {
        arr[index].TypeDocument = '';
        arr[index].VersionDocument = 1;
        arr[index].DescriptionDocument = '';
        arr[index].NameDocument = '';
        arr[index].typename = res.typename;
        arr[index].newVersion = false;
        arr[index].typefile = res.type;
        state.arrItemsFile.push(...[arr[index]]);
      }
    });
  });
  state.data_names = await filesStore.fetchFilesNames();
});
</script>

<style scoped>
.newVersion_label {
  color: rgb(49, 201, 36);
  margin: 0px;
  font-size: 12px;
  user-select: none;
  cursor: pointer;
}
.main_info {
  display: flex;
  align-items: center;
}
.tooltiptext {
  margin-top: 100px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.right-menu-p > input {
  width: 70%;
}
.main-fb-modal-block p,
.main-fb-modal-block div {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 64%;
  justify-content: space-between;
}
.main-fb-modal-block > p *,
.main-fb-modal-block > div * {
  margin-left: 10px;
}
.fb-img-block {
  width: 36%;
  float: left;
  height: 190px;
}
.scroll-table {
  width: 98%;
  height: 78vh;
}
.out-btn-control {
  margin-top: 10px;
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
