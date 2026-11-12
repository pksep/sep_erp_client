<template>
  <ModalRight
    class="exception-modal"
    data-tour-id="ModalException-Main"
    width="587px"
    :is-error="state.isFetchError"
    :loader="state.isLoading"
    :on-unmount-support="startThisTour"
    :open="open"
    @unmount-close="unmountClose"
    @unmount-refresh="initModalState"
  >
    <template #title> {{ titleLabel }} </template>

    <template #default>
      <div class="exception-modal__content">
        <div class="exception-modal__row" data-tour-id="ModalException-Field">
          <div
            class="exception-modal__label"
            data-tour-id="ModalException-FieldLabel"
          >
            Поле:
          </div>

          <YDropdown
            ref="dropdownRef"
            class="exception-modal__dropdown"
            data-tour-id="ModalException-FieldDropdown"
            :default-option="selectedExceptionTypeLabel"
            :disabled="isExceptionTypeDropdownDisabled"
            :options="exceptionTypeOptions"
            @change="handleChangeExceptionType"
          />
        </div>

        <div
          class="exception-modal__row"
          data-tour-id="ModalException-ValueField"
        >
          <div
            class="exception-modal__label"
            data-tour-id="ModalException-ValueLabel"
          >
            Исключение:
          </div>

          <YInput
            v-model="state.value"
            class="exception-modal__input secondary"
            data-tour-id="ModalException-ValueInput"
            placeholder="Введите исключение"
          />
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="exception-modal__buttons">
        <YButton
          class="exception-modal__button"
          data-tour-id="ModalException-CancelButton"
          type="outline"
          :disabled="state.isLoading"
          @click="unmountClose"
        >
          Отменить
        </YButton>

        <YButton
          v-permission-disabled="savePermission"
          class="exception-modal__button"
          data-tour-id="ModalException-SaveButton"
          :disabled="disabledSaveButton"
          @click="handleSave"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import useException from '@/api/exception';
import type {
  IExceptionModalEmit,
  IExceptionModalProps
} from '@/components/Exception/interface';
import { useTour } from '@/extensions/use-tour';
import type { IOption } from '@/components/interface';
import ModalRight from '@/UI/ModalRight.vue';
import { modalExceptionTour } from '@/components/Exception/modal-exception.tour';
import { isAbortError, showMessage } from '@/utils';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { ModeInteractionEnum } from '@/utils/enums';
import { SETTINGS_EXCLUSIONS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { usePermissionsStore } from '@/stores/permissions';
import { isClientError, isConflictError } from '@pksep/reqi';
import { EnumExclusionType, IzdType } from '@pksep/zod-shared';
import {
  computed,
  nextTick,
  onMounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import type { ComponentPublicInstance } from 'vue';

defineOptions({
  name: 'ModalException'
});

type TExceptionModalStyleProperty = '--width';

const { fetchCreateException, fetchExceptionById, fetchUpdateException } =
  useException();
const permissionsStore = usePermissionsStore();

const emit = defineEmits<IExceptionModalEmit>();

const props = withDefaults(defineProps<IExceptionModalProps>(), {
  dataTestid: 'ExceptionModal',
  open: false
});

const { startThisTour } = useTour('modal-exception-tour', modalExceptionTour);

const dropdownRef = useTemplateRef<ComponentPublicInstance | null>(
  'dropdownRef'
);

const defaultExceptionType: EnumExclusionType | null =
  props.entityType === IzdType.product ? null : EnumExclusionType.disignation;

const state = reactive<{
  value: string;
  exceptionType: EnumExclusionType | null;
  isFetchError: boolean;
  isLoading: boolean;
}>({
  exceptionType: defaultExceptionType,
  isFetchError: false,
  isLoading: false,
  value: ''
});

const options: IOption<EnumExclusionType>[] = [
  {
    key: EnumExclusionType.disignation,
    value: 'Обозначение',
    disabled: false
  },
  {
    key: EnumExclusionType.article,
    value: 'Артикул',
    disabled: false
  }
];

const designationOptions: IOption<EnumExclusionType>[] = [
  {
    key: EnumExclusionType.disignation,
    value: 'Обозначение',
    disabled: true
  }
];

const disabledSaveButton = computed(
  () =>
    state.isLoading ||
    !state.exceptionType ||
    (!state.value && state.exceptionType === EnumExclusionType.disignation)
);

/** Возвращает разрешение для сохранения в текущем режиме модального окна. */
const savePermission = computed(() =>
  props.mode === ModeInteractionEnum.create
    ? SETTINGS_EXCLUSIONS_PERMISSIONS.create
    : SETTINGS_EXCLUSIONS_PERMISSIONS.update
);

/** Определяет, разрешено ли текущей роли сохранить исключение. */
const canSaveByPermission = computed(() =>
  permissionsStore.canRequirement(savePermission.value)
);

const titleLabel = computed(() => {
  if (props.mode === ModeInteractionEnum.create) return 'Создание исключения';

  return 'Редактирование исключения';
});

/**
 * Проверяет, открыта ли модалка для изделия.
 * @returns {boolean} true, если текущая сущность является изделием
 */
const isProductEntityType = computed(() => {
  // Сравниваем тип сущности с product из общего enum.
  return props.entityType === IzdType.product;
});

/**
 * Проверяет, нужно ли заблокировать dropdown типа исключения.
 * @returns {boolean} true, если dropdown должен быть недоступен
 */
const isExceptionTypeDropdownDisabled = computed(() => {
  // Блокируем dropdown во время загрузки или для сущностей, отличных от изделия.
  return state.isLoading || !isProductEntityType.value;
});

/**
 * Возвращает список опций dropdown с учетом текущего типа сущности.
 * @returns {IOption<EnumExclusionType>[]} доступные опции типа исключения
 */
const exceptionTypeOptions = computed(() => {
  // Для изделия доступны оба типа исключения.
  if (isProductEntityType.value) return options;

  // Для остальных сущностей показываем только заблокированное обозначение.
  return designationOptions;
});

const selectedExceptionTypeLabel = computed(() => {
  return getExceptionTypeLabel(state.exceptionType);
});

/**
 * Возвращает тип исключения, который разрешен для текущего типа сущности.
 * @param {EnumExclusionType} exceptionType исходный тип исключения
 * @returns {EnumExclusionType} разрешенный тип исключения
 */
const getAllowedExceptionType = (
  exceptionType: EnumExclusionType
): EnumExclusionType => {
  // Для изделий оставляем выбранный пользователем тип исключения.
  if (isProductEntityType.value) return exceptionType;

  // Для остальных сущностей всегда используем только обозначение.
  return EnumExclusionType.disignation;
};

/**
 * Возвращает текстовое название типа исключения.
 * @param {EnumExclusionType} exceptionType тип исключения
 * @returns {string} название типа исключения для YDropdown
 */
const getExceptionTypeLabel = (exceptionType: EnumExclusionType): string => {
  // Ищем опцию по ключу текущего типа исключения.
  const currentOption = exceptionTypeOptions.value.find(
    option => option.key === exceptionType
  );

  // Возвращаем label найденной опции или пустую строку.
  return currentOption?.value ?? 'Выберите поле';
};

/**
 * Обновляет выбранный тип исключения.
 * @param {EnumExclusionType} value выбранный тип исключения
 * @returns {void}
 */
const handleChangeExceptionType = (value: EnumExclusionType): void => {
  // Не позволяем менять тип исключения для сущностей, отличных от изделия.
  if (!isProductEntityType.value) {
    state.exceptionType = EnumExclusionType.disignation;

    return;
  }

  // Записываем выбранный тип исключения в состояние формы.
  state.exceptionType = value;
};

/**
 * Сбрасывает форму исключения в состояние создания.
 * @returns {void}
 */
const resetState = (): void => {
  // Устанавливаем тип исключения по умолчанию.
  state.exceptionType = defaultExceptionType;

  // Очищаем введенное исключение.
  state.value = '';
};

/**
 * Инициализирует форму при открытии модального окна.
 * @returns {Promise<void>} Promise завершения инициализации формы
 */
const initModalState = async (): Promise<void> => {
  // Обновляем ширину dropdown после загрузки данных.
  setDropdownWidthProperty();

  // Сбрасываем форму перед созданием нового исключения.
  if (props.mode === ModeInteractionEnum.create) {
    resetState();
    state.isFetchError = false;

    return;
  }

  // Не загружаем форму редактирования без id исключения.
  if (!props.exceptionId) return;

  // Включаем состояние загрузки формы.
  state.isFetchError = false;
  state.isLoading = true;

  try {
    // Получаем актуальные данные редактируемого исключения.
    const exception = await fetchExceptionById(props.exceptionId);
    if (!exception) {
      // Пустой ответ отображаем как ошибку всего модального окна.
      state.isFetchError = true;
      return;
    }

    // Записываем разрешенный тип исключения в dropdown.
    state.exceptionType = getAllowedExceptionType(exception.exclusionType);

    // Записываем значение исключения в input.
    state.value = exception.exclusion;
  } catch (error) {
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return;
    state.isFetchError = true;
    // Показываем сообщение API-ошибки, если ошибка пришла от клиента.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Выключаем состояние загрузки формы.
    state.isLoading = false;
  }
};

/**
 * Сохраняет исключение в режиме создания или редактирования.
 * @returns {Promise<void>} Promise завершения сохранения исключения
 */
const handleSave = async (): Promise<void> => {
  // Программный вызов не должен отправлять изменяющий запрос без права роли.
  if (!canSaveByPermission.value) return;

  if (!state.exceptionType) {
    showMessage('', 'Выберите тип поля', 'w');
    return;
  }

  if (!state.value && state.exceptionType === EnumExclusionType.disignation) {
    showMessage('', 'Введите обозначение', 'w');
    return;
  }

  // Удаляем лишние пробелы по краям значения.
  const exclusion = state.value.trim();

  // Не отправляем запрос редактирования без выбранного исключения.
  if (props.mode === ModeInteractionEnum.edit && !props.exceptionId) {
    showMessage('', 'Исключение для редактирования не выбрано', 'w');

    return;
  }

  // Включаем состояние загрузки формы.
  state.isLoading = true;

  try {
    // Выбираем тип исключения с учетом ограничений текущей сущности.
    const exclusionType = getAllowedExceptionType(state.exceptionType);

    // Выбираем API-операцию по текущему режиму модального окна.
    const savedException =
      props.mode === ModeInteractionEnum.create
        ? await fetchCreateException({
            entityType: props.entityType,
            exclusion,
            exclusionType
          })
        : await fetchUpdateException(props.exceptionId!, {
            exclusion,
            exclusionType
          });

    // Показываем успешный статус операции.
    showMessage('', 'Исключение сохранено', 's');

    // Передаем сохраненное исключение родительскому компоненту.
    emit('unmount-save', savedException);
  } catch (error) {
    if (isConflictError(error) && props.mode === ModeInteractionEnum.edit) {
      const entityWords: Record<
        Exclude<IzdType, IzdType.material>,
        [string, string]
      > = {
        [IzdType.detal]: ['деталях', 'детали'],
        [IzdType.cbed]: ['сборках', 'сборки'],
        [IzdType.product]: ['продуктах', 'продукты']
      };
      showMessage(
        '',
        `Нельзя изменить исключение т.к оно уже используется в ${entityWords[props.entityType][0]}. Сначала удалите или измените ${entityWords[props.entityType][1]}`,
        'w'
      );

      return;
    }
    // Показываем сообщение API-ошибки, если ошибка пришла от клиента.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');

      return;
    }

    // Пробрасываем неизвестную ошибку выше.
    throw error;
  } finally {
    // Выключаем состояние загрузки формы.
    state.isLoading = false;
  }
};

/**
 * Возвращает корневой HTMLElement компонента YDropdown.
 * @returns {HTMLElement | null} DOM-элемент dropdown или null, если ref еще не готов
 */
const getDropdownElement = (): HTMLElement | null => {
  // Получаем корневой DOM-элемент компонента через Vue $el.
  const dropdownElement = dropdownRef.value?.$el;

  // Проверяем, что полученный $el является обычным HTML-элементом.
  return dropdownElement instanceof HTMLElement ? dropdownElement : null;
};

/**
 * Измеряет ширину YDropdown и записывает ее в CSS-переменную --width.
 * @returns {Promise<void>} Promise завершения обновления CSS-переменной
 */
const setDropdownWidthProperty = (): void => {
  // Дожидаемся обновления DOM после изменения состояния модального окна.
  nextTick(() => {
    // Получаем корневой DOM-элемент YDropdown.
    const dropdownElement = getDropdownElement();

    // Не меняем стили, если dropdown еще не доступен.
    if (!dropdownElement) return;

    // Измеряем текущую отрисованную ширину dropdown.
    const dropdownWidth = dropdownElement.getBoundingClientRect().width;

    // Не записываем нулевую ширину, чтобы не сломать видимый dropdown.
    if (!dropdownWidth) return;

    // Записываем измеренную ширину в локальную CSS-переменную элемента.
    changeStyleProperties<TExceptionModalStyleProperty>(
      {
        '--width': `${dropdownWidth}px`
      },
      dropdownElement
    );
  });
};

/**
 * Закрывает модальное окно через событие наружу.
 * @returns {void}
 */
const unmountClose = (): void => {
  // Уведомляем родителя о необходимости закрыть модальное окно.
  emit('unmount-close');
};

watch(
  () => [props.open, props.mode, props.exceptionId, props.entityType] as const,
  ([isOpen]) => {
    // Не инициализируем форму, если модальное окно закрыто.
    if (!isOpen) return;

    // Инициализируем состояние формы под текущий режим.
    void initModalState();
  }
);

onMounted(() => {
  // Инициализируем форму, если модальное окно открыто сразу после монтирования.
  if (props.open) void initModalState();
});
</script>

<style scoped>
.exception-modal__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.exception-modal__row {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.exception-modal__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.exception-modal__dropdown {
  --background: var(--surface-input-secondary);
  --border-table: transparent;
}
</style>
