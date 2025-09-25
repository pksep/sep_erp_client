<template>
  <div class="users-block" :class="blockClass" data-testid="UsersBlock">
    <div class="users-block__block" data-testid="UsersBlock-Block-1">
      <AvatarBlock
        :url="state.imageSrc"
        :alt="user.initial"
        :is-edit="isCreated || isEdit"
        @unmount-edit="unmountsEditAvatar"
      />

      <div class="users-block__header" data-testid="UsersBlock-Block-1-Header">
        <div
          class="users-block__head"
          data-testid="UsersBlock-Block-1-Header-Head"
        >
          <div
            v-if="isShow || !hasAccess"
            class="users-block__name"
            data-testid="UsersBlock-Block-1-Header-Head-Name"
          >
            {{ user.initial }}
          </div>

          <YInput
            v-if="(isCreated || isEdit) && hasAccess"
            v-model="user.initial"
            class="users-block__input minor"
            :class="errorClass.initial"
            placeholder="Введите ФИО"
            required
            :inputMessage="state.inputMessage"
            data-testid="UsersBlock-Block-1-Header-Head-input"
            @update:model-value="unmountsInputName"
          />

          <div
            v-if="!isCreated"
            class="users-block__online"
            data-testid="UsersBlock-Block-1-Header-Head-online"
          >
            Был в сети:
            {{ onlineDate }}
          </div>
        </div>

        <div
          class="users-block__attr"
          data-testid="UsersBlock-Block-1-Header-Attr"
        >
          <YButton
            type="outline"
            class="users-block__button"
            size="small"
            data-testid="UsersBlock-Block-1-Header-Attr-Button"
            @click="unmountsShowHistoryModal"
          >
            История изменений
          </YButton>

          <label
            class="users-block__label"
            data-testid="UsersBlock-Block-1-Header-Attr-Label"
          >
            <span
              class="users-block__label-text"
              data-testid="UsersBlock-Block-1-Header-Attr-Label-Text"
              >Удаленное подключение</span
            >

            <YCheckbox
              :disabled="
                !hasAccess || (!isEdit && !isCreated) || authUser.rolesId !== 1
              "
              v-model="user.remote_work"
              class="users-block__checkbox"
              data-testid="UsersBlock-Block-1-Header-Attr-Label-Checkbox"
            />
          </label>
        </div>
      </div>
    </div>

    <div class="users-block__block" data-testid="UsersBlock-Block-2">
      <StableContactInfo
        :user
        :is-show
        :is-edit
        :is-created
        :error-class
        :password-name
        :birthday
        :has-access
        :date-work-up
        :options-role
        :current-role="currentRole"
        :options-subdivision="optionsSubdivision"
        :current-subdivision="currentSubdivision"
        @unmount-change-role="unmountsChangeRole"
        @unmount-change-birthday="handleChangeBirthday"
        @unmount-change-date-work-up="handleChangedateWorkUp"
        @unmount-change-subdivision="unmountsChangeSubdivision"
      />

      <RequisitsContactInfo
        :user
        :is-show
        :is-edit
        :is-created
        :has-access
        @unmount-change-requisit-type="unmountsChangeRequisitType"
        @unmount-create-additional-info="unmountsCreateAdditionalInfo"
        @unmount-delete-additional-info="unmountsDeleteAdditionalInfo"
      />
    </div>

    <div
      class="users-block__block users-block__block_textarea"
      data-testid="UsersBlock-Block-3"
    >
      <div class="users-block__info" data-testid="UsersBlock-Block-3-Info">
        <div
          class="users-block__info-title"
          data-testid="UsersBlock-Block-3-Info-Title"
        >
          Примечание
        </div>

        <YTextarea
          :readonly="isShow || !hasAccess"
          v-model="user.primetch"
          type="minor"
          placeholder="Введите примечание"
          class="users-block__textarea"
          :class="errorClass.primetch"
          data-testid="UsersBlock-Block-3-Info-Textarea"
        />
      </div>

      <div class="users-block__info" data-testid="UsersBlock-Block-3-Info-2">
        <div
          class="users-block__info-title"
          data-testid="UsersBlock-Block-3-Info-2-title"
        >
          Характеристики
        </div>

        <YTextarea
          :readonly="isShow || !hasAccess"
          v-model="user.haracteristic"
          type="minor"
          placeholder="Введите характеристики"
          class="users-block__textarea"
          :class="errorClass.haracteristic"
          data-testid="UsersBlock-Block-3-Info-2-textarea"
        />
      </div>
    </div>

    <div
      v-if="state.files?.length || isEdit || isCreated"
      class="users-block__block"
      data-testid="UsersBlock-Block-4"
    >
      <div
        class="users-block__info-title"
        data-testid="UsersBlock-Block-4-Title"
      >
        Медиа файлы
      </div>

      <div class="users-block__flex" data-testid="UsersBlock-Block-4-Flex">
        <YSlider
          ref="slider"
          v-if="formatedFile.length"
          :items="filesPath"
          data-testid="UsersBlock-Block-4-Flex-Slide"
        />

        <div
          class="users-block__column"
          data-testid="UsersBlock-Block-4-Flex-column"
        >
          <UsersFileTable
            class="users-block__file-table"
            v-if="formatedFile.length"
            :files="formatedFile"
            :choosed-ids="choosedFileIds"
            data-testid="UsersBlock-Block-4-Flex-column-FileTable"
            @unmount-change="unmountsChangeChooseFiles"
            @unmount-click-name="unmountsClickFileRow"
          />

          <div
            v-if="isShowFilesButtons"
            class="users-block__buttons"
            data-testid="UsersBlock-Block-4-Flex-column-Buttons"
          >
            <YButton
              :disabled="!state.choosenFiles.length"
              class="users-block__button"
              size="small"
              data-testid="UsersBlock-Block-4-Flex-column-Buttons-Print"
              @click="printFiles"
            >
              <template #left-icon>
                <YIcon
                  class="users-block__icon"
                  :width="16"
                  :height="16"
                  name="printer"
                  data-testid="UsersBlock-Block-4-Flex-column-Buttons-Print-Icon"
                />
              </template>

              <template #default> Печать</template>
            </YButton>

            <YButton
              :disabled="!state.choosenFiles.length"
              v-if="(isEdit || isCreated) && hasAccess"
              class="users-block__button"
              size="small"
              data-testid="UsersBlock-Block-4-Flex-column-Buttons-Delete"
              @click="unmountsDeleteFiles"
            >
              <template #left-icon>
                <YIcon
                  class="users-block__icon"
                  :width="16"
                  :height="16"
                  name="trash"
                  data-testid="UsersBlock-Block-4-Flex-column-Buttons-Delete-Icon"
                />
              </template>

              <template #default> Удалить</template>
            </YButton>
          </div>

          <FileUpload
            v-if="(isEdit || isCreated) && hasAccess"
            multiple
            data-testid="UsersBlock-Block-4-Flex-column-FileUpload"
            @unmount-change="unmountsChooseFile"
          />

          <YButton
            v-if="(isCreated || isEdit) && hasAccess"
            class="users-block__button users-block__button_end"
            data-testid="UsersBlock-Block-4-Flex-column-AddFromBase"
            @click="unmountsShowFileBaseModal"
          >
            <template #left-icon>
              <YIcon
                class="users-block__icon"
                :width="16"
                :height="16"
                name="plus16"
                data-testid="UsersBlock-Block-4-Flex-column-AddFromBase-Icon"
              />
            </template>

            <template #default> Добавить из базы</template>
          </YButton>
        </div>
      </div>
    </div>

    <div
      v-if="!isCreated"
      class="users-block__block"
      data-testid="UsersBlock-Block-5"
    >
      <div
        class="users-block__info-title"
        data-testid="UsersBlock-Block-5-Title"
      >
        Объём выполненных работ
      </div>

      <YCalendar
        is-range
        :range="rangeDateJobs"
        class="users-block__calendar users-block__calendar_results"
        @change="handleChangeRange"
        data-testid="UsersBlock-Block-5-Calendar"
      />

      <UsersWorkTable
        :results="sortedMarkByDate"
        @unmount-scroll="unmountsScrollWorks"
        data-testid="UsersBlock-Block-5-WorkTable"
      />
    </div>

    <div
      v-if="isCreated || isEdit"
      class="users-block__bottom"
      data-testid="UsersBlock-Bottom"
    >
      <YButton
        type="outline"
        data-testid="UsersBlock-Bottom-Cancel"
        @click="rejectSave"
      >
        Отменить
      </YButton>

      <YButton data-testid="UsersBlock-Bottom-Save" @click="saveData">
        Сохранить
      </YButton>
    </div>

    <ModalAddFile
      v-if="state.isShowFileModal"
      :parametrs="state.loadedFiles"
      @unmount-close="unmountsModal"
      @unmount="unmountsAddedFile"
    />

    <ModalBaseFiles
      v-if="state.isShowFileBaseModal"
      :file-arr-modal="state.files"
      @unmount-close="unmountsModal"
      @unmount="unmountsChangeBaseFile"
    />

    <ModalCroppedAvatar
      :open="state.isShowCroppedAvatarModal"
      :image="state.imageFile"
      @unmount-close="unmountsModal"
      @unmount-save="unmountsCroppedImage"
    />

    <ModalHistoryAction
      v-if="!isCreated"
      :open="state.isShowHistoryModal"
      :name="[{ key: 'Сотрудник:', value: user.initial }]"
      :type="ActionEntityTypes.user"
      :entity-id="props?.user?.id || 0"
      @close="unmountsModal"
    />

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import FileUpload from '@/components/FileUpload/FileUpload';
import AvatarBlock from '@/components/Users/AvatarBlock.vue';
import {
  IUsersBlockEmit,
  IUsersBlockProps,
  IUsersFile
} from '@/components/Users/interfaces/interfaces';
import ModalAddFile from '@/components/Users/ModalAddFile.vue';
import ModalBaseFiles from '@/components/Users/ModalBaseFiles.vue';
import ModalCroppedAvatar from '@/components/Users/ModalCroppedAvatar.vue';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import UsersFileTable from '@/components/Users/UsersFileTable.vue';
import UsersWorkTable from '@/components/Users/UsersWorkTable.vue';
import { TMarkResultFetch } from '@/extensions/interface/interface';
import useCalendar from '@/extensions/use-calendar';
import useMarkTable from '@/extensions/use-mark-table';
import useUsersForm from '@/components/Users/extensions/use-users-form';
import { useRolesStore } from '@/stores/roles';
import Loader from '@/UI/Loader';
import { showMessage } from '@/utils';
import getDateFromNormal from '@/utils/date/get-date-from-normal';
import { getUTCDate } from '@/utils/date/get-utc-date';
import PATH_TO_SERVER from '@/utils/path';
import {
  ActionEntityTypes,
  EnumRequisitesUserType,
  ModelDocuments,
  ModelRole,
  photoPreloadUrl,
  RequisiteUserZodType
} from '@sep-erp-server/zod-shared';
import { debounce, isEqual } from 'lodash';
import printJS from 'print-js';
import { IRangeForDatePicker, OptionsObject, Slider } from 'sep-yui';
import { nextTick, reactive } from 'vue';
import { computed, onMounted, toRaw, useTemplateRef, watch } from 'vue';
import StableContactInfo from '@/components/Users/StableContactInfo.vue';
import RequisitsContactInfo from '@/components/Users/RequisitsContactInfo.vue';
import { useAuthStore } from '@/stores/auth';
import { EnumSubdivision } from '@sep-erp-server/zod-shared';
import { $tt } from '@/utils/translate';

defineOptions({
  name: 'UsersBlock'
});
const markTable = useMarkTable();
const useRoles = useRolesStore();
const authStore = useAuthStore();
const {
  user,
  errorClass,
  getResetForm,
  userErrors,
  getIsCorrectForm,
  resetErrors,
  checkName
} = useUsersForm();
const { sortedMarkByDate } = markTable;
const defaultDate: IRangeForDatePicker = {
  start: new Date(2021, 0, 1),
  end: new Date()
};
const { range: rangeDateJobs, handleChange: handleChangeRange } = useCalendar({
  defaultRange: defaultDate
});

const { date: birthday, handleChange: handleChangeBirthday } = useCalendar();

const { date: dateWorkUp, handleChange: handleChangedateWorkUp } =
  useCalendar();

const props = withDefaults(defineProps<IUsersBlockProps>(), {
  type: 'show'
});
const emit = defineEmits<IUsersBlockEmit>();

const hasAccess = computed(() => {
  return authStore.hasRoleAccess(
    'settings',
    'changeEverything',
    'employees',
    true
  );
});

const authUser = authStore.getAuth;

const computedMarkResultFetch = computed<TMarkResultFetch>(() => {
  const result: TMarkResultFetch = {
    dateRange: {
      start: new Date(2000, 0, 0).toString(),
      end: new Date().toString()
    },
    responsibleUserIds: [props.user.id]
  };

  const clonedRange = rangeDateJobs.value;

  if (clonedRange.start)
    result.dateRange.start = getUTCDate(clonedRange.start).toString();

  if (clonedRange.end)
    result.dateRange.end = getUTCDate(clonedRange.end).toString();

  return result;
});

const currentRole = computed<OptionsObject | null>(() => {
  const role = optionsRole.value.find(
    role => String(user.value.rolesId) === role.key
  );

  return role || null;
});

const currentSubdivision = computed<OptionsObject | null>(() => {
  const subdivision = optionsSubdivision.value.find(
    subdivision => String(user.value.subdivision) === subdivision.key
  );

  return subdivision || null;
});

const optionsSubdivision = computed<OptionsObject[]>(() => {
  const result = Object.values(EnumSubdivision).map(subdivision => ({
    key: subdivision.toString(),
    value: $tt(`userBlock.subdivision.${subdivision}`)
  }));

  result.unshift({
    key: 'null',
    value: 'Не выбрано'
  });

  return result;
});

const filesPath = computed(() => {
  if (state.files) {
    const result = state.files.map(file => ({
      path: PATH_TO_SERVER + '/' + file.path
    }));
    return result;
  }

  return [];
});
const formatedFile = computed<IUsersFile[]>(() =>
  state.files
    .map(file => ({
      id: file.id,
      name: file.name
    }))
    .filter(
      file =>
        !state.unstagesFiles.delete.map(value => value.id).includes(file.id)
    )
);

const isCreated = computed(() => props.type === 'create');
const isEdit = computed(() => props.type === 'edit');
const isShow = computed(() => props.type === 'show');
const onlineDate = computed(() => {
  if (user.value.last_online) {
    const date = new Date(Number(user.value.last_online));
    const formatedDate = date.toLocaleDateString('ru-RU');
    const time = date.toLocaleTimeString('ru-RU').slice(0, 5);
    return `${formatedDate} ${time}`;
  }

  return 'никогда';
});
const isShowFilesButtons = computed(() => state.files.length);

const optionsRole = computed<OptionsObject[]>(() => {
  let result: OptionsObject[] = [
    {
      key: 'null',
      value: 'Не выбрано'
    }
  ];
  result = result.concat(
    state.roles.map(role => ({
      key: role.id.toString(),
      value: role.name
    }))
  );

  return result;
});
const passwordName = computed(() => {
  if (isEdit.value) return 'Новый пароль';
  return 'Пароль';
});
const blockClass = computed(() => [
  {
    'users-block_show': isShow.value,
    'users-block_create': isCreated.value,
    'users-block_edit': isEdit.value
  }
]);

const choosedFileIds = computed(() => state.choosenFiles.map(file => file.id));

const state = reactive<{
  loader: boolean;
  files: ModelDocuments[];
  loadedFiles: File[];
  roles: ModelRole[];
  imageFile: File | null;
  imageSrc: string;
  unstagesFiles: {
    avatar: File | null;
    existing: ModelDocuments[];
    delete: ModelDocuments[];
  };
  inputMessage: string;
  choosenFiles: IUsersFile[];
  isShowFileModal: boolean;
  isShowFileBaseModal: boolean;
  isShowCroppedAvatarModal: boolean;
  isShowHistoryModal: boolean;
}>({
  loader: false,
  files: [],
  loadedFiles: [],
  roles: [],
  imageFile: null,
  imageSrc: props.user?.image || '',
  unstagesFiles: {
    avatar: null,
    existing: [],
    delete: []
  },
  inputMessage: 'Введите ФИО',
  choosenFiles: [],
  isShowFileModal: false,
  isShowCroppedAvatarModal: false,
  isShowFileBaseModal: false,
  isShowHistoryModal: false
});

const sliderRef = useTemplateRef<InstanceType<typeof Slider>>('slider');

const unmountsModal = (): void => {
  state.isShowFileModal = false;
  state.isShowFileBaseModal = false;
  state.isShowCroppedAvatarModal = false;
  state.isShowHistoryModal = false;
};

const unmountsShowFileModal = (): void => {
  state.isShowFileModal = true;
};

const unmountsShowFileBaseModal = (): void => {
  state.isShowFileBaseModal = true;
};

const unmountsShowHistoryModal = (): void => {
  state.isShowHistoryModal = true;
};

const unmountsEditAvatar = (file: File): void => {
  state.imageFile = file;
  state.isShowCroppedAvatarModal = true;
};

const unmountsScrollWorks = async (e: Event): Promise<void> => {
  await markTable.callPagination(e, computedMarkResultFetch.value);
};

const unmountsInputName = (value: string): void => {
  checkName();

  if (value.length) {
    state.inputMessage = 'ФИО';
    return;
  }

  if (userErrors.value.initial) {
    state.inputMessage = 'Обязательное поле';
    return;
  }

  state.inputMessage = 'Введите Фио';
};

const unmountsChooseFile = (files: FileList | null): void => {
  if (files) {
    const itemFiles: File[] = [];

    for (const file of files) {
      itemFiles.push(file);
    }
    state.loadedFiles = itemFiles;

    unmountsShowFileModal();
  }
};

const unmountsAddedFile = async (value: ModelDocuments[]): Promise<void> => {
  value.forEach(file => state.files.push(file));
};

const unmountsChangeChooseFiles = (ids: number[]): void => {
  setChoosedFiles(ids);
};

const unmountsChangeBaseFile = (value: ModelDocuments[]): void => {
  state.files = value;
};

const unmountsCreateAdditionalInfo = (): void => {
  user.value.requisites.push({
    title: {
      type: EnumRequisitesUserType.phone
    },
    value: ''
  });
};

const unmountsClickFileRow = (id: number): void => {
  if (sliderRef.value) sliderRef.value.setSlide(id);
};

const unmountsDeleteAdditionalInfo = (info: RequisiteUserZodType): void => {
  user.value.requisites = user.value.requisites.filter(value => value !== info);
};

const unmountsChangeRole = (id: string): void => {
  if (id !== 'null') {
    user.value.rolesId = Number(id);
  } else {
    user.value.rolesId = null;
  }
};

const unmountsChangeSubdivision = (subdivision: string): void => {
  if (subdivision !== 'null') {
    user.value.subdivision = subdivision;
  } else {
    user.value.subdivision = null;
  }
};

const unmountsChangeRequisitType = (
  requisiteObj: RequisiteUserZodType,
  type: EnumRequisitesUserType
): void => {
  requisiteObj.title.type = EnumRequisitesUserType[type];
};

const unmountsDeleteFiles = async (): Promise<void> => {
  if (state.choosenFiles) {
    const choosenIds = state.choosenFiles.map(file => file.id);
    state.unstagesFiles.delete.push(
      ...state.files.filter(file => choosenIds.includes(file.id))
    );

    state.files = state.files.filter(file => !choosenIds.includes(file.id));
  }

  state.choosenFiles.length = 0;
};

const unmountsCroppedImage = (file: File): void => {
  state.unstagesFiles.avatar = file;

  const url = URL.createObjectURL(file);
  state.imageSrc = url;
};

watch(rangeDateJobs, async () => {
  await loadMarks();
});

watch([() => props.type, () => props.user], async () => {
  const request: Promise<any>[] = [];
  if (props.user) {
    if (props.type !== 'create') {
      user.value = {
        birthday: props.user.birthday ?? null,
        dateUnWork: props.user.dateUnWork,
        dateWork: props.user.dateWork,
        haracteristic: props.user.haracteristic,
        initial: props.user.initial,
        last_online: props.user.last_online,
        login: props.user.login,
        primetch: props.user.primetch,
        remote_work: props.user.remote_work,
        rolesId: props.user.rolesId,
        tabel: props.user.tabel,
        subdivision: props.user.subdivision,
        image: null,
        requisites: structuredClone(toRaw(props.user.requisites)),
        newPassword: null
      };
      birthday.value = getDateFromNormal(props.user.birthday);
      dateWorkUp.value = getDateFromNormal(props.user.dateUnWork);
      state.files = [];
      nextTick(() => {
        state.files = props.user?.documents || [];
      });

      state.imageSrc = props.user.image;
      state.imageFile = null;

      if (isEqual(toRaw(rangeDateJobs.value), defaultDate)) {
        // Помещаем в массив, чтобы не задерживать обновление статичных данных
        request.push(loadMarks());
      } else {
        rangeDateJobs.value = defaultDate;
      }
    } else {
      setResetData();
    }
  } else {
    setResetData();
  }
  state.choosenFiles.length = 0;

  resetUnstageFile();
  await Promise.all(request);
});

watch(birthday, () => {
  if (birthday.value && !isNaN(birthday.value.getTime())) {
    user.value.birthday = birthday.value.toLocaleDateString();
  } else {
    user.value.birthday = '';
  }
});

watch(dateWorkUp, () => {
  if (dateWorkUp.value && !isNaN(dateWorkUp.value.getTime())) {
    user.value.dateUnWork = dateWorkUp.value.toLocaleDateString();
  } else {
    user.value.dateUnWork = '';
  }
});

const loadMarks = debounce(async () => {
  markTable.clearMarkResults();
  await markTable.updateData(computedMarkResultFetch.value);
}, 100);

const setStageData = (): void => {
  if (props.user) {
    user.value = {
      birthday: props.user.birthday,
      dateUnWork: props.user.dateUnWork,
      dateWork: props.user.dateWork,
      haracteristic: props.user.haracteristic,
      initial: props.user.initial,
      last_online: props.user.last_online,
      login: props.user.login,
      primetch: props.user.primetch,
      remote_work: props.user.remote_work,
      rolesId: props.user.rolesId,
      subdivision: props.user.subdivision,
      tabel: props.user.tabel,
      image: null,
      requisites: structuredClone(toRaw(props.user.requisites)),

      newPassword: null
    };

    birthday.value = getDateFromNormal(props.user.birthday);
    dateWorkUp.value = getDateFromNormal(props.user.dateUnWork);
    state.files = props.user?.documents || [];
    state.imageSrc = props.user.image;
    state.imageFile = null;
  }
  state.choosenFiles.length = 0;
};

const setResetData = (): void => {
  user.value = getResetForm();
  state.files = [];
  state.imageSrc = '';
  state.imageFile = null;
  state.choosenFiles.length = 0;
  birthday.value = null;
  dateWorkUp.value = null;

  rangeDateJobs.value = defaultDate;
};

const setChoosedFiles = (ids: number[]): void => {
  state.choosenFiles = state.files
    .map(file => ({ id: file.id, name: file.name }))
    .filter(file => ids.includes(file.id));
};

const resetUnstageFile = (): void => {
  state.unstagesFiles = {
    avatar: null,
    existing: [],
    delete: []
  };
};

const printFiles = async (): Promise<void> => {
  const choosenIds = state.choosenFiles.map(file => file.id);
  const printendFiles = state.files.filter(file =>
    choosenIds.includes(file.id)
  );

  if (!printendFiles.length) {
    showMessage('', 'Нет объектов для печати', 'w');
    return;
  }

  const imagesArray: string[] = [];
  const docsArray: string[] = [];
  const anotherFile: string[] = [];

  const checkFileExists = async (url: string): Promise<boolean> => {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      return response.ok; // Если 200 OK, значит файл доступен
    } catch {
      return false;
    }
  };

  const preloadPromises = printendFiles.map(async file => {
    return new Promise<void>(resolve => {
      photoPreloadUrl(
        { name: file.path },
        async res => {
          if (!res) return resolve();

          const fullPath = file.path.includes(PATH_TO_SERVER)
            ? file.path
            : `${PATH_TO_SERVER}${file.path}`;

          // Проверяем доступность файла перед добавлением
          if (!(await checkFileExists(fullPath))) {
            showMessage('', `Файл недоступен: ${fullPath.split('__')[0]}`, 'w');
            return resolve();
          }

          if (res.type === 'img') {
            imagesArray.push(fullPath);
          } else if (res.typename === 'pdf') {
            docsArray.push(fullPath);
          } else {
            anotherFile.push(fullPath);
          }

          resolve();
        },
        true
      );
    });
  });

  await Promise.all(preloadPromises.filter(Boolean)); // Дожидаемся завершения всех проверок
  showMessage('Файл не может быть распечатан', anotherFile.join(','), 'w');

  if (imagesArray.length) {
    await new Promise<void>(resolve => {
      printJS({
        printable: imagesArray,
        type: 'image',
        imageStyle: 'max-height: 95vh; margin-bottom: 10px;',
        onLoadingEnd: () => {
          resolve();
        }
      });
    });
  }

  if (docsArray.length) {
    printJS({
      printable: docsArray,
      type: 'pdf',
      imageStyle: 'max-height: 95vh; margin-bottom: 10px;'
    });
  }
};

const saveData = async () => {
  if (!(await getIsCorrectForm(props.type === 'create'))) {
    const errors = Object.values(userErrors.value).filter(error => error);

    const message = errors.join(',\n');

    showMessage('Данные заполнены не верно', message, 'w');
    return;
  }

  state.loader = true;

  const choosenIds = state.choosenFiles.map(file => file.id);
  const choosenDeleteFiles = state.files.filter(file =>
    choosenIds.includes(file.id)
  );

  const deletedIds = state.unstagesFiles.delete.map(file => file.id);
  const filebaseIds = state.files
    .map(file => file.id)
    .filter(id => !deletedIds.includes(id));

  emit('unmount-save', user.value, {
    filebase: filebaseIds,
    deleteFiles: choosenDeleteFiles,
    avatar: state.unstagesFiles.avatar
  });

  state.unstagesFiles = {
    delete: [],
    existing: [],
    avatar: null
  };
  state.loader = false;
};

const rejectSave = () => {
  state.unstagesFiles = {
    delete: [],
    existing: [],
    avatar: null
  };

  resetErrors();

  if (props.user && props.type !== 'create') {
    setStageData();
  } else {
    setResetData();
  }

  emit('unmount-cancel');
};

onMounted(async () => {
  state.roles = await useRoles.fetchRoles();
});
</script>

<style scoped>
.users-block,
.users-block__info,
.users-block__header,
.users-block__head,
.users-block__column {
  display: flex;
  flex-direction: column;
}

.users-block {
  gap: 20px;

  padding: 30px;

  background-color: var(--white);
}

.users-block__block {
  display: flex;
  gap: 20px;
  width: 987px;
}

.users-block__block:nth-child(2) {
  align-items: flex-start;
}

.users-block__block:nth-child(4),
.users-block__block:nth-child(5) {
  flex-direction: column;
  gap: 10px;
}

.users-block__block:nth-child(5) {
  gap: 15px;
}

.users-block__block_textarea {
  flex-wrap: wrap;
}

.users-block__info {
  flex: 1 1 0;

  gap: 10px;
}

.users-block__info-title {
  font-size: 18px;
}

:deep(fieldset.users-block__textarea textarea.input-yui-kit__input) {
  height: 127px;
  color: #181818;
}

:deep(
    fieldset.users-block__textarea
      textarea.input-yui-kit__input:read-only::placeholder
  ) {
  opacity: 0;
}

.users-block__bottom {
  position: sticky;
  bottom: 30px;
  margin-top: 10px;
  padding: 15px;
  z-index: 10;
  display: flex;
  justify-content: center;
  gap: 20px;

  background-color: var(--white);

  border-radius: 10px;

  box-shadow: 0 0 22px 0 rgba(0, 0, 0, 0.07);
}

.users-block__header {
  gap: 30px;
}
.users-block_create .users-block__header {
  gap: 20px;
}
.users-block__head {
  gap: 10px;
}

.users-block__name {
  color: var(--blue1);
  font-size: 20px;
  font-weight: 700;
}

.users-block__online {
  color: var(--grey6);
}

.users-block__input {
  width: 423px;
  margin: 0;
}

.users-block__flex {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.users-block__flex > * {
  max-width: 50%;
  flex: 1 1 45%;
}

@media (max-width: 1700px) {
  .users-block__flex {
    flex-direction: column;
  }

  .users-block__flex > * {
    max-width: none;
    flex: auto;
  }
}

.users-block__file-table {
  max-height: 260px;
}
.users-block__column {
  gap: 10px;
}

.users-block__label {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 10px;
}

.users-block__label:has(.users-block__checkbox:disabled) {
  cursor: default;
}

.users-block .users-block__checkbox {
  margin: 0;
  --size: 20px;
}

.users-block__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.users-block__attr {
  display: flex;
  gap: 20px;
}

.users-block__button {
  padding: 10.5px 13px;
  gap: 10px;
  height: 40px;
}

.users-block__attr .users-block__button {
  padding: 10.5px 31px;
}

.users-block__button_end {
  align-self: flex-end;
}

.users-block__icon {
  display: flex;
}

:deep(.users-block__calendar_small .date-picker-yui-kit__header-btn) {
  padding: 3px 10px;
}

:deep(
    .users-block__calendar_small
      .date-picker-yui-kit__header-btn
      .button-yui-kit
  ) {
  min-height: auto;
  padding: 0;
}

:deep(
    .users-block__calendar_small
      .date-picker-yui-kit__header-btn
      .button-yui-kit
      > svg
  ) {
  width: 24px;
  height: 24px;
  color: var(--black);
}
:deep(.users-block__calendar_results .button-yui-kit) {
  padding: 0;
  min-height: auto;
}

:deep(fieldset.input-yui-kit.users-block__row-input) {
  height: auto;
}

.users-block__block
  .user-contact-info
  :deep(fieldset.input-yui-kit input.input-yui-kit__input) {
  padding: 4.5px 30px 4.5px 14px;
}

.users-block__row-dropdown {
  position: relative;
  --width: 13.90750499vw;
}

.users-block__row-dropdown :deep(.icon-yui-kit) {
  flex-shrink: 0;
}

@media (min-width: 1921px) {
  .users-block__row-dropdown {
    --width: 15.75750499vw;
  }
}

.users-block__row-dropdown :deep(.select-list-yui-kit__list) {
  max-height: 160px;
}
.users-block__row-dropdown :deep(.dropdown-yui-kit__text) {
  padding: 7px 0;
}

.users-block__row-dropdown.select-list-yui-kit.error
  :deep(.select-list-yui-kit__current) {
  border: 1px solid var(--red6);
}
</style>
