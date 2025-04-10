<template>
  <div class="users-block" :class="blockClass" data-testId="UsersBlock">
    <div class="users-block__block" data-testId="UsersBlock-Block-1">
      <AvatarBlock
        :url="imageSrc"
        :alt="user.initial"
        :is-edit="isCreated || isEdit"
        @unmount-edit="handleEditAvatar"
      />

      <div class="users-block__header" data-testId="UsersBlock-Block-1-Header">
        <div
          class="users-block__head"
          data-testId="UsersBlock-Block-1-Header-Head"
        >
          <div
            v-if="isShow"
            class="users-block__name"
            data-testId="UsersBlock-Block-1-Header-Head-Name"
          >
            {{ user.initial }}
          </div>

          <YInput
            v-if="isCreated || isEdit"
            v-model="user.initial"
            class="users-block__input minor"
            :class="errorClass.initial"
            placeholder="Введите ФИО"
            required
            :inputMessage="inputMessage"
            data-testId="UsersBlock-Block-1-Header-Head-input"
            @update:modelValue="handleInputName"
          />

          <div
            v-if="!isCreated"
            class="users-block__online"
            data-testId="UsersBlock-Block-1-Header-Head-online"
          >
            Был в сети:
            {{ onlineDate }}
          </div>
        </div>

        <div
          class="users-block__attr"
          data-testId="UsersBlock-Block-1-Header-Attr"
        >
          <YButton
            type="outline"
            class="users-block__button"
            data-testId="UsersBlock-Block-1-Header-Attr-Button"
            @click="showHistoryModal"
          >
            История изменений
          </YButton>

          <label
            class="users-block__label"
            data-testId="UsersBlock-Block-1-Header-Attr-Label"
          >
            <span
              class="users-block__label-text"
              data-testId="UsersBlock-Block-1-Header-Attr-Label-Text"
              >Удаленное подключение</span
            >

            <YCheckbox
              :disabled="!isCanRemote"
              v-model="user.remote_work"
              class="users-block__checkbox"
              data-testId="UsersBlock-Block-1-Header-Attr-Label-Checkbox"
            />
          </label>
        </div>
      </div>
    </div>

    <div class="users-block__block" data-testId="UsersBlock-Block-2">
      <UserContactInfo data-testId="UsersBlock-Block-2-ContactInfo">
        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-RowInfo"
          :can-edit="!isShow"
          :is-show-delete="false"
        >
          <template #title>Должность</template>

          <template #default>
            <template v-if="isShow">
              {{ currentRole?.value }}
            </template>

            <template v-else>
              <YDropdown
                class="minor users-block__row-dropdown"
                :options="optionsRole"
                :class="errorClass.rolesId"
                :default-option="currentRole?.value"
                data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-dropdown"
                @change="handleChangeRole"
              />
            </template>
          </template>
        </UserRowInfo>

        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-2"
          :can-edit="!isShow"
          :is-show-delete="false"
        >
          <template #title>Табельный номер</template>

          <template #default>
            <template v-if="isShow">
              {{ user.tabel }}
            </template>

            <template v-else>
              <YInput
                class="users-block__row-input minor"
                :class="errorClass.tabel"
                v-model="user.tabel"
                placeholder="Введите ТН"
                data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-2-Input"
              />
            </template>
          </template>
        </UserRowInfo>

        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-3"
          :can-edit="!isShow"
          :is-show-delete="false"
        >
          <template #title>Логин</template>

          <template #default>
            <template v-if="isShow">
              {{ user.login }}
            </template>

            <template v-else>
              <YInput
                class="users-block__row-input minor"
                :class="errorClass.login"
                v-model="user.login"
                placeholder="Введите логин"
                data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-3-input"
              />
            </template>
          </template>
        </UserRowInfo>

        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-4"
          :can-edit="!isShow"
          :is-show-delete="false"
        >
          <template #title>Дата приема на работу</template>

          <template #default>
            <template v-if="isShow">
              {{ user.dateWork }}
            </template>

            <template v-else>
              <YInput
                class="users-block__row-input minor"
                :class="errorClass.dateWork"
                placeholder="Введите дату"
                v-model="user.dateWork"
                data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-4-Input"
              />
            </template>
          </template>
        </UserRowInfo>

        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-5"
          :can-edit="!isShow"
          :is-show-delete="false"
        >
          <template #title>День рождения</template>

          <template #default>
            <template v-if="isShow">
              {{ user.birthday }}
            </template>

            <template v-else>
              <YCalendar
                :set-date="birthday"
                class="users-block__calendar users-block__calendar_small"
                data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-5-Calendar"
                @change="handleChangeBirthday"
              />
            </template>
          </template>
        </UserRowInfo>

        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-6"
          :can-edit="!isShow"
          :is-show-delete="false"
          v-if="!isShow"
        >
          <template #title>{{ passwordName }}</template>

          <template #default>
            <template v-if="isShow">
              {{ user.newPassword }}
            </template>

            <template v-else>
              <YInput
                class="users-block__row-input minor"
                :class="errorClass.newPassword"
                placeholder="Введите пароль"
                v-model="user.newPassword"
                data-testId="UsersBlock-Block-2-ContactInfo-RowInfo-6-input"
              />
            </template>
          </template>
        </UserRowInfo>
      </UserContactInfo>

      <UserContactInfo
        :can-create="isEdit || isCreated"
        data-testId="UsersBlock-Block-2-ContactInfo-2"
        @unmount-create="handleCreateAdditionalInfo"
      >
        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-2-RowInfo-1"
          :can-edit="!isShow"
        >
          <template #title>{{
            $tt(`staff.requisites`, user?.requisites?.[0]?.title.type)
          }}</template>

          <template #default>
            <template v-if="isShow">
              {{ user?.requisites?.[0]?.value }}
            </template>

            <template v-else>
              <YInput
                class="users-block__row-input minor"
                placeholder="Введите номер"
                v-model="user.requisites[0].value"
                data-testId="UsersBlock-Block-2-ContactInfo-2-RowInfo-1-Input"
              />
            </template>
          </template>
        </UserRowInfo>

        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-2-RowInfo-5"
          :can-edit="!isShow"
        >
          <template #title>{{
            $tt(`staff.requisites`, user?.requisites?.[4]?.title.type)
          }}</template>

          <template #default>
            <template v-if="isShow">
              {{ user?.requisites?.[4]?.value }}
            </template>

            <template v-else>
              <YInput
                class="users-block__row-input minor"
                placeholder="Введите адрес"
                v-model="user.requisites[4].value"
                data-testId="UsersBlock-Block-2-ContactInfo-2-RowInfo-5-Input"
              />
            </template>
          </template>
        </UserRowInfo>

        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-2-RowInfo-4"
          :can-edit="!isShow"
        >
          <template #title>{{
            $tt(`staff.requisites`, user?.requisites?.[3]?.title.type)
          }}</template>

          <template #default>
            <template v-if="isShow">
              {{ user?.requisites?.[3]?.value }}
            </template>

            <template v-else>
              <YInput
                class="users-block__row-input minor"
                placeholder="Введите адрес"
                v-model="user.requisites[3].value"
                data-testId="UsersBlock-Block-2-ContactInfo-2-RowInfo-4-Input"
              />
            </template>
          </template>
        </UserRowInfo>

        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-2-RowInfo-2"
          :can-edit="!isShow"
        >
          <template #title>{{
            $tt(`staff.requisites`, user?.requisites?.[1]?.title.type)
          }}</template>

          <template #default>
            <template v-if="isShow">
              {{ user?.requisites?.[1]?.value }}
            </template>

            <template v-else>
              <YInput
                class="users-block__row-input minor"
                placeholder="Введите почту"
                v-model="user.requisites[1].value"
                data-testId="UsersBlock-Block-2-ContactInfo-2-RowInfo-2-Input"
              />
            </template>
          </template>
        </UserRowInfo>

        <UserRowInfo
          data-testId="UsersBlock-Block-2-ContactInfo-2-RowInfo-3"
          :can-edit="!isShow"
          ref="userRowInfoRef"
        >
          <template #title>{{
            $tt(`staff.requisites`, user?.requisites?.[2]?.title.type)
          }}</template>

          <template #default>
            <template v-if="isShow">
              {{ user?.requisites?.[2]?.value }}
            </template>

            <template v-else>
              <YInput
                class="users-block__row-input minor"
                placeholder="Введите ник"
                v-model="user.requisites[2].value"
                data-testId="UsersBlock-Block-2-ContactInfo-2-RowInfo-3-Input"
              />
            </template>
          </template>
        </UserRowInfo>

        <UserRowInfo
          v-for="(info, idx) in optionalRequisited"
          :key="idx"
          can-delete
          type="additional"
          :can-edit="!isShow"
          :data-testId="`UsersBlock-Block-2-ContactInfo-2-RowInfo-${idx + 5}`"
          @unmount-delete="handleDeleteAdditionalInfo(info)"
        >
          <template #title>
            <template v-if="isShow">
              {{ $tt('staff.requisites', info.title.type) }}
            </template>

            <template v-else>
              <YDropdown
                class="users-block__row-dropdown users-block__row-dropdown_default users-block__row-dropdown_small"
                :options="optionsRequisits"
                :default-option="$tt('staff.requisites', info.title.type)"
                :data-testId="`UsersBlock-Block-2-ContactInfo-2-RowInfo-${idx + 5}-dropdown`"
                @change="type => handleChangeRequisitType(info, type)"
              />
            </template>
          </template>

          <template #default>
            <template v-if="isShow">
              {{ info.value }}
            </template>

            <template v-else>
              <YInput
                class="users-block__row-input minor"
                :placeholder="getPlaceholderType(info.title.type)"
                v-model="info.value"
                :data-testId="`UsersBlock-Block-2-ContactInfo-2-RowInfo-${idx + 5}-Input`"
              />
            </template>
          </template>
        </UserRowInfo>
      </UserContactInfo>
    </div>

    <div
      class="users-block__block users-block__block_textarea"
      data-testId="UsersBlock-Block-3"
    >
      <div class="users-block__info" data-testId="UsersBlock-Block-3-Info">
        <div
          class="users-block__info-title"
          data-testId="UsersBlock-Block-3-Info-Title"
        >
          Примечание
        </div>

        <YTextarea
          :readonly="isShow"
          v-model="user.primetch"
          type="minor"
          placeholder="Введите примечание"
          class="users-block__textarea"
          :class="errorClass.primetch"
          data-testId="UsersBlock-Block-3-Info-Textarea"
        />
      </div>

      <div class="users-block__info" data-testId="UsersBlock-Block-3-Info-2">
        <div
          class="users-block__info-title"
          data-testId="UsersBlock-Block-3-Info-2-title"
        >
          Характеристики
        </div>

        <YTextarea
          :readonly="isShow"
          v-model="user.haracteristic"
          type="minor"
          placeholder="Введите характеристики"
          class="users-block__textarea"
          :class="errorClass.haracteristic"
          data-testId="UsersBlock-Block-3-Info-2-textarea"
        />
      </div>
    </div>

    <div
      v-if="files?.length || isEdit || isCreated"
      class="users-block__block"
      data-testId="UsersBlock-Block-4"
    >
      <div
        class="users-block__info-title"
        data-testId="UsersBlock-Block-4-Title"
      >
        Медиа файлы
      </div>

      <div class="users-block__flex" data-testId="UsersBlock-Block-4-Flex">
        <YSlider
          ref="slider"
          v-if="formatedFile.length"
          :items="filesPath"
          data-testId="UsersBlock-Block-4-Flex-Slide"
        />

        <div
          class="users-block__column"
          data-testId="UsersBlock-Block-4-Flex-column"
        >
          <UsersFileTable
            class="users-block__file-table"
            v-if="formatedFile.length"
            :files="formatedFile"
            data-testId="UsersBlock-Block-4-Flex-column-FileTable"
            @unmount-change="handleChangeChooseFiles"
            @unmount-click-name="handleClickFileRow"
          />

          <div
            v-if="files.length"
            class="users-block__buttons"
            data-testId="UsersBlock-Block-4-Flex-column-Buttons"
          >
            <YButton
              :disabled="!choosenFiles.length"
              class="users-block__button small"
              data-testId="UsersBlock-Block-4-Flex-column-Buttons-Print"
              @click="printFiles"
            >
              <template #left-icon>
                <YIcon
                  class="users-block__icon"
                  :width="16"
                  :height="16"
                  name="printer"
                  data-testId="UsersBlock-Block-4-Flex-column-Buttons-Print-Icon"
                />
              </template>

              <template #default> Печать</template>
            </YButton>

            <YButton
              :disabled="!choosenFiles.length"
              v-if="isEdit || isCreated"
              class="users-block__button"
              data-testId="UsersBlock-Block-4-Flex-column-Buttons-Delete"
              @click="handleDeleteFiles"
            >
              <template #left-icon>
                <YIcon
                  class="users-block__icon"
                  :width="16"
                  :height="16"
                  name="trash"
                  data-testId="UsersBlock-Block-4-Flex-column-Buttons-Delete-Icon"
                />
              </template>

              <template #default> Удалить</template>
            </YButton>
          </div>

          <FileUpload
            v-if="isEdit || isCreated"
            multiple
            data-testId="UsersBlock-Block-4-Flex-column-FileUpload"
            @unmount-change="handleChooseFile"
          />

          <YButton
            v-if="isCreated || isEdit"
            class="users-block__button users-block__button_end"
            data-testId="UsersBlock-Block-4-Flex-column-AddFromBase"
            @click="showFileBaseModal"
          >
            <template #left-icon>
              <YIcon
                class="users-block__icon"
                :width="16"
                :height="16"
                name="plus16"
                data-testId="UsersBlock-Block-4-Flex-column-AddFromBase-Icon"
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
      data-testId="UsersBlock-Block-5"
    >
      <div
        class="users-block__info-title"
        data-testId="UsersBlock-Block-5-Title"
      >
        Объём выполненных работ
      </div>

      <YCalendar
        is-range
        :range="rangeDateJobs"
        class="users-block__calendar users-block__calendar_results"
        @change="handleChangeRange"
        data-testId="UsersBlock-Block-5-Calendar"
      />

      <UsersWorkTable
        :results="sortedMarkByDate"
        @unmount-scroll="handleScrollWorks"
        data-testId="UsersBlock-Block-5-WorkTable"
      />
    </div>

    <div
      v-if="isCreated || isEdit"
      class="users-block__bottom"
      data-testId="UsersBlock-Bottom"
    >
      <YButton
        type="outline"
        data-testId="UsersBlock-Bottom-Cancel"
        @click="rejectSave"
        >Отменить</YButton
      >

      <YButton data-testId="UsersBlock-Bottom-Save" @click="saveData"
        >Сохранить</YButton
      >
    </div>

    <ModalAddFile
      v-if="isShowFileModal"
      :parametrs="loadedFiles"
      @unmount-close="hideModal"
      @unmount="handleAddedFile"
    />

    <ModalBaseFiles
      v-if="isShowFileBaseModal"
      @unmount-close="hideModal"
      @unmount="handleChangeBaseFile"
    />

    <ModalCroppedAvatar
      v-if="isShowCroppedAvatarModal"
      :image="imageFile"
      @unmount-close="hideModal"
      @unmount-save="handleCroppedImage"
    />

    <ModalHistoryAction
      v-if="!isCreated && isShowHistoryModal"
      :open="isShowHistoryModal"
      :name="[{ key: 'Сотрудник:', value: user.initial }]"
      :type="ActionEntityTypes.user"
      :object-id="props?.user?.id || 0"
      @close="hideModal"
    />

    <Loader v-if="loader" />
  </div>
</template>

<script setup lang="ts">
import FileUpload from '@/components/FileUpload/FileUpload';
import AvatarBlock from '@/components/Users/AvatarBlock';
import {
  IUsersBlockEmit,
  IUsersBlockProps,
  IUsersFile
} from '@/components/Users/interfaces/interfaces';
import ModalAddFile from '@/components/Users/ModalAddFile';
import ModalBaseFiles from '@/components/Users/ModalBaseFiles';
import ModalCroppedAvatar from '@/components/Users/ModalCroppedAvatar';
import ModalHistoryAction from '@/components/Users/ModalHistoryAction';
import UserContactInfo from '@/components/Users/UserContactInfo';
import UserRowInfo from '@/components/Users/UserRowInfo';
import UsersFileTable from '@/components/Users/UsersFileTable';
import UsersWorkTable from '@/components/Users/UsersWorkTable';
import { TMarkResultFetch } from '@/extensions/interface/interface';
import useCalendar from '@/extensions/use-calendar';
import useMarkTable from '@/extensions/use-mark-table';
import useUsersForm from '@/extensions/users/use-users-form';
import { IFile } from '@/stores/interfaces/files';
import { useRolesStore } from '@/stores/roles';
import Loader from '@/UI/Loader';
import { showMessage } from '@/utils';
import changeStyleProperties from '@/utils/changeStyleProperties';
import getDateFromNormal from '@/utils/date/get-date-from-normal';
import getUTCDate from '@/utils/date/get-utc-date';
import PATH_TO_SERVER from '@/utils/path';
import {
  ActionEntityTypes,
  EnumRequisitesUserType,
  ModelRole,
  photoPreloadUrl,
  RequisiteUserZodType
} from '@sep-erp-server/zod-shared';
import printJS from 'print-js';
import { IRangeForDatePicker, OptionsObject, Slider } from 'sep-yui';
import {
  computed,
  getCurrentInstance,
  onMounted,
  ref,
  toRaw,
  useTemplateRef,
  watch
} from 'vue';

defineOptions({
  name: 'UsersBlock'
});
const markTable = useMarkTable();
const useRoles = useRolesStore();
const instance = getCurrentInstance();
const $tt = instance.appContext.config.globalProperties.$tt;
const {
  user,
  errorClass,
  getResetForm,
  userErrors,
  getIsCorrectForm,
  resetErrors,
  checkName
} = useUsersForm();
const defaultDate: IRangeForDatePicker = {
  start: new Date(2021, 0, 1),
  end: new Date()
};
const { range: rangeDateJobs, handleChange: handleChangeRange } = useCalendar({
  defaultRange: defaultDate
});
const { date: birthday, handleChange: handleChangeBirthday } = useCalendar();
const props = withDefaults(defineProps<IUsersBlockProps>(), {
  type: 'show'
});
const emit = defineEmits<IUsersBlockEmit>();

const loader = ref<boolean>(false);
const files = ref<IFile[]>([]);
const loadedFiles = ref<File[]>();
const roles = ref<ModelRole[]>([]);
const imageFile = ref<File | null>(null);
const imageSrc = ref<string>(props.user?.image || '');
const sliderRef = useTemplateRef<InstanceType<typeof Slider>>('slider');
const unstageFiles = ref<{
  avatar: File | null;
  default: File[];
  existing: IFile[];
  delete: IFile[];
  formData?: FormData;
}>({
  avatar: null,
  default: [],
  existing: [],
  delete: []
});
const inputMessage = ref<string>('Введите ФИО');
const optionsRole = computed<OptionsObject[]>(() => {
  let result: OptionsObject[] = [
    {
      key: 'null',
      value: 'Не выбрано'
    }
  ];
  result = result.concat(
    roles.value.map(role => ({
      key: role.id.toString(),
      value: role.name
    }))
  );

  return result;
});
const optionalRequisited = computed<RequisiteUserZodType[]>(() => {
  let result = [];
  if (user.value.requisites && user.value.requisites[5]) {
    result = user.value.requisites.slice(5);
  }

  return result;
});

const optionsRequisits = computed<OptionsObject[]>(() => {
  const result: OptionsObject[] = [];
  for (const [key, value] of Object.entries(EnumRequisitesUserType)) {
    if (key === 'other') continue;

    result.push({
      key,
      value: $tt('staff.requisites', value)
    });
  }

  const sortOrder: string[] = [
    EnumRequisitesUserType.phone,
    EnumRequisitesUserType.email,
    EnumRequisitesUserType.addres,
    EnumRequisitesUserType.adressProps,
    EnumRequisitesUserType.telegram,
    EnumRequisitesUserType.other
  ];

  result.sort(
    (a, b) =>
      sortOrder.indexOf(EnumRequisitesUserType[a.key]) -
      sortOrder.indexOf(EnumRequisitesUserType[b.key])
  );
  return result;
});
const formatedFile = computed<IUsersFile[]>(() =>
  files.value
    .map(file => ({
      id: file.id,
      name: file.name
    }))
    .concat(
      ...unstageFiles.value.default.map(file => ({
        id: file.lastModified,
        name: file.name
      }))
    )
    .concat(
      ...unstageFiles.value.existing.map(file => ({
        id: file.id,
        name: file.name
      }))
    )
    .filter(
      file =>
        !unstageFiles.value.delete.map(value => value.id).includes(file.id)
    )
);
const filesPath = computed(() => {
  if (files.value) {
    const result = files.value
      .map(file => ({
        path: PATH_TO_SERVER + '/' + file.path
      }))
      .concat(
        unstageFiles.value.default.map(file => ({
          path: URL.createObjectURL(file)
        }))
      );
    return result;
  }

  return [];
});
const currentRole = computed<OptionsObject | null>(() => {
  const role = optionsRole.value.find(
    role => String(user.value.rolesId) === role.key
  );

  return role || null;
});
const { sortedMarkByDate } = markTable;
const choosenFiles = ref<IUsersFile[]>([]);
const isShow = computed(() => props.type === 'show');
const isCreated = computed(() => props.type === 'create');
const isEdit = computed(() => props.type === 'edit');
const isCanRemote = computed(() => user.value.rolesId === 1 && !isShow.value);
const onlineDate = computed(() => {
  if (user.value.last_online) {
    const date = new Date(Number(user.value.last_online));
    const formatedDate = date.toLocaleDateString();
    const time = date.toLocaleTimeString().slice(0, 5);
    return `${formatedDate} ${time}`;
  }

  return 'никогда';
});
const blockClass = computed(() => [
  {
    'users-block_show': isShow.value,
    'users-block_create': isCreated.value,
    'users-block_edit': isEdit.value
  }
]);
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
const passwordName = computed(() => {
  if (isEdit.value) return 'Новый пароль';
  return 'Пароль';
});

const userRowInfoRef =
  useTemplateRef<InstanceType<typeof UserRowInfo>>('userRowInfoRef');

const isShowFileModal = ref<boolean>(false);
const isShowFileBaseModal = ref<boolean>(false);
const isShowCroppedAvatarModal = ref<boolean>(false);
const isShowHistoryModal = ref<boolean>(false);

watch(
  () => props.user,
  async () => {
    const request: Promise<any>[] = [];
    if (props.user) {
      rangeDateJobs.value = defaultDate;

      birthday.value = getDateFromNormal(props.user.birthday);

      files.value = props.user?.documents || [];

      imageSrc.value = props.user.image;
      imageFile.value = null;

      markTable.clearMarkResults();
      // Помещаем в массив, чтобы не задерживать обновление статичных данных
      request.push(markTable.updateData(computedMarkResultFetch.value));
    } else {
      user.value = getResetForm();
    }
    choosenFiles.value.length = 0;
    resetUnstageFile();

    await Promise.all(request);
  }
);

watch([() => props.type, () => props.user], () => {
  if (props.user) {
    if (props.type !== 'create') {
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
        tabel: props.user.tabel,
        image: null,
        requisites: structuredClone(toRaw(props.user.requisites)),
        newPassword: null
      };
      birthday.value = getDateFromNormal(props.user.birthday);
    } else {
      birthday.value = null;
      user.value = getResetForm();
    }
  }
});

watch(
  () => user.value.rolesId,
  () => {
    if (user.value.rolesId !== 1) {
      user.value.remote_work = false;
    }
  }
);

watch(birthday, () => {
  if (birthday.value && !isNaN(birthday.value.getTime())) {
    user.value.birthday = birthday.value.toLocaleDateString();
  } else {
    user.value.birthday = props.user.birthday || '';
  }
});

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
      tabel: props.user.tabel,
      image: null,
      requisites: structuredClone(toRaw(props.user.requisites)),

      newPassword: null
    };

    birthday.value = getDateFromNormal(props.user.birthday);
    files.value = props.user.documents;
    imageSrc.value = props.user.image;
    imageFile.value = null;
  }
  choosenFiles.value.length = 0;
};

const setResetData = (): void => {
  user.value = getResetForm();
  files.value = [];
  imageSrc.value = '';
  imageFile.value = null;
  choosenFiles.value.length = 0;

  rangeDateJobs.value = defaultDate;
};

const resetUnstageFile = (): void => {
  unstageFiles.value = {
    avatar: null,
    default: [],
    existing: [],
    delete: [],
    formData: undefined
  };
};

watch(rangeDateJobs, async () => {
  console.log(rangeDateJobs.value);

  markTable.clearMarkResults();
  await markTable.updateData(computedMarkResultFetch.value);
});

const hideModal = (): void => {
  isShowFileModal.value = false;
  isShowFileBaseModal.value = false;
  isShowCroppedAvatarModal.value = false;
  isShowHistoryModal.value = false;
};
const showFileModal = (): void => {
  isShowFileModal.value = true;
};

const showFileBaseModal = (): void => {
  isShowFileBaseModal.value = true;
};

const showHistoryModal = (): void => {
  isShowHistoryModal.value = true;
};

const handleEditAvatar = (file: File): void => {
  imageFile.value = file;
  isShowCroppedAvatarModal.value = true;
};

const handleScrollWorks = async (e: Event): Promise<void> => {
  await markTable.callPagination(e, computedMarkResultFetch.value);
};

const handleInputName = (value: string): void => {
  checkName();

  if (value.length) {
    inputMessage.value = 'ФИО';
    return;
  }

  if (userErrors.value.initial) {
    inputMessage.value = 'Обязательное поле';
    return;
  }

  inputMessage.value = 'Введите Фио';
};

const handleChooseFile = (files: FileList | null): void => {
  if (files) {
    const itemFiles: File[] = [];

    for (const file of files) {
      itemFiles.push(file);
    }
    loadedFiles.value = itemFiles;

    showFileModal();
  }
};

const handleAddedFile = async (value: FormData): Promise<void> => {
  if (unstageFiles.value.formData) {
    value.forEach((value, key) => {
      if (key === 'document') {
        unstageFiles.value.formData.append(key, value);
      }
    });

    const oldDocs = unstageFiles.value.formData.get('docs');
    const newDocs = value.get('docs');
    if (typeof oldDocs === 'string' && typeof newDocs === 'string') {
      const mergedDocs = JSON.stringify(
        JSON.parse(oldDocs).concat(JSON.parse(newDocs))
      );

      unstageFiles.value.formData.set('docs', mergedDocs);
    }
  } else {
    unstageFiles.value.formData = value;
  }
  value.forEach(data => {
    if (data instanceof File) {
      unstageFiles.value.default.push(data);
    }
  });
};

const handleChangeChooseFiles = (ids: number[]): void => {
  choosenFiles.value = files.value
    .map(file => ({ id: file.id, name: file.name }))
    .filter(file => ids.includes(file.id))
    .concat(
      ...unstageFiles.value.existing.filter(file => ids.includes(file.id))
    )
    .concat(
      ...unstageFiles.value.default.map(file => {
        const obj = structuredClone(file);
        return {
          id: obj.lastModified,
          name: obj.name
        };
      })
    );
};

const handleChangeBaseFile = (value: IFile[]): void => {
  unstageFiles.value.existing.push(...value);
};

const handleCreateAdditionalInfo = (): void => {
  user.value.requisites.push({
    title: {
      type: EnumRequisitesUserType.phone
    },
    value: ''
  });
};

const handleClickFileRow = (id: number): void => {
  if (sliderRef.value) sliderRef.value.setSlide(id);
};

const handleDeleteAdditionalInfo = (info: RequisiteUserZodType): void => {
  user.value.requisites = user.value.requisites.filter(value => value !== info);
};

const handleChangeRole = (id: string): void => {
  if (id !== 'null') {
    user.value.rolesId = Number(id);
  } else {
    user.value.rolesId = null;
  }
};

const handleChangeRequisitType = (
  requisiteObj: RequisiteUserZodType,
  type: EnumRequisitesUserType
): void => {
  requisiteObj.title.type = EnumRequisitesUserType[type];
};

const handleDeleteFiles = async (): Promise<void> => {
  if (choosenFiles.value) {
    const choosenIds = choosenFiles.value.map(file => file.id);
    unstageFiles.value.delete.push(
      ...files.value.filter(file => choosenIds.includes(file.id))
    );

    unstageFiles.value.default = unstageFiles.value.default.filter(
      file => !choosenIds.includes(file.lastModified)
    );

    unstageFiles.value.existing = unstageFiles.value.existing.filter(
      file => !choosenIds.includes(file.id)
    );
  }

  choosenFiles.value.length = 0;
};

const handleCroppedImage = (file: File): void => {
  unstageFiles.value.avatar = file;

  const url = URL.createObjectURL(file);
  imageSrc.value = url;
};

const getPlaceholderType = (type: EnumRequisitesUserType): string => {
  switch (type) {
    case EnumRequisitesUserType.phone:
      return 'Введите телефон';

    case EnumRequisitesUserType.addres:
      return 'Введите адрес';

    case EnumRequisitesUserType.adressProps:
      return 'Введите адрес';

    case EnumRequisitesUserType.email:
      return 'Введите почту';

    case EnumRequisitesUserType.telegram:
      return 'Введите ник';

    default:
      return 'Введите наименование';
  }
};

const printFiles = async (): Promise<void> => {
  const choosenIds = choosenFiles.value.map(file => file.id);
  const printendFiles = files.value.filter(file =>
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

  loader.value = true;

  const choosenIds = choosenFiles.value.map(file => file.id);
  const choosenDeleteFiles = files.value.filter(file =>
    choosenIds.includes(file.id)
  );

  const deletedIds = unstageFiles.value.delete.map(file => file.id);
  const filebaseIds = files.value
    .map(file => file.id)
    .concat(unstageFiles.value.existing.map(file => file.id))
    .filter(id => !deletedIds.includes(id));
  emit('unmount-save', user.value, {
    filebase: filebaseIds,
    deleteFiles: choosenDeleteFiles,
    saveFiles: unstageFiles.value.formData,
    avatar: unstageFiles.value.avatar
  });

  unstageFiles.value = {
    default: [],
    delete: [],
    existing: [],
    formData: undefined,
    avatar: null
  };
  loader.value = false;
};

const rejectSave = () => {
  unstageFiles.value = {
    default: [],
    delete: [],
    existing: [],
    formData: undefined,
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

const setDropDownWidth = (): void => {
  if (userRowInfoRef.value && userRowInfoRef.value.titleRef) {
    const widthTitle = userRowInfoRef.value.titleRef.clientWidth;

    changeStyleProperties({
      '--dropdown-width': widthTitle - 10.5 + 'px'
    });
  }
};

const resize = new ResizeObserver(() => {
  setDropDownWidth();
});

onMounted(async () => {
  roles.value = await useRoles.fetchRoles();
  setDropDownWidth();
  if (userRowInfoRef.value?.titleRef) {
    resize.observe(userRowInfoRef.value.titleRef);
  }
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
  font-size: 16px;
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
  z-index: 1;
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
  font-size: 16px;
  padding: 4.5px 30px 4.5px 14px;
}

.users-block__row-dropdown {
  position: relative;
  --width: 13.90750499vw;
}

.users-block__row-dropdown :deep(.icon-yui-kit) {
  flex-shrink: 0;
}
.users-block__row-dropdown.users-block__row-dropdown_small {
  --width: 100%;
}

.users-block__row-dropdown.users-block__row-dropdown_small
  :deep(.select-list-yui-kit__list) {
  width: 100%;
  max-width: var(--dropdown-width, 100%);
}

.users-block__row-dropdown.users-block__row-dropdown_small
  :deep(.select-list-yui-kit__current) {
  padding: 0 5px;
}

@media (min-width: 1921px) {
  .users-block__row-dropdown {
    --width: 15.75750499vw;
  }
}
.users-block__row-dropdown_default {
  font-weight: 400;
}

.users-block__row-dropdown :deep(.select-list-yui-kit__list) {
  max-height: 160px;
}
.users-block__row-dropdown :deep(.dropdown-yui-kit__text) {
  padding: 7px 0;
}

.users-block__row-dropdown_small :deep(.select-list-yui-kit__current) {
  min-height: 30px;
}

.users-block__row-dropdown_small :deep(.dropdown-yui-kit__text) {
  padding: 5px 0;
}

.users-block__row-dropdown.select-list-yui-kit.error
  :deep(.select-list-yui-kit__current) {
  border: 1px solid var(--red6);
}
</style>
