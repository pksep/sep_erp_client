<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddIssue-LeftClose"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalAddIssue-RightContent">
      <div :style="hiddens" data-testid="ModalAddIssue-Content">
        <h3 v-if="props.editIssue" data-testid="ModalAddIssue-TaskTitle">
          Задача
          <span npo-copy data-testid="ModalAddIssue-TaskName">
            {{ props.editIssue.name }}
          </span>
        </h3>
        <h3 v-else data-testid="ModalAddIssue-NewTaskTitle">
          Новая задача № от {{ dataReturn() }}
        </h3>
        <h3 data-testid="ModalAddIssue-NoteTitle">Примечание</h3>
        <textarea
          v-model="state.description"
          data-testid="ModalAddIssue-Description"
        ></textarea>
        <div class="iform_block" data-testid="ModalAddIssue-InfoBlock">
          <h3 data-testid="ModalAddIssue-InfoTitle">Информация</h3>
          <p class="p_picter" data-testid="ModalAddIssue-DateUse">
            <span>Дата использования: </span>
            <DatePicterCustom
              v-if="state.dateUse"
              :key="state.dateUse"
              @unmount="changeDatePicter"
              :dateStart="state.dateUse"
              data-testid="ModalAddIssue-DatePicterCustom"
            />
          </p>
          <p data-testid="ModalAddIssue-NormTime">
            <span>Норма времени на выполнение: </span>
            <input
              type="text"
              v-model="state.normTime"
              :disabled="props.is_me == 'me'"
              data-testid="ModalAddIssue-NormTimeInput"
            />
            <span>ч.</span>
          </p>
          <p data-testid="ModalAddIssue-Source">
            <span>Источник: </span>
            <input
              type="text"
              :value="state.sourse?.login"
              data-testid="ModalAddIssue-SourceInput"
            />
          </p>
          <p data-testid="ModalAddIssue-Executor">
            <span>Исполнитель: </span>
            <span
              v-for="user in state.executorList"
              :key="user"
              class="select_span_href"
              :data-testid="`ModalAddIssue-ExecutorName${user.id}`"
              >{{ user.login }}</span
            >
            <button
              v-if="state.hasAcess && props.is_me != 'me'"
              class="btn-small btn-add"
              @click="selectUser('executor')"
              data-testid="ModalAddIssue-AddExecutorButton"
            >
              Добавить
            </button>
          </p>
          <p data-testid="ModalAddIssue-Controller">
            <span>Контролер: </span>
            <span
              v-for="user in state.controllerList"
              :key="user.id"
              class="select_span_href"
              :data-testid="`ModalAddIssue-ControllerName${user.id}`"
              >{{ user.login }}</span
            >
            <button
              v-if="state.hasAcess && props.is_me != 'me'"
              class="btn-small btn-add"
              @click="selectUser('controller')"
              data-testid="ModalAddIssue-AddControllerButton"
            >
              Добавить
            </button>
          </p>
          <p data-testid="ModalAddIssue-ControlTime">
            <span>Время на контроль: </span>
            <input
              type="text"
              v-model="state.srok_control"
              :disabled="props.is_me == 'me'"
              data-testid="ModalAddIssue-ControlTimeInput"
            />
            <span>дней(0-неопределено) </span>
          </p>
          <p data-testid="ModalAddIssue-Urgency">
            <span>Срочность: </span>
            <select
              class="select-small"
              v-model="state.srok"
              data-testid="ModalAddIssue-UrgencySelect"
            >
              <option
                v-for="(srok, inx) in state.srokList"
                :key="srok"
                :value="inx"
                :data-testid="`ModalAddIssue-UrgencyOption-${inx}`"
              >
                {{ srok }}
              </option>
            </select>
          </p>
          <p data-testid="ModalAddIssue-Status">
            <span>Статус: </span>
            <select
              class="select-small"
              v-model="state.status"
              data-testid="ModalAddIssue-StatusSelect"
            >
              <option
                v-for="(srok, inx) in state.statusList"
                :key="inx"
                :value="srok"
                :data-testid="`ModalAddIssue-StatusOption-${inx}`"
              >
                {{ srok }}
              </option>
            </select>
          </p>
        </div>
        <div data-testid="ModalAddIssue-Screenshot">
          <h3 data-testid="ModalAddIssue-ScreenshotTitle">Скриншот</h3>
          <div
            class="main_screen"
            data-testid="ModalAddIssue-ScreenshotContainer"
          >
            <div
              v-for="scren in state.docFilesPreload"
              :key="scren.id"
              :data-testid="`ModalAddIssue-ScreenshotImage${scren.id}`"
            >
              <img
                class="screen_size"
                :src="scren.url"
                alt="Изображение"
                :data-testid="`ModalAddIssue-ScreenshotImg${scren.id}`"
              />
            </div>
            <div
              :disabled="props.is_me == 'me'"
              data-testid="ModalAddIssue-ScreenshotAdd"
            >
              <label
                for="add_block"
                class="add_block screen_size"
                data-testid="ModalAddIssue-ScreenshotAddLabel"
                >+</label
              >
              <input
                id="add_block"
                @change="e => addDock(e)"
                type="file"
                accept="image/png, image/gif, image/jpeg"
                style="display: none"
                data-testid="ModalAddIssue-ScreenshotAddInput"
              />
            </div>
          </div>
        </div>
        <div class="prov_block" data-testid="ModalAddIssue-Binding">
          <h3 data-testid="ModalAddIssue-BindingTitle">Привязка</h3>
          <div class="izd_block" data-testid="ModalAddIssue-Products">
            <span>Изделия, СБ, детали:</span>
            <div
              v-for="izd in state.izdList"
              :key="izd.id"
              class="izd_block_two"
              :data-testid="`ModalAddIssue-Product${izd.id}`"
            >
              <span
                class="select_span_href"
                npo-copy
                :data-testid="`ModalAddIssue-ProductName${izd.id}`"
                >{{ izd.name }}</span
              >
              <span
                class="delete_span"
                @click="deleteIzd(izd)"
                :data-testid="`ModalAddIssue-DeleteProduct${izd.id}`"
              >
                <unicon
                  name="minus-square-full"
                  fill="red"
                  height="16"
                  width="16"
                  :data-testid="`ModalAddIssue-DeleteProductIcon${izd.id}`"
                />
              </span>
            </div>
            <button
              v-if="state.hasAcess && props.is_me != 'me'"
              class="btn-small btn-add"
              data-testid="ModalAddIssue-AddProductButton"
            >
              Добавить
            </button>
          </div>
          <div class="izd_block" data-testid="ModalAddIssue-Files">
            <span>Файлы:</span>
            <div
              v-for="file in state.fileArrModal"
              class="izd_block_two"
              @click="setDocs(file)"
              :key="file.id"
              :data-testid="`ModalAddIssue-File${file.id}`"
            >
              <span
                class="select_span_href"
                npo-copy
                :data-testid="`ModalAddIssue-FileName${file.id}`"
                >{{ file.name }}</span
              >
            </div>

            <!-- Просматриваем временные файлы -->
            <div
              v-if="state.secondDocuments.length"
              data-testid="ModalAddIssue-TemporaryFiles"
            >
              <div
                v-for="file in state.secondDocuments"
                class="izd_block_two"
                @click="setDocs(file)"
                :key="file.id"
                :data-testid="`ModalAddIssue-TemporaryFile${file.id}`"
              >
                <span
                  class="select_span_href"
                  npo-copy
                  :data-testid="`ModalAddIssue-TemporaryFileName${file.id}`"
                  >{{ file.name }}</span
                >
              </div>
            </div>
            <button
              class="btn-small btn-add"
              @click="openFileModal"
              v-if="state.hasAcess && props.is_me != 'me'"
              data-testid="ModalAddIssue-AddFileButton"
            >
              Добавить
            </button>
          </div>
          <p data-testid="ModalAddIssue-ShopNeeds">
            <span>Общецеховые нужды: </span>
            <input
              type="text"
              style="width: 20px"
              v-model="state.shopNeeds"
              :disabled="props.is_me == 'me'"
              data-testid="ModalAddIssue-ShopNeedsInput"
            />
          </p>
        </div>

        <div
          class="container__out-btn-control"
          data-testid="ModalAddIssue-ButtonControl"
        >
          <div
            class="btn-control out-btn-control"
            v-if="state.hasAcess"
            data-testid="ModalAddIssue-Buttons"
          >
            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalAddIssue-CancelButton"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              @click="addIssue"
              data-testid="ModalAddIssue-SubmitButton"
            >
              {{ props.editIssue ? 'Обновить' : 'Дать задачу' }}
            </button>
          </div>
        </div>

        <ModalUsersList
          v-if="state.showModalUser"
          :open-modal="state.showModalUser"
          @close="state.showModalUser = false"
          :users-list="state.usersList"
          @unmount="responseUserList"
          :data-testid="`ModalAddIssue-UsersList${state.keyModalUser}`"
        />
      </div>
    </div>
    <ModalBaseFiles
      v-if="state.showModalFile"
      :key="state.fileModalKey"
      :fileArrModal="state.fileArrModal"
      :data-testid="`ModalAddIssue-BaseFiles${state.fileModalKey}`"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.showFile"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`ModalAddIssue-OpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /issues Задачи
 * [DiscoveryConditions]:
 * Кликнул на "Дать задачу"
 */

import { random, isEmpty } from 'lodash';
import { useModal } from '@/extensions/use-modal';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import DatePicterCustom from '@/UI/DatePicter';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalUsersList from '@/components/Users/ModalListUser';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import { useAuthStore } from '@/stores/auth';
import { computed, onMounted, reactive } from 'vue';
import { useIssueStore } from '@/stores/issue';
import { IModalAddIssueProps } from '@/components/Issue/interfaces/interfaces';
import { dataFormat, photoPreloadUrl } from '@sep-erp-server/zod-shared';

const authStore = useAuthStore();
const issueStore = useIssueStore();
const props = withDefaults(defineProps<IModalAddIssueProps>(), {});
const emits = defineEmits(['unmount', 'test']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  keyModalUser: 0,

  usersList: [],
  typeUserList: '',

  fileArrModal: [],
  fileModalKey: random(10, 999),
  showModalFile: false,
  showModalUser: false,

  itemFiles: null,
  showFile: false,
  keyWhenModalGenerateFileOpen: random(10, 999),
  srokList: ['Срочно', 'Нормально', 'Отложено', 'На контроль'],
  docFilesPreload: [],
  docFiles: [],
  formData: new FormData(),
  showDatePicters: false,
  description: '',
  dateUse: '',
  normTime: '',
  sourse: null,
  srok: '0',
  srok_control: '',
  status: 'Новое',
  statusList: ['Новое', 'В работе', 'Просроченно', 'Выполнено'],
  controllerList: [],
  executorList: [],
  izdList: [],
  shopNeeds: '',
  id: null,
  name: '',
  secondDocuments: [],
  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() => authStore.hasRoleAccess('issue', 'changeEverything'))
});

const dataReturn = () => {
  return dataFormat();
};

const addIssue = async () => {
  destroyModalF();
  emits('unmount', 'test');

  state.formData.append('description', state.description);
  state.formData.append('dateUse', state.dateUse);
  state.formData.append('normTime', state.normTime);
  state.formData.append('sourse', JSON.stringify(state.sourse));
  state.formData.append('srok', state.srok);
  state.formData.append('status', state.status);
  state.formData.append('controllerList', JSON.stringify(state.controllerList));
  state.formData.append('executorList', JSON.stringify(state.executorList));
  state.formData.append('izdList', JSON.stringify(state.izdList));
  state.formData.append('shopNeeds', state.shopNeeds);
  state.formData.append('fileArrModal', JSON.stringify(state.fileArrModal));
  state.formData.append('srok_control', state.srok_control);

  if (props.editIssue) {
    state.formData.append('id', state.id);
    state.formData.append('name', state.name);
    if (state.getAuth && state.getAuth.id)
      await issueStore.updateIssue({
        data: state.formData,
        user_id: state.getAuth.id
      });
  } else {
    if (state.getAuth && state.getAuth.id)
      await issueStore.createIssue({
        data: state.formData,
        user_id: state.getAuth.id
      });
  }
};

const selectUser = type => {
  state.typeUserList = type;
  if (type == 'executor') state.usersList = state.executorList;
  if (type == 'controller') state.usersList = state.controllerList;

  state.showModalUser = true;
  state.keyModalUser = random(1, 999);
};

const responseUserList = addUser => {
  if (state.typeUserList == 'executor') state.executorList = addUser;
  if (state.typeUserList == 'controller') state.controllerList = addUser;
  state.keyModalUser = null;
};

const openFileModal = () => {
  state.fileModalKey = random(10, 999);
  state.showModalFile = true;
};

const deleteIzd = izd => {
  state.izdList = state.izdList.filter(z => z.name != izd.name);
};

const setDocs = dc => {
  state.itemFiles = dc;
  if (isEmpty(state.itemFiles)) return 0;
  state.showFile = true;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

const addDock = val => {
  if (!val?.target?.files) return null;

  [...val.target.files].forEach(f => {
    photoPreloadUrl(f, res => {
      state.docFilesPreload.push(res);
    });
    state.docFiles.push(f);
    state.formData.append('document', f);
  });
};

const changeDatePicter = val => {
  state.dateUse = val;
};

const updateVarilable = issue => {
  state.description = issue.description;
  state.controllerList = JSON.parse(issue.controllerList);
  state.izdList = JSON.parse(issue.izdList);
  state.dateUse = issue.dateUse;
  state.executorList = JSON.parse(issue.executorList);
  state.name = issue.name;
  state.id = issue.id;
  state.normTime = issue.normTime;
  state.shopNeeds = issue.shopNeeds;
  state.srok = issue.srok;
  state.sourse = JSON.parse(issue.sourse);
  state.status = issue.status;
  state.srok_control = issue.srok_control;

  if (issue.documents) {
    issue.documents.forEach(file => {
      state.secondDocuments.push(file);
      photoPreloadUrl(
        file,
        res => {
          if (res.type == 'img')
            state.docFilesPreload.push({
              url: PATH_TO_FILE_CDN + file.path,
              type: res.type
            });
        },
        true
      );
    });
  }
};

onMounted(async () => {
  if (state.getAuth && !props.editIssue) {
    state.dateUse = new Date().toLocaleDateString('ru-RU');
    state.sourse = { login: state.getAuth.login, id: state.getAuth.id };
  }
  if (props.editIssue) updateVarilable(props.editIssue);
});
</script>
<style scoped>
.p_picter {
  display: flex;
  align-items: center;
}
.izd_block {
  display: flex;
  flex-wrap: wrap;
  margin-top: 10px;
}
.izd_block_two {
  display: flex;
  align-items: flex-start;
}
.delete_span {
  padding: 0;
  margin: 0;
  margin-right: 2px;
}
.delete_span div {
  margin: 0px;
  padding: 0px;
}
textarea {
  height: 130px;
  width: 99%;
}
.iform_block *,
.prov_block * {
  margin-left: 5px;
}
.iform_block input {
  width: 90px;
}
.add_block {
  background-color: black;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 50px;
  cursor: pointer;
}
.add_block:hover {
  background-color: rgb(71, 71, 71);
}
.main_screen {
  display: flex;
  flex-wrap: wrap;
}
.screen_size {
  width: 50px;
  height: 50px;
  margin-right: 5px;
  margin-top: 5px;
}
</style>
