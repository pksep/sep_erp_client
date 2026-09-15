<template>
  <div
    class="users-block"
    data-testid="UsersBlock"
    :class="blockClass"
    :data-tour-id="props.dataTourId"
  >
    <div
      v-if="state.isFetchLoading || props.isLoading"
      class="users-block__fetch-state"
      data-testid="UsersBlock-FetchLoader"
    >
      <YLoader class="users-block__loader" />
    </div>
    <div
      v-else-if="state.isFetchError || props.isFetchError"
      class="users-block__fetch-state users-block__fetch-error"
      data-testid="UsersBlock-FetchError"
    >
      <div class="users-block__fetch-error-info">
        <YIcon
          class="users-block__fetch-error-icon"
          height="30"
          name="warning"
          width="30"
        />
        <div class="users-block__fetch-error-title">
          Данные пользователя не загрузились
        </div>
        <div class="users-block__fetch-error-text">
          Не удалось получить данные. Проверьте соединение с интернетом или
          попробуйте обновить страницу
        </div>
      </div>
      <YButton
        size="small"
        @click="handleRefreshUsersBlock"
        data-tour-id="UsersBlock-Button-ObnovitDannye-1"
      >
        <template #left-icon>
          <div class="users-block__fetch-error-button-icon">
            <YIcon name="rearrange" :height="16" :width="16" />
          </div>
        </template>
        <template #default> Обновить данные </template>
      </YButton>
    </div>
    <template v-else>
      <div class="users-block__block" data-testid="UsersBlock-Block-1">
        <AvatarBlock
          :alt="user.initial"
          :is-edit="isCreated || isEdit"
          :url="state.imageSrc"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-Avatar` : undefined
          "
          @unmount-edit="unmountsEditAvatar"
        />
        <div
          class="users-block__header"
          data-testid="UsersBlock-Block-1-Header"
        >
          <div
            class="users-block__head"
            data-testid="UsersBlock-Block-1-Header-Head"
          >
            <div
              v-if="isShow || !hasAccess"
              class="users-block__name"
              data-testid="UsersBlock-Block-1-Header-Head-Name"
              :data-tour-id="
                props.dataTourId ? `${props.dataTourId}-Name` : undefined
              "
            >
              {{ user.initial }}
            </div>
            <YInput
              v-if="(isCreated || isEdit) && hasAccess"
              v-model="user.initial"
              class="users-block__input minor"
              data-testid="UsersBlock-Block-1-Header-Head-input"
              :data-tour-id="
                props.dataTourId ? `${props.dataTourId}-Name` : undefined
              "
              placeholder="Введите ФИО"
              required
              :class="errorClass.initial"
              :inputMessage="state.inputMessage"
              @update:model-value="unmountsInputName"
              data-tour-id="UsersBlock-Field-VvediteFio-1"
            />
            <div
              v-if="!isCreated"
              class="users-block__online"
              data-testid="UsersBlock-Block-1-Header-Head-online"
              :data-tour-id="
                props.dataTourId ? `${props.dataTourId}-Online` : undefined
              "
            >
              Был в сети: {{ onlineDate }}
            </div>
          </div>
          <div
            class="users-block__attr"
            data-testid="UsersBlock-Block-1-Header-Attr"
          >
            <YButton
              class="users-block__button"
              data-testid="UsersBlock-Block-1-Header-Attr-Button"
              :data-tour-id="
                props.dataTourId
                  ? `${props.dataTourId}-HistoryButton`
                  : undefined
              "
              size="small"
              type="outline"
              @click="unmountsShowHistoryModal"
              data-tour-id="UsersBlock-Button-IstoriyaIzmenenii-2"
            >
              История изменений
            </YButton>
            <label
              class="users-block__label"
              data-testid="UsersBlock-Block-1-Header-Attr-Label"
              :data-tour-id="
                props.dataTourId ? `${props.dataTourId}-RemoteWork` : undefined
              "
            >
              <span
                class="users-block__label-text"
                data-testid="UsersBlock-Block-1-Header-Attr-Label-Text"
                >Удаленное подключение</span
              >
              <YCheckbox
                v-model="user.remote_work"
                class="users-block__checkbox"
                data-testid="UsersBlock-Block-1-Header-Attr-Label-Checkbox"
                :disabled="
                  !hasAccess ||
                  (!isEdit && !isCreated) ||
                  authUser.rolesId !== 1
                "
              />
            </label>
          </div>
        </div>
      </div>
      <div class="users-block__block" data-testid="UsersBlock-Block-2">
        <StableContactInfo
          class="users-block__block-info"
          :birthday
          :current-role="currentRole"
          :current-subdivision="currentSubdivision"
          :date-work-up
          :error-class
          :has-access
          :is-created
          :is-edit
          :is-show
          :options-role
          :options-subdivision="optionsSubdivision"
          :password-name
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-StableInfo` : undefined
          "
          :user
          @unmount-change-birthday="handleChangeBirthday"
          @unmount-change-date-work-up="handleChangedateWorkUp"
          @unmount-change-role="unmountsChangeRole"
          @unmount-change-subdivision="unmountsChangeSubdivision"
        />
        <RequisitsContactInfo
          class="users-block__block-info"
          :has-access
          :is-created
          :is-edit
          :is-show
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-Requisites` : undefined
          "
          :user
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
            :data-tour-id="
              props.dataTourId ? `${props.dataTourId}-NoteTitle` : undefined
            "
          >
            Примечание
          </div>
          <YTextarea
            v-model="user.primetch"
            class="users-block__textarea"
            data-testid="UsersBlock-Block-3-Info-Textarea"
            :data-tour-id="
              props.dataTourId ? `${props.dataTourId}-Note` : undefined
            "
            placeholder="Введите примечание"
            type="minor"
            :class="errorClass.primetch"
            :readonly="isShow || !hasAccess"
            data-tour-id="UsersBlock-Field-VveditePrimechanie-2"
          />
        </div>
        <div class="users-block__info" data-testid="UsersBlock-Block-3-Info-2">
          <div
            class="users-block__info-title"
            data-testid="UsersBlock-Block-3-Info-2-title"
            :data-tour-id="
              props.dataTourId
                ? `${props.dataTourId}-CharacteristicTitle`
                : undefined
            "
          >
            Характеристики
          </div>
          <YTextarea
            v-model="user.haracteristic"
            class="users-block__textarea"
            data-testid="UsersBlock-Block-3-Info-2-textarea"
            :data-tour-id="
              props.dataTourId
                ? `${props.dataTourId}-Characteristic`
                : undefined
            "
            placeholder="Введите характеристики"
            type="minor"
            :class="errorClass.haracteristic"
            :readonly="isShow || !hasAccess"
            data-tour-id="UsersBlock-Field-VvediteHarakteristiki-3"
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
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-MediaTitle` : undefined
          "
        >
          Медиа файлы
        </div>
        <AttachFileComponent
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-MediaFiles` : undefined
          "
          v-model="state.files"
          horizontal
          :editable="(isEdit || isCreated) && hasAccess"
        />
      </div>
      <div
        v-if="!isCreated"
        class="users-block__block"
        data-testid="UsersBlock-Block-5"
      >
        <div
          class="users-block__info-title"
          data-testid="UsersBlock-Block-5-Title"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-WorkVolumeTitle` : undefined
          "
        >
          Объём выполненных работ
        </div>
        <YCalendar
          class="users-block__calendar users-block__calendar_results"
          data-testid="UsersBlock-Block-5-Calendar"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-WorkCalendar` : undefined
          "
          is-range
          :range="rangeDateJobs"
          @change="handleChangeRange"
        />
        <UsersWorkTable
          data-testid="UsersBlock-Block-5-WorkTable"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-WorkTable` : undefined
          "
          :is-fetch-error="markTable.state.isFetchError"
          :is-loading="markTable.state.isLoading"
          :is-paginating="markTable.state.isPaginating"
          :results="sortedMarkByDate"
          @unmount-refresh="unmountRefreshWorks"
          @unmount-scroll="unmountsScrollWorks"
        />
      </div>
      <div
        v-if="isCreated || isEdit"
        class="users-block__bottom"
        data-testid="UsersBlock-Bottom"
      >
        <YButton
          data-testid="UsersBlock-Bottom-Cancel"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-CancelButton` : undefined
          "
          type="outline"
          @click="rejectSave"
          data-tour-id="UsersBlock-Button-Otmenit-3"
        >
          Отменить
        </YButton>
        <YButton
          data-testid="UsersBlock-Bottom-Save"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-SaveButton` : undefined
          "
          @click="saveData"
          data-tour-id="UsersBlock-Button-Sohranit-4"
        >
          Сохранить
        </YButton>
      </div>
      <ModalCroppedAvatar
        :image="state.imageFile"
        :open="state.isShowCroppedAvatarModal"
        @unmount-close="unmountsModal"
        @unmount-save="unmountsCroppedImage"
      />
      <ModalHistoryAction
        :entity-id="props?.user?.id || 0"
        :name="[{ key: 'Сотрудник:', value: user.initial }]"
        :open="state.isShowHistoryModal"
        :type="ActionEntityTypes.user"
        @unmount-close="unmountsModal"
      />
    </template>
  </div>
</template>
<script setup lang="ts">
import AvatarBlock from '@/components/Users/AvatarBlock.vue';import {  IUsersBlockEmit,  IUsersBlockProps,  IUsersFile} from '@/components/Users/interfaces/interfaces';import ModalCroppedAvatar from '@/components/Users/ModalCroppedAvatar.vue';import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';import UsersWorkTable from '@/components/Users/UsersWorkTable.vue';import { TMarkResultFetch } from '@/extensions/interface/interface';import useCalendar from '@/extensions/use-calendar';import useMarkTable from '@/extensions/use-mark-table';import useUsersForm from '@/components/Users/extensions/use-users-form';import { isAbortError, showMessage } from '@/utils';import getDateFromNormal from '@/utils/date/get-date-from-normal';import { getUTCDate } from '@/utils/date/get-utc-date';import {  ActionEntityTypes,  EnumRequisitesUserType,  ModelDocuments,  ModelRole,  RequisiteUserZodType} from '@pksep/zod-shared';import { debounce, isEqual } from 'lodash';import { IRangeForDatePicker, OptionsObject } from '@pksep/yui';import { nextTick, reactive } from 'vue';import { computed, onMounted, toRaw, watch } from 'vue';import StableContactInfo from '@/components/Users/StableContactInfo.vue';import RequisitsContactInfo from '@/components/Users/RequisitsContactInfo.vue';import { useAuthStore } from '@/stores/auth';import { EnumSubdivision } from '@pksep/zod-shared';import { $tt } from '@/utils/translate';import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';import { isClientError } from '@pksep/reqi';import useRolesApi from '@/api/roles';defineOptions({  name: 'UsersBlock'});const markTable = useMarkTable();const { fetchRoles } = useRolesApi();const authStore = useAuthStore();const {  user,  errorClass,  getResetForm,  userErrors,  getIsCorrectForm,  resetErrors,  checkName} = useUsersForm();const { sortedMarkByDate } = markTable;const defaultDate: IRangeForDatePicker = {  start: new Date(2021, 0, 1),  end: new Date()};const { range: rangeDateJobs, handleChange: handleChangeRange } = useCalendar({  defaultRange: defaultDate});const { date: birthday, handleChange: handleChangeBirthday } = useCalendar();const { date: dateWorkUp, handleChange: handleChangedateWorkUp } =  useCalendar();const props = withDefaults(defineProps<IUsersBlockProps>(), {  type: 'show',  isLoading: false,  isFetchError: false});const emit = defineEmits<IUsersBlockEmit>();const hasAccess = computed(() => {  return authStore.hasRoleAccess(    'settings',    'changeEverything',    'employees',    true  );});const authUser = authStore.getAuth;const computedMarkResultFetch = computed<TMarkResultFetch>(() => {  const result: TMarkResultFetch = {    dateRange: {      start: new Date(2000, 0, 0).toString(),      end: new Date().toString()    },    responsibleUserIds: [props.user.id]  };  const clonedRange = rangeDateJobs.value;  if (clonedRange.start)    result.dateRange.start = getUTCDate(clonedRange.start).toString();  if (clonedRange.end)    result.dateRange.end = getUTCDate(clonedRange.end).toString();  return result;});const currentRole = computed<OptionsObject | null>(() => {  const role = optionsRole.value.find(    role => String(user.value.rolesId) === role.key  );  return role || null;});const currentSubdivision = computed<OptionsObject | null>(() => {  const subdivision = optionsSubdivision.value.find(    subdivision => String(user.value.subdivision) === subdivision.key  );  return subdivision || null;});const optionsSubdivision = computed<OptionsObject[]>(() => {  const result = Object.values(EnumSubdivision).map(subdivision => ({    key: subdivision.toString(),    value: $tt(`userBlock.subdivision.${subdivision}`)  }));  result.unshift({    key: 'null',    value: 'Не выбрано'  });  return result;});const isCreated = computed(() => props.type === 'create');const isEdit = computed(() => props.type === 'edit');const isShow = computed(() => props.type === 'show');const onlineDate = computed(() => {  if (user.value.last_online) {    const date = new Date(Number(user.value.last_online));    const formatedDate = date.toLocaleDateString('ru-RU');    const time = date.toLocaleTimeString('ru-RU').slice(0, 5);    return `${formatedDate} ${time}`;  }  return 'никогда';});const optionsRole = computed<OptionsObject[]>(() => {  let result: OptionsObject[] = [    {      key: 'null',      value: 'Не выбрано'    }  ];  result = result.concat(    state.roles.map(role => ({      key: role.id.toString(),      value: role.name    }))  );  return result;});const passwordName = computed(() => {  if (isEdit.value) return 'Новый пароль';  return 'Пароль';});const blockClass = computed(() => [  {    'users-block_show': isShow.value,    'users-block_create': isCreated.value,    'users-block_edit': isEdit.value  }]);const state = reactive<{  loader: boolean;  isFetchLoading: boolean;  isFetchError: boolean;  files: ModelDocuments[];  roles: ModelRole[];  imageFile: File | null;  imageSrc: string;  unstagesFiles: {    avatar: File | null;    existing: ModelDocuments[];    delete: ModelDocuments[];  };  inputMessage: string;  choosenFiles: IUsersFile[];  isShowFileBaseModal: boolean;  isShowCroppedAvatarModal: boolean;  isShowHistoryModal: boolean;}>({  loader: false,  isFetchLoading: false,  isFetchError: false,  files: [],  roles: [],  imageFile: null,  imageSrc: props.user?.image || '',  unstagesFiles: {    avatar: null,    existing: [],    delete: []  },  inputMessage: 'Введите ФИО',  choosenFiles: [],  isShowCroppedAvatarModal: false,  isShowFileBaseModal: false,  isShowHistoryModal: false});const unmountsModal = (): void => {  state.isShowFileBaseModal = false;  state.isShowCroppedAvatarModal = false;  state.isShowHistoryModal = false;};const unmountsShowHistoryModal = (): void => {  state.isShowHistoryModal = true;};const unmountsEditAvatar = (file: File): void => {  state.imageFile = file;  state.isShowCroppedAvatarModal = true;};const unmountsScrollWorks = async (e: Event): Promise<void> => {  await markTable.callPagination(e, computedMarkResultFetch.value);};/** * Повторяет ошибочный запрос таблицы выполненных работ текущего сотрудника. */const unmountRefreshWorks = async (): Promise<void> => {  // Используем сохраненную страницу и актуальный диапазон дат.  await markTable.unmountRefresh(computedMarkResultFetch.value);};const unmountsInputName = (value: string): void => {  checkName();  if (value.length) {    state.inputMessage = 'ФИО';    return;  }  if (userErrors.value.initial) {    state.inputMessage = 'Обязательное поле';    return;  }  state.inputMessage = 'Введите Фио';};const unmountsCreateAdditionalInfo = (): void => {  user.value.requisites.push({    title: {      type: EnumRequisitesUserType.phone    },    value: ''  });};const unmountsDeleteAdditionalInfo = (info: RequisiteUserZodType): void => {  user.value.requisites = user.value.requisites.filter(value => value !== info);};const unmountsChangeRole = (id: string): void => {  if (id !== 'null') {    user.value.rolesId = Number(id);  } else {    user.value.rolesId = null;  }};const unmountsChangeSubdivision = (subdivision: string): void => {  if (subdivision !== 'null') {    user.value.subdivision = subdivision;  } else {    user.value.subdivision = null;  }};const unmountsChangeRequisitType = (  requisiteObj: RequisiteUserZodType,  type: EnumRequisitesUserType): void => {  requisiteObj.title.type = EnumRequisitesUserType[type];};const unmountsCroppedImage = (file: File): void => {  state.unstagesFiles.avatar = file;  const url = URL.createObjectURL(file);  state.imageSrc = url;};watch(rangeDateJobs, async () => {  await loadMarks();});watch([() => props.type, () => props.user], async () => {  const request: Promise<any>[] = [];  if (props.user) {    if (props.type !== 'create') {      user.value = {        birthday: props.user.birthday ?? null,        dateUnWork: props.user.dateUnWork,        dateWork: props.user.dateWork,        haracteristic: props.user.haracteristic,        initial: props.user.initial,        last_online: props.user.last_online,        login: props.user.login,        primetch: props.user.primetch,        remote_work: props.user.remote_work,        rolesId: props.user.rolesId,        tabel: props.user.tabel,        subdivision: props.user.subdivision,        image: null,        requisites: structuredClone(toRaw(props.user.requisites)),        newPassword: null      };      birthday.value = getDateFromNormal(props.user.birthday);      dateWorkUp.value = getDateFromNormal(props.user.dateUnWork);      state.files = [];      nextTick(() => {        state.files = props.user?.documents || [];      });      state.imageSrc = props.user.image;      state.imageFile = null;      if (isEqual(toRaw(rangeDateJobs.value), defaultDate)) {        // Помещаем в массив, чтобы не задерживать обновление статичных данных        request.push(loadMarks());      } else {        rangeDateJobs.value = defaultDate;      }    } else {      setResetData();    }  } else {    setResetData();  }  state.choosenFiles.length = 0;  resetUnstageFile();  await Promise.all(request);});watch(birthday, () => {  if (birthday.value && !isNaN(birthday.value.getTime())) {    user.value.birthday = birthday.value.toLocaleDateString();  } else {    user.value.birthday = '';  }});watch(dateWorkUp, () => {  if (dateWorkUp.value && !isNaN(dateWorkUp.value.getTime())) {    user.value.dateUnWork = dateWorkUp.value.toLocaleDateString();  } else {    user.value.dateUnWork = '';  }});const loadMarks = debounce(async () => {  // Возвращаемся к первой странице, сохраняя строки до успешного ответа.  markTable.page.value = 0;  await markTable.updateDataWithSkeleton(computedMarkResultFetch.value);}, 100);const setStageData = (): void => {  if (props.user) {    user.value = {      birthday: props.user.birthday,      dateUnWork: props.user.dateUnWork,      dateWork: props.user.dateWork,      haracteristic: props.user.haracteristic,      initial: props.user.initial,      last_online: props.user.last_online,      login: props.user.login,      primetch: props.user.primetch,      remote_work: props.user.remote_work,      rolesId: props.user.rolesId,      subdivision: props.user.subdivision,      tabel: props.user.tabel,      image: null,      requisites: structuredClone(toRaw(props.user.requisites)),      newPassword: null    };    birthday.value = getDateFromNormal(props.user.birthday);    dateWorkUp.value = getDateFromNormal(props.user.dateUnWork);    state.files = props.user?.documents || [];    state.imageSrc = props.user.image;    state.imageFile = null;  }  state.choosenFiles.length = 0;};const setResetData = (): void => {  user.value = getResetForm();  state.files = [];  state.imageSrc = '';  state.imageFile = null;  state.choosenFiles.length = 0;  birthday.value = null;  dateWorkUp.value = null;  rangeDateJobs.value = defaultDate;};const resetUnstageFile = (): void => {  state.unstagesFiles = {    avatar: null,    existing: [],    delete: []  };};const saveData = async () => {  if (!(await getIsCorrectForm(props.type === 'create'))) {    const errors = Object.values(userErrors.value).filter(error => error);    const message = errors.join(',\n');    showMessage('Данные заполнены не верно', message, 'w');    return;  }  state.loader = true;  const choosenIds = state.choosenFiles.map(file => file.id);  const choosenDeleteFiles = state.files.filter(file =>    choosenIds.includes(file.id)  );  const deletedIds = state.unstagesFiles.delete.map(file => file.id);  const filebaseIds = state.files    .map(file => file.id)    .filter(id => !deletedIds.includes(id));  emit('unmount-save', user.value, {    filebase: filebaseIds,    deleteFiles: choosenDeleteFiles,    avatar: state.unstagesFiles.avatar  });  state.unstagesFiles = {    delete: [],    existing: [],    avatar: null  };  state.loader = false;};const rejectSave = () => {  state.unstagesFiles = {    delete: [],    existing: [],    avatar: null  };  resetErrors();  if (props.user && props.type !== 'create') {    setStageData();  } else {    setResetData();  }  emit('unmount-cancel');};/** Загружает основные данные блока пользователя и инициализирует форму. */const loadUsersBlockData = async (): Promise<void> => {  // Сохраняем последний успешно загруженный список для восстановления при ошибке.  const previousRoles = state.roles;  // Скрываем предыдущую ошибку перед повторной попыткой.  state.isFetchError = false;  // Заменяем содержимое блока состоянием загрузки основного запроса.  state.isFetchLoading = true;  try {    // Загружаем роли, необходимые для отображения и редактирования пользователя.    const roles = await fetchRoles();    if (!roles) {      // Пустой ответ считаем ошибкой загрузки основных данных.      state.roles = previousRoles;      state.isFetchError = true;      return;    }    // Сохраняем актуальные роли и инициализируем данные формы пользователя.    state.roles = roles;    setStageData();  } catch (error) {    // Восстанавливаем последние успешно загруженные роли.    state.roles = previousRoles;    // Отменённый запрос не отображаем как ошибку интерфейса.    if (isAbortError(error)) return;    // Ошибка основного запроса заменяет весь контент блока сообщением.    state.isFetchError = true;    if (isClientError(error)) {      // Показываем дополнительное сообщение только для клиентской ошибки.      showMessage('', error.message, 'e');      return;    }    // Неизвестную ошибку передаём глобальному обработчику приложения.    throw error;  } finally {    // Завершаем состояние загрузки при любом результате запроса.    state.isFetchLoading = false;  }};/** Повторно загружает локальные данные и запрашивает обновление у страницы. */const handleRefreshUsersBlock = async (): Promise<void> => {  // Уведомляем родительскую страницу о необходимости обновить пользователя.  emit('unmount-refresh');  // Повторяем основной локальный запрос, управляющий экраном ошибки блока.  await loadUsersBlockData();};onMounted(async () => {  // Выполняем основной запрос через общий обработчик с поддержкой refresh.  await loadUsersBlockData();});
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
  background-color: var(--surface-overlay);
}
.users-block__fetch-state {
  display: flex;
  flex: 1;
  min-height: calc(100vh - 140px);
  justify-content: center;
  align-items: center;
}
.users-block__fetch-error {
  flex-direction: column;
  text-align: center;
  gap: 20px;
}
.users-block__fetch-error-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}
.users-block__fetch-error-icon {
  color: var(--status-error, #ff6868);
}
.users-block__fetch-error-title {
  font-size: 16px;
  font-weight: 700;
}
.users-block__fetch-error-text {
  color: var(--text-disabled, #b8b8b8);
}
.users-block__fetch-error-button-icon {
  display: flex;
  justify-content: center;
}
.users-block__block {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}
.users-block__block-info {
  flex: 1 1 350px;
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
  background-color: var(--surface-overlay);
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
  color: var(--text-brand);
  font-size: 20px;
  font-weight: 700;
}
.users-block__online {
  color: var(--text-disabled);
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
  color: var(--text-primary);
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
  border: 1px solid var(--status-errorDark);
}
</style>
<template>
  <div class="users-block" data-testid="UsersBlock" :class="blockClass">
    <div
      v-if="props.isLoading"
      class="users-block__fetch-state"
      data-testid="UsersBlock-FetchLoader"
    >
      <YLoader class="users-block__loader" />
    </div>
    <div
      v-else-if="props.isFetchError"
      class="users-block__fetch-state users-block__fetch-error"
      data-testid="UsersBlock-FetchError"
    >
      <div class="users-block__fetch-error-info">
        <YIcon
          class="users-block__fetch-error-icon"
          height="30"
          name="warning"
          width="30"
        />
        <div class="users-block__fetch-error-title">
          Данные пользователя не загрузились
        </div>
        <div class="users-block__fetch-error-text">
          Не удалось получить данные. Проверьте соединение с интернетом или
          попробуйте обновить страницу
        </div>
      </div>
      <YButton size="small" @click="handleRefreshUsersBlock">
        <template #left-icon>
          <div class="users-block__fetch-error-button-icon">
            <YIcon name="rearrange" :height="16" :width="16" />
          </div>
        </template>
        <template #default> Обновить данные </template>
      </YButton>
    </div>
    <template v-else>
      <div class="users-block__block" data-testid="UsersBlock-Block-1">
        <AvatarBlock
          :alt="user.initial"
          :edit-permission="avatarEditPermission"
          :is-edit="isCreated || isEdit"
          :url="state.imageSrc"
          @unmount-edit="unmountsEditAvatar"
        />
        <div
          class="users-block__header"
          data-testid="UsersBlock-Block-1-Header"
        >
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
              data-testid="UsersBlock-Block-1-Header-Head-input"
              placeholder="Введите ФИО"
              required
              :class="errorClass.initial"
              :inputMessage="state.inputMessage"
              @update:model-value="unmountsInputName"
            />
            <div
              v-if="!isCreated"
              class="users-block__online"
              data-testid="UsersBlock-Block-1-Header-Head-online"
            >
              Был в сети: {{ onlineDate }}
            </div>
          </div>
          <div
            class="users-block__attr"
            data-testid="UsersBlock-Block-1-Header-Attr"
          >
            <YButton
              v-permission-disabled="ACTION_HISTORY_VIEW_PERMISSION"
              class="users-block__button"
              data-testid="UsersBlock-Block-1-Header-Attr-Button"
              size="small"
              type="outline"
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
                v-model="user.remote_work"
                class="users-block__checkbox"
                data-testid="UsersBlock-Block-1-Header-Attr-Label-Checkbox"
                :disabled="
                  !hasAccess ||
                  (!isEdit && !isCreated) ||
                  authUser.rolesId !== 1
                "
              />
            </label>
          </div>
        </div>
      </div>
      <div class="users-block__block" data-testid="UsersBlock-Block-2">
        <StableContactInfo
          class="users-block__block-info"
          :birthday
          :current-role="currentRole"
          :current-subdivision="currentSubdivision"
          :date-work-up
          :error-class
          :has-access
          :is-created
          :is-edit
          :is-show
          :options-role
          :options-subdivision="optionsSubdivision"
          :password-name
          :role-permission="USER_ROLE_OPTIONS_VIEW_POLICY"
          :user
          @unmount-change-birthday="handleChangeBirthday"
          @unmount-change-date-work-up="handleChangedateWorkUp"
          @unmount-change-role="unmountsChangeRole"
          @unmount-change-subdivision="unmountsChangeSubdivision"
        />
        <RequisitsContactInfo
          class="users-block__block-info"
          :has-access
          :is-created
          :is-edit
          :is-show
          :user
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
            v-model="user.primetch"
            class="users-block__textarea"
            data-testid="UsersBlock-Block-3-Info-Textarea"
            placeholder="Введите примечание"
            type="minor"
            :class="errorClass.primetch"
            :readonly="isShow || !hasAccess"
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
            v-model="user.haracteristic"
            class="users-block__textarea"
            data-testid="UsersBlock-Block-3-Info-2-textarea"
            placeholder="Введите характеристики"
            type="minor"
            :class="errorClass.haracteristic"
            :readonly="isShow || !hasAccess"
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
        <AttachFileComponent
          v-model="state.files"
          permission-resource="files.attachments.user"
          horizontal
          :editable="isEdit || isCreated"
        />
      </div>
      <div
        v-if="!isCreated"
        v-permission-disabled="WORK_RESULTS_VIEW_PERMISSION"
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
          class="users-block__calendar users-block__calendar_results"
          data-testid="UsersBlock-Block-5-Calendar"
          is-range
          :range="rangeDateJobs"
          @change="handleChangeRange"
        />
        <UsersWorkTable
          data-testid="UsersBlock-Block-5-WorkTable"
          :is-fetch-error="markTable.state.isFetchError"
          :is-loading="markTable.state.isLoading"
          :is-paginating="markTable.state.isPaginating"
          :results="canViewWorkResults ? sortedMarkByDate : []"
          @unmount-refresh="unmountRefreshWorks"
          @unmount-scroll="unmountsScrollWorks"
        />
      </div>
      <div
        v-if="isCreated || isEdit"
        class="users-block__bottom"
        data-testid="UsersBlock-Bottom"
      >
        <YButton
          data-testid="UsersBlock-Bottom-Cancel"
          type="outline"
          @click="rejectSave"
        >
          Отменить
        </YButton>
        <YButton
          v-permission-disabled="props.savePermission"
          data-testid="UsersBlock-Bottom-Save"
          @click="saveData"
        >
          Сохранить
        </YButton>
      </div>
      <ModalCroppedAvatar
        :image="state.imageFile"
        :open="state.isShowCroppedAvatarModal"
        @unmount-close="unmountsModal"
        @unmount-save="unmountsCroppedImage"
      />
      <ModalHistoryAction
        :entity-id="props?.user?.id || 0"
        :name="[{ key: 'Сотрудник:', value: user.initial }]"
        :open="state.isShowHistoryModal"
        :type="ActionEntityTypes.user"
        @unmount-close="unmountsModal"
      />
    </template>
  </div>
</template>
<script setup lang="ts">
import AvatarBlock from '@/components/Users/AvatarBlock.vue';import {  IUsersBlockEmit,  IUsersBlockProps,  IUsersFile} from '@/components/Users/interfaces/interfaces';import ModalCroppedAvatar from '@/components/Users/ModalCroppedAvatar.vue';import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';import UsersWorkTable from '@/components/Users/UsersWorkTable.vue';import { TMarkResultFetch } from '@/extensions/interface/interface';import useCalendar from '@/extensions/use-calendar';import useMarkTable from '@/extensions/use-mark-table';import useUsersForm from '@/components/Users/extensions/use-users-form';import { isAbortError, showMessage } from '@/utils';import getDateFromNormal from '@/utils/date/get-date-from-normal';import { getUTCDate } from '@/utils/date/get-utc-date';import {  ActionEntityTypes,  EnumRequisitesUserType,  ModelDocuments,  ModelRole,  RequisiteUserZodType} from '@pksep/zod-shared';import { debounce, isEqual } from 'lodash';import { IRangeForDatePicker, OptionsObject } from '@pksep/yui';import { nextTick, reactive } from 'vue';import { computed, onMounted, toRaw, watch } from 'vue';import StableContactInfo from '@/components/Users/StableContactInfo.vue';import RequisitsContactInfo from '@/components/Users/RequisitsContactInfo.vue';import { useAuthStore } from '@/stores/auth';import { EnumSubdivision } from '@pksep/zod-shared';import { $tt } from '@/utils/translate';import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';import { isClientError, isForbiddenError } from '@pksep/reqi';import { useRolesStore } from '@/stores/roles';import { usePermissionsStore } from '@/stores/permissions';import {  ACTION_HISTORY_VIEW_PERMISSION,  USER_ATTACHMENT_PERMISSIONS,  USER_ROLE_OPTIONS_VIEW_POLICY,  WORK_RESULTS_VIEW_PERMISSION} from '@/utils/permissions/permission-policies';import type { IPermissionDisabledDirectiveValue } from '@/utils/directives/interface/v-permission-disabled.interface';defineOptions({  name: 'UsersBlock'});const markTable = useMarkTable();const rolesStore = useRolesStore();const authStore = useAuthStore();const permissionsStore = usePermissionsStore();const {  user,  errorClass,  getResetForm,  userErrors,  getIsCorrectForm,  resetErrors,  checkName} = useUsersForm();const { sortedMarkByDate } = markTable;const defaultDate: IRangeForDatePicker = {  start: new Date(2021, 0, 1),  end: new Date()};const { range: rangeDateJobs, handleChange: handleChangeRange } = useCalendar({  defaultRange: defaultDate});const { date: birthday, handleChange: handleChangeBirthday } = useCalendar();const { date: dateWorkUp, handleChange: handleChangedateWorkUp } =  useCalendar();const props = withDefaults(defineProps<IUsersBlockProps>(), {  type: 'show',  isLoading: false,  isFetchError: false});const emit = defineEmits<IUsersBlockEmit>();const hasAccess = computed(() => {  return permissionsStore.canRequirement(props.savePermission);});/** Определяет доступность справочника ролей для текущей формы. */const canViewRoleOptions = computed<boolean>(() =>  permissionsStore.canRequirement(USER_ROLE_OPTIONS_VIEW_POLICY));/** Определяет доступность истории изменений пользователя. */const canViewActionHistory = computed<boolean>(() =>  permissionsStore.canRequirement(ACTION_HISTORY_VIEW_PERMISSION));/** Определяет доступность таблицы выполненных работ пользователя. */const canViewWorkResults = computed<boolean>(() =>  permissionsStore.canRequirement(WORK_RESULTS_VIEW_PERMISSION));/** Объединяет право формы и право загрузки файлов пользователя. */const avatarEditPermission = computed<  IPermissionDisabledDirectiveValue | undefined>(() => {  // Без требования формы сохраняем правило совместимости для старых вызовов.  if (!props.savePermission) return USER_ATTACHMENT_PERMISSIONS.attach;  // Оба текущих владельца UsersBlock передают одиночное разрешение сохранения.  if ('resource' in props.savePermission) {    return {      allOf: [props.savePermission, USER_ATTACHMENT_PERMISSIONS.attach],      reason:        'Кнопка заблокирована: у текущей роли нет разрешения на изменение профиля или загрузку файлов сотрудника'    };  }  return props.savePermission;});const authUser = authStore.getAuth;const computedMarkResultFetch = computed<TMarkResultFetch>(() => {  const result: TMarkResultFetch = {    dateRange: {      start: new Date(2000, 0, 0).toString(),      end: new Date().toString()    },    responsibleUserIds: [props.user.id]  };  const clonedRange = rangeDateJobs.value;  if (clonedRange.start)    result.dateRange.start = getUTCDate(clonedRange.start).toString();  if (clonedRange.end)    result.dateRange.end = getUTCDate(clonedRange.end).toString();  return result;});const currentRole = computed<OptionsObject | null>(() => {  const role = optionsRole.value.find(    role => String(user.value.rolesId) === role.key  );  if (role) return role;  // Собственная роль приходит вместе с пользователем и не требует справочника.  if (props.user?.role && props.user.role.id === user.value.rolesId) {    return {      key: String(props.user.role.id),      value: props.user.role.name    };  }  return null;});const currentSubdivision = computed<OptionsObject | null>(() => {  const subdivision = optionsSubdivision.value.find(    subdivision => String(user.value.subdivision) === subdivision.key  );  return subdivision || null;});const optionsSubdivision = computed<OptionsObject[]>(() => {  const result = Object.values(EnumSubdivision).map(subdivision => ({    key: subdivision.toString(),    value: $tt(`userBlock.subdivision.${subdivision}`)  }));  result.unshift({    key: 'null',    value: 'Не выбрано'  });  return result;});const isCreated = computed(() => props.type === 'create');const isEdit = computed(() => props.type === 'edit');const isShow = computed(() => props.type === 'show');const onlineDate = computed(() => {  if (user.value.last_online) {    const date = new Date(Number(user.value.last_online));    const formatedDate = date.toLocaleDateString('ru-RU');    const time = date.toLocaleTimeString('ru-RU').slice(0, 5);    return `${formatedDate} ${time}`;  }  return 'никогда';});const optionsRole = computed<OptionsObject[]>(() => {  let result: OptionsObject[] = [    {      key: 'null',      value: 'Не выбрано'    }  ];  result = result.concat(    state.roles.map(role => ({      key: role.id.toString(),      value: role.name    }))  );  return result;});const passwordName = computed(() => {  if (isEdit.value) return 'Новый пароль';  return 'Пароль';});const blockClass = computed(() => [  {    'users-block_show': isShow.value,    'users-block_create': isCreated.value,    'users-block_edit': isEdit.value  }]);const state = reactive<{  loader: boolean;  files: ModelDocuments[];  roles: ModelRole[];  imageFile: File | null;  imageSrc: string;  unstagesFiles: {    avatar: File | null;    existing: ModelDocuments[];    delete: ModelDocuments[];  };  inputMessage: string;  choosenFiles: IUsersFile[];  isShowFileBaseModal: boolean;  isShowCroppedAvatarModal: boolean;  isShowHistoryModal: boolean;}>({  loader: false,  files: [],  roles: [],  imageFile: null,  imageSrc: props.user?.image || '',  unstagesFiles: {    avatar: null,    existing: [],    delete: []  },  inputMessage: 'Введите ФИО',  choosenFiles: [],  isShowCroppedAvatarModal: false,  isShowFileBaseModal: false,  isShowHistoryModal: false});const unmountsModal = (): void => {  state.isShowFileBaseModal = false;  state.isShowCroppedAvatarModal = false;  state.isShowHistoryModal = false;};const unmountsShowHistoryModal = (): void => {  // Программный вызов не должен обходить disabled-состояние кнопки.  if (!canViewActionHistory.value) return;  state.isShowHistoryModal = true;};const unmountsEditAvatar = (file: File): void => {  state.imageFile = file;  state.isShowCroppedAvatarModal = true;};const unmountsScrollWorks = async (e: Event): Promise<void> => {  // Закрытая секция не должна отправлять запрос пагинации.  if (!canViewWorkResults.value) return;  await markTable.callPagination(e, computedMarkResultFetch.value);};/** * Повторяет ошибочный запрос таблицы выполненных работ текущего сотрудника. */const unmountRefreshWorks = async (): Promise<void> => {  // Повторный запрос доступен только вместе с самой таблицей результатов.  if (!canViewWorkResults.value) return;  // Используем сохраненную страницу и актуальный диапазон дат.  await markTable.unmountRefresh(computedMarkResultFetch.value);};const unmountsInputName = (value: string): void => {  checkName();  if (value.length) {    state.inputMessage = 'ФИО';    return;  }  if (userErrors.value.initial) {    state.inputMessage = 'Обязательное поле';    return;  }  state.inputMessage = 'Введите Фио';};const unmountsCreateAdditionalInfo = (): void => {  user.value.requisites.push({    title: {      type: EnumRequisitesUserType.phone    },    value: ''  });};const unmountsDeleteAdditionalInfo = (info: RequisiteUserZodType): void => {  user.value.requisites = user.value.requisites.filter(value => value !== info);};const unmountsChangeRole = (id: string): void => {  if (id !== 'null') {    user.value.rolesId = Number(id);  } else {    user.value.rolesId = null;  }};const unmountsChangeSubdivision = (subdivision: string): void => {  if (subdivision !== 'null') {    user.value.subdivision = subdivision;  } else {    user.value.subdivision = null;  }};const unmountsChangeRequisitType = (  requisiteObj: RequisiteUserZodType,  type: EnumRequisitesUserType): void => {  requisiteObj.title.type = EnumRequisitesUserType[type];};const unmountsCroppedImage = (file: File): void => {  state.unstagesFiles.avatar = file;  const url = URL.createObjectURL(file);  state.imageSrc = url;};watch(rangeDateJobs, async () => {  await loadMarks();});watch([() => props.type, () => props.user], async () => {  const request: Promise<any>[] = [];  if (props.user) {    if (props.type !== 'create') {      user.value = {        birthday: props.user.birthday ?? null,        dateUnWork: props.user.dateUnWork,        dateWork: props.user.dateWork,        haracteristic: props.user.haracteristic,        initial: props.user.initial,        last_online: props.user.last_online,        login: props.user.login,        primetch: props.user.primetch,        remote_work: props.user.remote_work,        rolesId: props.user.rolesId,        tabel: props.user.tabel,        subdivision: props.user.subdivision,        image: null,        requisites: structuredClone(toRaw(props.user.requisites)),        newPassword: null      };      birthday.value = getDateFromNormal(props.user.birthday);      dateWorkUp.value = getDateFromNormal(props.user.dateUnWork);      state.files = [];      nextTick(() => {        state.files = props.user?.documents || [];      });      state.imageSrc = props.user.image;      state.imageFile = null;      if (isEqual(toRaw(rangeDateJobs.value), defaultDate)) {        // Помещаем в массив, чтобы не задерживать обновление статичных данных        request.push(loadMarks());      } else {        rangeDateJobs.value = defaultDate;      }    } else {      setResetData();    }  } else {    setResetData();  }  state.choosenFiles.length = 0;  resetUnstageFile();  await Promise.all(request);});watch(birthday, () => {  if (birthday.value && !isNaN(birthday.value.getTime())) {    user.value.birthday = birthday.value.toLocaleDateString();  } else {    user.value.birthday = '';  }});watch(dateWorkUp, () => {  if (dateWorkUp.value && !isNaN(dateWorkUp.value.getTime())) {    user.value.dateUnWork = dateWorkUp.value.toLocaleDateString();  } else {    user.value.dateUnWork = '';  }});const loadMarks = debounce(async () => {  // Вспомогательные данные страницы не запрашиваются без своего разрешения.  if (!canViewWorkResults.value) return;  // Возвращаемся к первой странице, сохраняя строки до успешного ответа.  markTable.page.value = 0;  await markTable.updateDataWithSkeleton(computedMarkResultFetch.value);}, 100);const setStageData = (): void => {  if (props.user) {    user.value = {      birthday: props.user.birthday,      dateUnWork: props.user.dateUnWork,      dateWork: props.user.dateWork,      haracteristic: props.user.haracteristic,      initial: props.user.initial,      last_online: props.user.last_online,      login: props.user.login,      primetch: props.user.primetch,      remote_work: props.user.remote_work,      rolesId: props.user.rolesId,      subdivision: props.user.subdivision,      tabel: props.user.tabel,      image: null,      requisites: structuredClone(toRaw(props.user.requisites)),      newPassword: null    };    birthday.value = getDateFromNormal(props.user.birthday);    dateWorkUp.value = getDateFromNormal(props.user.dateUnWork);    state.files = props.user?.documents || [];    state.imageSrc = props.user.image;    state.imageFile = null;  }  state.choosenFiles.length = 0;};const setResetData = (): void => {  user.value = getResetForm();  state.files = [];  state.imageSrc = '';  state.imageFile = null;  state.choosenFiles.length = 0;  birthday.value = null;  dateWorkUp.value = null;  rangeDateJobs.value = defaultDate;};const resetUnstageFile = (): void => {  state.unstagesFiles = {    avatar: null,    existing: [],    delete: []  };};const saveData = async () => {  // Обработчик компонента повторяет ограничение кнопки перед валидацией формы.  if (!permissionsStore.canRequirement(props.savePermission)) return;  if (!(await getIsCorrectForm(props.type === 'create'))) {    const errors = Object.values(userErrors.value).filter(error => error);    const message = errors.join(',\n');    showMessage('Данные заполнены не верно', message, 'w');    return;  }  state.loader = true;  const choosenIds = state.choosenFiles.map(file => file.id);  const choosenDeleteFiles = state.files.filter(file =>    choosenIds.includes(file.id)  );  const deletedIds = state.unstagesFiles.delete.map(file => file.id);  const filebaseIds = state.files    .map(file => file.id)    .filter(id => !deletedIds.includes(id));  emit('unmount-save', user.value, {    filebase: filebaseIds,    deleteFiles: choosenDeleteFiles,    avatar: state.unstagesFiles.avatar  });  state.unstagesFiles = {    delete: [],    existing: [],    avatar: null  };  state.loader = false;};const rejectSave = () => {  state.unstagesFiles = {    delete: [],    existing: [],    avatar: null  };  resetErrors();  if (props.user && props.type !== 'create') {    setStageData();  } else {    setResetData();  }  emit('unmount-cancel');};/** Загружает основные данные блока пользователя и инициализирует форму. */const loadUsersBlockData = async (): Promise<void> => {  // Сохраняем последний успешно загруженный список для восстановления при ошибке.  const previousRoles = state.roles;  try {    // Профиль остаётся доступным без разрешения на чтение справочника ролей.    if (!canViewRoleOptions.value) {      state.roles = [];      setStageData();      return;    }    // Загружаем роли, необходимые для отображения и редактирования пользователя.    const roles = await rolesStore.fetchRoles();    if (!roles) {      // Ошибка необязательного справочника не должна скрывать профиль.      state.roles = previousRoles;      setStageData();      return;    }    // Сохраняем актуальные роли и инициализируем данные формы пользователя.    state.roles = roles;    setStageData();  } catch (error) {    // Восстанавливаем последние успешно загруженные роли.    state.roles = previousRoles;    // Данные пользователя не зависят от результата справочного запроса.    setStageData();    // Отменённый запрос не отображаем как ошибку интерфейса.    if (isAbortError(error)) return;    // Запрет вспомогательного справочника не должен скрывать данные профиля.    if (isForbiddenError(error)) {      state.roles = [];      return;    }    if (isClientError(error)) {      // Ошибка справочника отображается сообщением без замены всего профиля.      showMessage('', error.message, 'e');      return;    }    // Неизвестную ошибку передаём глобальному обработчику приложения.    throw error;  }};watch(canViewRoleOptions, async canView => {  // После обновления разрешений загружаем ранее недоступный справочник.  if (canView) {    await loadUsersBlockData();    return;  }  // При отзыве права оставляем профиль открытым и используем роль из пользователя.  state.roles = [];  setStageData();});watch(canViewWorkResults, async canView => {  // Получаем данные секции только после появления собственного разрешения.  if (canView && props.user && props.type !== 'create') {    await loadMarks();  }});/** Повторно загружает локальные данные и запрашивает обновление у страницы. */const handleRefreshUsersBlock = async (): Promise<void> => {  // Уведомляем родительскую страницу о необходимости обновить пользователя.  emit('unmount-refresh');  // Повторяем основной локальный запрос, управляющий экраном ошибки блока.  await loadUsersBlockData();};onMounted(async () => {  // Выполняем основной запрос через общий обработчик с поддержкой refresh.  await loadUsersBlockData();});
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
  background-color: var(--surface-overlay);
}
.users-block__fetch-state {
  display: flex;
  flex: 1;
  min-height: calc(100vh - 140px);
  justify-content: center;
  align-items: center;
}
.users-block__fetch-error {
  flex-direction: column;
  text-align: center;
  gap: 20px;
}
.users-block__fetch-error-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}
.users-block__fetch-error-icon {
  color: var(--status-error, #ff6868);
}
.users-block__fetch-error-title {
  font-size: 16px;
  font-weight: 700;
}
.users-block__fetch-error-text {
  color: var(--text-disabled, #b8b8b8);
}
.users-block__fetch-error-button-icon {
  display: flex;
  justify-content: center;
}
.users-block__block {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}
.users-block__block-info {
  flex: 1 1 350px;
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
  background-color: var(--surface-overlay);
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
  color: var(--text-brand);
  font-size: 20px;
  font-weight: 700;
}
.users-block__online {
  color: var(--text-disabled);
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
  color: var(--text-primary);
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
  border: 1px solid var(--status-errorDark);
}
</style>
