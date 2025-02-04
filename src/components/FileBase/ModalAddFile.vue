<template>
  <div class="right-menu-modal" data-testid="ModalAddFile-right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddFile-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      @click="destroyModalF('unmount')"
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
            :key="file"
            data-testid="ModalAddFile-file-item"
          >
            <h4>Файл {{ index + 1 }}</h4>
            <div class="main_info" data-testid="ModalAddFile-main-info">
              <div class="fb-img-block" data-testid="ModalAddFile-fb-img-block">
                <span
                  class="span-type-files"
                  v-if="file.typefile != 'img'"
                  data-testid="ModalAddFile-span-type-files"
                >
                  .{{ file.typename }}
                </span>
                <div
                  class="imgShow-modal-div"
                  v-if="file.typefile == 'img'"
                  data-testid="ModalAddFile-imgShow-modal-div"
                >
                  <img
                    class="imgShow-modal"
                    :src="file.url"
                    alt=""
                    data-testid="ModalAddFile-imgShow-modal"
                  />
                </div>
              </div>
              <div
                class="main-fb-modal-block"
                data-testid="ModalAddFile-main-fb-modal-block"
              >
                <div data-testid="ModalAddFile-main-fb-modal-block-first-div">
                  <span>Файл: </span>
                  <div class="tooltip" data-testid="ModalAddFile-tooltip">
                    <input
                      type="text"
                      :placeholder="file.name"
                      :class="
                        returnZnachName(file.name) && !file.newVersion
                          ? 'succsess_border'
                          : 'del_border'
                      "
                      data-testid="ModalAddFile-input-file-name"
                    />
                    <span
                      class="tooltiptext"
                      v-if="returnNamesExist(file.name).length"
                      data-testid="ModalAddFile-tooltiptext"
                    >
                      <strong>Список похожих файлов: </strong>
                      <span
                        v-for="(name, inx) of returnNamesExist(file.name)"
                        :key="name"
                        data-testid="ModalAddFile-tooltip-name"
                        >{{ inx + 1 + ' . ' + name }}</span
                      >
                    </span>
                  </div>
                  <span>Тип:</span>
                  <select
                    class="select-small"
                    @change="
                      e =>
                        fileRead(
                          (e.target as HTMLInputElement).value,
                          'TypeDocument',
                          index
                        )
                    "
                    data-testid="ModalAddFile-select-documentType"
                  >
                    <option
                      data-testid="ModalAddFile-documentType-Default"
                      value=""
                    >
                      Изменить тип
                    </option>
                    <option
                      value="МД"
                      data-testid="ModalAddFile-documentType-Media"
                    >
                      Медиа (тип МД)
                    </option>
                    <option
                      value="КД"
                      data-testid="ModalAddFile-documentType-Construct"
                    >
                      Конструкторская документация (тип КД)
                    </option>
                    <option
                      value="ЧЖ"
                      data-testid="ModalAddFile-documentType-Drawings"
                    >
                      Чертежи (тип ЧЖ)
                    </option>
                    <option
                      value="СД"
                      data-testid="ModalAddFile-documentType-CoEmpty"
                    >
                      Сопутствующие документы (тип СД)
                    </option>
                    <option
                      value="DXF"
                      data-testid="ModalAddFile-documentType-DXF"
                    >
                      Резка листа (тип DXF)
                    </option>
                  </select>
                </div>
                <div data-testid="ModalAddFile-main-fb-modal-block-second-div">
                  <span>Переименовать: </span>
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
                    data-testid="ModalAddFile-input-rename-file"
                  />
                  <p
                    v-if="!returnZnachName(file.name)"
                    data-testid="ModalAddFile-p-new-version"
                  >
                    <label
                      for="newVersion"
                      class="newVersion_label"
                      data-testid="ModalAddFile-label-new-version"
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
                      data-testid="ModalAddFile-checkbox-new-version"
                    />
                  </p>
                </div>
                <p data-testid="ModalAddFile-p-version">
                  <span>Версия: </span>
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
                    data-testid="ModalAddFile-input-version"
                  />
                  <span>
                    <label
                      class="label"
                      for="base"
                      data-testid="ModalAddFile-label-base"
                    >
                      Главный:
                    </label>
                    <span>
                      <input
                        id="base"
                        type="checkbox"
                        @change="e => fileRead(!file.ava, 'ava', index)"
                        data-testid="ModalAddFile-checkbox-base"
                      />
                    </span>
                  </span>
                </p>
                <p
                  class="right-menu-p"
                  data-testid="ModalAddFile-p-description"
                >
                  <span>Примечание: </span>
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
                    data-testid="ModalAddFile-input-description"
                  />
                </p>
              </div>
            </div>
          </div>
        </div>
        <div
          class="container__out-btn-control"
          v-if="state.hasAcess"
          data-testid="ModalAddFile-container-out-btn-control"
        >
          <div
            class="btn-control out-btn-control"
            data-testid="ModalAddFile-btn-control-out-btn-control"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalAddFile-button-cancel"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              @click="addFiles('getfile')"
              v-if="props.typeGetFile == 'getfile'"
              data-testid="ModalAddFile-button-load-files"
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
              data-testid="ModalAddFile-button-load-all-files"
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
