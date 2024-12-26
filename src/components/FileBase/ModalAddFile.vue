<template>
  <YModal
    :open="state.openModal"
    @close="emit('unmount')"
    class="basefile__modal"
  >
    <h3 class="basefile__modal-title">Добавление документа</h3>
    <section class="basefile__modal-section">
      <template v-for="(file, index) of state.arrItemsFile" :key="file">
        <div class="basefile__modal-file">
          <div class="basefile__modal-file__header">
            <h4>Файл {{ index + 1 }}</h4>
            <YButton type="ghost" size="small" @click="removeFile(index)">
              <YIcon name="delete-small" />
            </YButton>
          </div>
          <div class="basefile__modal-image">
            <span v-if="file.typefile != 'img'">.{{ file.typename }}</span>
            <template v-if="file.typefile == 'img'">
              <img :src="file.url" :alt="file.typename" />
            </template>
          </div>
          <div class="basefile__modal-inputs">
            <YTextarea placeholder="Введите примечание" class="initial" />
            <span class="basefile__modal-inputs__span">
              <label for="base" class="basefile__modal-inputs__label"
                >Главный:
              </label>
              <YCheckbox id="base" v-model="state.arrItemsFile[index].ava" />
            </span>
            <span class="basefile__modal-inputs__span">
              <label class="basefile__modal-inputs__label" for="file"
                >Файл:
              </label>
              <YInput
                id="file"
                type="text"
                placeholder="Введите наименование"
                class="initial"
                v-model="state.arrItemsFile[index].name"
              />
            </span>
            <span class="basefile__modal-inputs__span">
              <label for="type" class="basefile__modal-inputs__label"
                >Тип:</label
              >
              <YDropdown
                id="type"
                :options="Object.values(state.fileTypeMap)"
                @change="item => item"
                :default-option="state.dropdownDefaultValue"
              />
            </span>
            <span class="basefile__modal-inputs__span">
              <label for="version" class="basefile__modal-inputs__label"
                >Версия:
              </label>
              <YInputNumber
                id="version"
                class="initial"
                v-model="state.arrItemsFile[index].VersionDocument"
              />
            </span>
          </div>
        </div>
      </template>
    </section>
    <div class="basefile__modal-btns" v-if="state.hasAcess">
      <YButton @click="state.openModal = false" type="outline">
        Отменить
      </YButton>
      <YButton
        @click="
          async () => {
            await addFiles();
          }
        "
      >
        Загрузить все файлы
      </YButton>
    </div>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Перенесите сюда файлы или кликните для добавления с вашего компьютера'
 */

import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useFilesStore } from '@/stores/files';
import { IModalAddFileProps } from '@/components/FileBase/interfaces/interfaces';
import { FileType, photoPreloadUrl } from '@sep-erp-server/zod-shared';

const filesStore = useFilesStore();
const authStore = useAuthStore();

const emit = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalAddFileProps>(), {});

const state = reactive({
  fileTypeMap: {
    '': 'Изменить тип',
    [FileType.MD]: 'Медиа (тип МД)',
    [FileType.KD]: 'Конструкторская документация (тип КД)',
    [FileType.CHZ]: 'Чертежи (тип ЧЖ)',
    [FileType.DXF]: 'DXF',
    [FileType.SD]: 'Сопутствующие документы (тип СД)'
  },
  urlImg: '',
  imgShow: false,
  openModal: false,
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

    state.openModal = false;
    return 0;
  }

  const res = await filesStore.pushDocuments(formData);
  emit('unmount', {
    files: res,
    type: 'w',
    message: 'Файлы переданы на сервер для обработки'
  });
  state.openModal = false;
};

const removeFile = (index: number): void => {
  state.arrItemsFile.splice(index, 1);
  if (index == 0) state.openModal = false;
};

/*
const getFileType = (file): string =>
  file.name.slice(
    0,
    file.name.length -
      1 -
      file.name.split('.')[file.name.split('.').length - 1].length
  );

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
*/

onMounted(async () => {
  if (props.parametrs.type == 'create') {
    return 0;
  }
  state.openModal = true;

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
.basefile__modal {
  width: 50%;
  min-height: 100vh;
  overflow-y: scroll;
  overflow-x: hidden;
}

:deep(.modal-yui-kit__modal-content) {
  padding: 30px;
}

.basefile__modal-section {
  display: grid;
  min-height: calc(100vh - 190px);
  gap: 20px;
}

.basefile__modal-title {
  font-size: 20px;
  font-weight: bold;
  margin-top: 0;
  margin-bottom: 20px;
}

.basefile__modal-file__header {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  align-items: center;
  grid-area: a;
  h4 {
    color: var(--text-blue);
    font-size: 20px;
    margin: 0;
  }

  & .button-yui-kit {
    justify-self: end;
  }
}

.basefile__modal-file {
  display: grid;
  background: #f2f7ff;
  align-self: start;
  padding: 25px;
  border-radius: 15px;
  grid-template-columns: 50% 50%;
  column-gap: 20px;
  grid-template-areas:
    'a a'
    'b c';
}

.basefile__modal-image {
  display: grid;
  grid-area: b;
  border-radius: 15px;
  background-image: url('@/assets/img/transparent.png');
  place-items: center;
  & img {
    width: 100%;
    height: 80%;
  }
}

.basefile__modal-inputs {
  display: grid;
  grid-area: c;
  gap: 15px;
  & .basefile__modal-inputs__span {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    align-items: center;
    justify-items: start;
  }
  & .basefile__modal-inputs__label {
    margin: 0;
    font-size: 16px;
    font-weight: normal;
    color: var(--text-grey);
  }
}

.basefile__modal-btns {
  display: grid;
  place-content: center;
  align-self: end;
  grid-auto-flow: column;
  background: var(--white);
  box-shadow: 0px 0px 22px 0px #00000012;
  padding: 15px;
  gap: 20px;
}
</style>
