<template>
  <ModalRight
    v-bind="props"
    class="right-menu-modal modal-contact"
    data-tour-id="ModalContact-Main"
    width="587px"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    @unmount-close="closeModal"
    @unmount-refresh="loadContact"
  >
    <div v-if="state.entity" class="contact-modal">
      <div
        class="contact-modal-content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <div
          class="contact-modal-content__heading"
          :data-testid="`${props.dataTestid}-Content-Heading`"
        >
          <BaseTitle
            :data-testid="`${props.dataTestid}-Content-Heading-Help`"
            @unmount-support="startThisTour"
          >
            <span
              v-if="!state.isEdit"
              data-tour-id="ModalContact-Title"
              :data-testid="`${props.dataTestid}-ContentInformation-Title`"
            >
              Информация о контакте
            </span>
            <span
              v-else-if="state.action === ActionsEnum.create"
              data-tour-id="ModalContact-Title"
              :data-testid="`${props.dataTestid}-ContentCreation-Title`"
            >
              Создание нового контакта
            </span>
            <span
              v-else
              data-tour-id="ModalContact-Title"
              :data-testid="`${props.dataTestid}-ContentEdit-Title`"
            >
              Редактирование контакта
            </span>
          </BaseTitle>
        </div>
        <div
          v-if="!state.isEdit"
          class="short-information__informations"
          :data-testid="`${props.dataTestid}-Short-Information`"
        >
          <div
            class="short-information__information"
            data-tour-id="ModalContact-Field-VvediteFio-1"
            :data-testid="`${props.dataTestid}-ShortInformation-Wrapper`"
          >
            <span
              class="short-information__information-title"
              :data-testid="`${props.dataTestid}-ShortInformation-Title`"
              >ФИО:
            </span>
            <div
              class="short-information__information-text"
              :data-testid="`${props.dataTestid}-ShortInformation-Initials`"
            >
              <span>{{ state.entity.initial }}</span>
            </div>
          </div>
          <div
            class="short-information__information"
            data-tour-id="ModalContact-Field-VvediteDolzhnost-2"
            :data-testid="`${props.dataTestid}-ShortInformation-Position`"
          >
            <span
              class="short-information__information-title"
              :data-testid="`${props.dataTestid}-Position-Title`"
              >Должность:
            </span>
            <div
              class="short-information__information-text"
              :data-testid="`${props.dataTestid}-Position-Item`"
            >
              <span>{{ state.entity.position }}</span>
            </div>
          </div>
        </div>

        <div
          v-if="state.isEdit"
          class="contact-modal-content__inputs"
          :data-testid="`${props.dataTestid}-Inputs`"
        >
          <div class="contact-modal-content__inputs__attention">
            <label
              class="contact-modal-content__inputs__attention__label"
              for="attention"
              >Выделить в поиске
            </label>

            <YCheckbox
              id="attention"
              v-model="state.entity.attention"
              data-tour-id="ModalContact-Attention"
              :data-testid="`${props.dataTestid}-Checkbox-Attention`"
            />
          </div>

          <h4>ФИО</h4>
          <YInput
            v-model="state.entity.initial"
            class="initial"
            data-tour-id="ModalContact-Field-VvediteFio-1"
            placeholder="Введите ФИО"
            :data-testid="`${props.dataTestid}-Input-Initial`"
          />

          <h4>Должность</h4>
          <YInput
            v-model="state.entity.position"
            class="initial"
            data-tour-id="ModalContact-Field-VvediteDolzhnost-2"
            placeholder="Введите должность"
            :data-testid="`${props.dataTestid}-Input-Position`"
          />
        </div>

        <h4>Контактные данные</h4>
        <RequisiteTable
          v-model="state.entity.requisites"
          data-tour-id="ModalContact-Requisites"
          :data-testid="`${props.dataTestid}-RequisiteTable`"
          :editable="state.isEdit"
        />
        <h4>Описание/Примечание</h4>
        <YTextarea
          v-model="state.entity.description"
          class="contact-modal-content__textarea initial"
          data-tour-id="ModalContact-Field-Pole3-3"
          :data-testid="`${props.dataTestid}-Textarea-Description`"
          :placeholder="primetchPlaceholder"
          :readonly="!state.isEdit"
        />

        <h4 data-tour-id="ModalContact-Companies">Компании</h4>
        <AttachCompanyComponent
          v-model="state.entity.companies"
          :data-testid="`${props.dataTestid}-AttachCompany`"
          :editable="state.isEdit"
        />
      </div>
    </div>

    <template v-if="state.entity" #bottom>
      <div
        class="contact-modal__buttons"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <template v-if="!state.isEdit">
          <YButton
            data-tour-id="ModalContact-Button-Otmenit-1"
            type="outline"
            autofocus
            :data-testid="`${props.dataTestid}-Button-Cancel`"
            @click="closeModal"
            >Отменить</YButton
          >

          <YButton
            v-permission-disabled="contactPermission('update')"
            data-tour-id="ModalContact-Button-Redaktirovat-2"
            :data-testid="`${props.dataTestid}-Button-Edit`"
            :disabled="!canUpdateContact"
            @click="state.isEdit = true"
          >
            <template #left-icon>
              <YIcon name="editing" :height="16" :width="16" />
            </template>

            <template #default> Редактировать </template>
          </YButton>

          <YButton
            v-if="false"
            data-tour-id="ModalContact-Button-Dobavit-3"
            :data-testid="`${props.dataTestid}-Button-Add`"
            >Добавить</YButton
          >
        </template>

        <template v-else>
          <YButton
            data-tour-id="ModalContact-Button-Otmenit-4"
            type="outline"
            :data-testid="`${props.dataTestid}-Button-Cancel`"
            @click="cancelEdit"
            >Отменить</YButton
          >
          <YButton
            v-permission-disabled="
              contactPermission(
                state.action === ActionsEnum.create ? 'create' : 'update'
              )
            "
            :data-testid="`${props.dataTestid}-Button-Save`"
            :data-tour-id="
              state.action === ActionsEnum.create
                ? 'ModalContact-Create'
                : 'ModalContact-Save'
            "
            @click="saveContact"
            >{{
              state.action === ActionsEnum.create ? 'Создать' : 'Сохранить'
            }}</YButton
          >
        </template>
      </div>
    </template>
    <ModalConfirm
      :open="state.banDialogOpen"
      @unmount-close="state.banDialogOpen = false"
      @unmount-confirm="banContact"
    >
      <template #title>Архив</template>
      <template #default>
        Вы уверены, что хотите перенести в архив Контакт?
      </template>
    </ModalConfirm>
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { modalContactTour } from './modal-contact.tour';
import { computed, onUnmounted, reactive, watch } from 'vue';
import { IModalContact } from '@/components/Contact/interfaces/interface';
import { useContactsStore } from '@/stores/contacts';
import { ActionsEnum } from '@/layouts/enums/enums';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import RequisiteTable from '@/components/Contact/RequisiteTable.vue';
import AttachCompanyComponent from '@/components/Company/AttachCompanyComponent.vue';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import ModalRight from '@/UI/ModalRight.vue';
import {
  CreateContactDtoZodType,
  UpdateCompanyDtoZodType
} from '@pksep/zod-shared';
import { usePermissionsStore } from '@/stores/permissions';
import { contactPermission } from '@/utils/permissions/contact-permissions';

const props = withDefaults(defineProps<IModalContact>(), {});

const contactStore = useContactsStore();
const permissionsStore = usePermissionsStore();

/** Определяет доступность перехода к редактированию контакта. */
const canUpdateContact = computed<boolean>(() =>
  permissionsStore.canRequirement(contactPermission('update'))
);

const primetchPlaceholder = computed(() =>
  state.isEdit ? 'Введите примечание' : 'Отсутствует'
);

const state = reactive({
  contact: computed(() => contactStore.getOneContact),
  entity: null,
  isFetchError: false,
  banDialogOpen: false,
  isEdit: false,
  action: ActionsEnum.update
});

/** Загружает основной контакт и связанные компании. */
const loadContact = async (): Promise<void> => {
  // Не выполняем загрузку в режиме создания.
  if (!props.id) return;
  // Сохраняем текущую сущность для восстановления после ошибки обновления.
  const previousEntity = state.entity;
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  try {
    // Загружаем базовую сущность контакта.
    const contact = await contactStore.fetchOneContact(props.id);
    if (!contact) {
      state.isFetchError = true;
      return;
    }
    // После основной сущности загружаем связанные компании.
    await contactStore.fetchIncludesContact(props.id, ['companies']);
    state.entity = JSON.parse(JSON.stringify(state.contact));
    if (props.editOnOpen && props.initialData?.phone) {
      const phone = state.entity.requisites.find(
        item => item.title.type === 'phone'
      );
      if (phone && !phone.value) phone.value = props.initialData.phone;
      else if (!phone)
        state.entity.requisites.push({
          title: { type: 'phone' },
          value: props.initialData.phone
        });
    }
    sortFirstRequisites();
  } catch (error) {
    // Восстанавливаем последние успешно загруженные данные.
    state.entity = previousEntity;
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return;
    state.isFetchError = true;
    // Сообщение показываем только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  }
};

watch(
  () => [props.open, props.id],
  async () => {
    if (!props.open) {
      // При закрытии сбрасываем состояние ошибки.
      state.isFetchError = false;
      return;
    }
    if (props.id) {
      // Переход из обращения открывает редактирование; обычный просмотр сохраняется.
      state.action = ActionsEnum.update;
      state.isEdit = props.editOnOpen === true;
      // В режиме просмотра и редактирования загружаем контакт.
      await loadContact();
    } else {
      state.action = ActionsEnum.create;
      state.isEdit = true;
      state.entity = {
        initial: props.initialData?.name || '',
        position: '',
        description: '',
        attention: false,
        requisites: [
          {
            title: {
              type: 'address'
            },
            value: ''
          },
          {
            title: {
              type: 'phone'
            },
            value: props.initialData?.phone || ''
          },
          {
            title: {
              type: 'website'
            },
            value: ''
          },
          {
            title: {
              type: 'email'
            },
            value: props.initialData?.email || ''
          }
        ],
        companies: []
      };
    }
  },
  // Прямая ссылка может открыть карточку до загрузки async-компонента.
  { immediate: true }
);

onUnmounted(() => {
  closeModal();
});

const emits = defineEmits(['close', 'update']);

const closeModal = () => {
  emits('close');
  if (state.isEdit) {
    cancelEdit();
  }
};

const sortFirstRequisites = (): void => {
  const firstSort = ['address', 'phone', 'website', 'email', 'telegram'];

  if (state.entity?.requisites) {
    const sortedRequisites = state.entity.requisites.sort((a, b) => {
      const indexA = firstSort.indexOf(a.title.type);
      const indexB = firstSort.indexOf(b.title.type);

      // Если элемент не найден, отправляем его в конец
      const safeIndexA = indexA === -1 ? Infinity : indexA;
      const safeIndexB = indexB === -1 ? Infinity : indexB;

      return safeIndexA - safeIndexB;
    });

    state.entity.requisites = sortedRequisites;
  }
};

const saveContact = async (): Promise<void> => {
  const initial = state.entity.initial.trim();
  if (initial === '') {
    showMessage('', 'ФИО не может быть пустым', 'w');
    return;
  }
  if (initial.length <= 2) {
    showMessage('', 'ФИО должно содержать минимум 3 символа', 'w');
    return;
  }

  const data: CreateContactDtoZodType = {
    initial,
    position: state.entity.position || '',
    description: state.entity.description || '',
    attention: state.entity.attention,
    requisites: state.entity.requisites,
    companyIds: state.entity.companies.map(item => item.id)
  };

  if (state.action === ActionsEnum.create) {
    const result = await contactStore.addContact(data);
    if (result) {
      emits('update', result);
      closeModal();
    }
  } else {
    const updatedData: UpdateCompanyDtoZodType = {
      ...data,
      id: state.entity.id
    };
    const result = await contactStore.updateContact(updatedData);
    if (result) {
      emits('update', result);
      closeModal();
    }
  }
};

const banContact = (): void => {
  contactStore.deleteContactById(props.id);
  state.banDialogOpen = true;
  closeModal();
};

const cancelEdit = (): void => {
  state.isEdit = false;
  if (state.action === ActionsEnum.create) {
    closeModal();
    return;
  }
  state.entity = JSON.parse(JSON.stringify(state.contact));
};

const { startThisTour } = useTour('modal-contact-tour', modalContactTour);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.modal-contact > :deep(.modal-yui-kit__modal-content > .modal-right__content) {
  min-height: 100dvh;
}

.contact-modal__buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
}

.right-menu-modal {
  & .contact-modal {
    width: 100%;

    & .contact-modal-content {
      width: 100%;
      display: grid;
      align-content: start;
      & .contact-modal-content__inputs {
        & .contact-modal-content__inputs__attention {
          display: inline-grid;
          grid-auto-flow: column;
          align-items: center;
          gap: 10px;
          height: 30px;
          margin-top: 12px;
          margin-bottom: 2px;

          & .contact-modal-content__inputs__attention__label {
            font-size: 16px;
            color: var(--text-primary);
            margin: 0;
            font-weight: normal;
          }
        }

        & > h4 {
          margin: 15px 0 10px;
          font-size: 18px;
          font-weight: 400;
          line-height: 21.78px;
        }
      }

      & .contact-modal-content__heading {
        display: flex;
        justify-content: space-between;

        & .contact-modal-content__heading__button {
          padding: 6px 12px;
          min-height: 30px;
        }

        & > :deep(.base-title > .base-title__title) {
          margin: 0;
          font-size: 20px;
          font-weight: 700;
          line-height: 24.2px;
          height: 24px;
        }
      }

      & .short-information__informations {
        margin: 15px 0 0 0;
        display: grid;
        gap: 10px;

        & .short-information__information {
          margin: 0;
          gap: 5px;
        }
      }

      & > h4 {
        margin: 20px 0 0 0;
        font-size: 18px;
        font-weight: 400;
        line-height: 21.78px;
      }

      & .contact-modal-content__textarea {
        margin-top: 7px;
      }
    }
  }
}

:deep(
    table.table-yui-kit tr.table-yui-kit__tr:hover,
    table.table-yui-kit tr.table-yui-kit__tr.active
  ) {
  background-color: transparent;
}

:deep(button.medium.outline-you-kit) {
  height: 50px;
}

:deep(table fieldset.input-yui-kit) {
  height: 32px;
}

:deep(table fieldset.input-yui-kit .input-yui-kit__input) {
  padding: 6.5px 30px 6.5px 15px;
}

:deep(.table-yui-kit__tbody .select-list-yui-kit__list) {
  width: 158px;
  max-height: max-content;
}

:deep(.table-yui-kit__tbody .select-list-yui-kit__current) {
  height: 30px;
}
</style>
