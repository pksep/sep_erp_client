<template>
  <YModal :open="state.openModal" @close="closeModal" class="right-menu-modal">
    <div class="contact-modal" v-if="state.obj">
      <div class="contact-modal-content">
        <div class="contact-modal-content__heading">
          <h3 v-if="!state.isEdit">Информация о контакте</h3>
          <h3 v-else-if="state.action === ActionsEnum.create">
            Создание нового контакта
          </h3>
          <h3 v-else>Редактирование контакта</h3>
        </div>
        <div class="short-information__informations" v-if="!state.isEdit">
          <div class="short-information__information">
            <span class="short-information__information-title">ФИО: </span>
            <div class="short-information__information-text">
              <span>{{ state.obj.initial }}</span>
            </div>
          </div>
          <div class="short-information__information">
            <span class="short-information__information-title"
              >Должность:
            </span>
            <div class="short-information__information-text">
              <span>{{ state.obj.position }}</span>
            </div>
          </div>
        </div>

        <div class="contact-modal-content__inputs" v-if="state.isEdit">
          <div class="contact-modal-content__inputs__attention">
            <label
              class="contact-modal-content__inputs__attention__label"
              for="attention"
              >Выделить в поиске
            </label>

            <YCheckbox v-model="state.obj.attention" />
          </div>

          <h4>ФИО</h4>
          <YInput
            v-model="state.obj.initial"
            class="initial"
            placeholder="Введите ФИО"
          />

          <h4>Должность</h4>
          <YInput
            v-model="state.obj.position"
            class="initial"
            placeholder="Введите должность"
          />
        </div>

        <h4>Контактные данные</h4>
        <RequisiteTable
          :editable="state.isEdit"
          v-model="state.obj.requisites"
        />
        <h4>Описание/Примечание</h4>
        <YTextarea
          class="contact-modal-content__textarea initial"
          v-model="state.obj.description"
          :placeholder="primetchPlaceholder"
          :readonly="!state.isEdit"
        />

        <h4>Компании</h4>
        <AttachCompanyComponent
          :editable="state.isEdit"
          v-model="state.obj.companies"
        />
      </div>

      <div class="contact-modal__buttons">
        <template v-if="!state.isEdit">
          <YButton type="outline" autofocus @click="closeModal"
            >Отменить</YButton
          >

          <YButton @click="state.isEdit = true">
            <template #left-icon>
              <YIcon :width="16" :height="16" name="editing" />
            </template>

            <template #default> Редактировать </template>
          </YButton>

          <YButton v-if="false">Добавить</YButton>
        </template>

        <template v-else>
          <YButton type="outline" @click="cancelEdit">Отменить</YButton>
          <YButton @click="saveContact">{{
            state.action === ActionsEnum.create ? 'Создать' : 'Сохранить'
          }}</YButton>
        </template>
      </div>
    </div>

    <BanDialog
      :dialogOpen="state.banDialogOpen"
      name="Контакт"
      @ban="banContact"
      @cancel="() => (state.banDialogOpen = false)"
    />
  </YModal>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive } from 'vue';
import { IModalContact } from '@/components/Contact/interfaces/interface';
import { useContactsStore } from '@/stores/contacts';
import BanDialog from '@/UI/BanDialog.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import RequisiteTable from '@/components/Contact/RequisiteTable.vue';
import AttachCompanyComponent from '@/components/Company/AttachCompanyComponent.vue';
import { CreateContactDtoZodType } from '@sep-erp-server/zod-shared/dist/contact';
import { UpdateCompanyDtoZodType } from '@sep-erp-server/zod-shared/dist/company';
import { showMessage } from '@/utils';

const props = withDefaults(defineProps<IModalContact>(), {});

const contactStore = useContactsStore();

const primetchPlaceholder = computed(() =>
  state.isEdit ? 'Введите примечание' : 'Отсутствует'
);

const state = reactive({
  openModal: false,
  contact: computed(() => contactStore.getOneContact),
  obj: null,
  banDialogOpen: false,
  isEdit: false,
  action: ActionsEnum.update
});

onMounted(async () => {
  if (props.id) {
    await contactStore.fetchOneContact(props.id);
    await contactStore.fetchIncludesContact(props.id, ['companies']);
    state.obj = JSON.parse(JSON.stringify(state.contact));
    sortFirstRequisites();
  } else {
    state.action = ActionsEnum.create;
    state.isEdit = true;
    state.obj = {
      initial: '',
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
          value: ''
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
          value: ''
        }
      ],
      companies: []
    };
  }
  state.openModal = true;
});

onUnmounted(() => {
  closeModal();
});

const emits = defineEmits(['close', 'update']);

const closeModal = () => {
  state.openModal = false;

  setTimeout(() => {
    emits('close');
  }, 100);
};

const sortFirstRequisites = (): void => {
  const firstSort = ['address', 'phone', 'website', 'email', 'telegram'];

  if (state.obj?.requisites) {
    const sortedRequisites = state.obj.requisites.sort((a, b) => {
      const indexA = firstSort.indexOf(a.title.type);
      const indexB = firstSort.indexOf(b.title.type);

      // Если элемент не найден, отправляем его в конец
      const safeIndexA = indexA === -1 ? Infinity : indexA;
      const safeIndexB = indexB === -1 ? Infinity : indexB;

      return safeIndexA - safeIndexB;
    });

    state.obj.requisites = sortedRequisites;
  }
};

const saveContact = async (): Promise<void> => {
  const initial = state.obj.initial.trim();
  if (initial === '') {
    showMessage('', 'ФИО не может быть пустым', 'w');
    return;
  }
  if (initial.length <= 2) {
    showMessage('', 'ФИО должно содержать минимум 3 символа', 'w');
    return;
  }

  if (state.obj.companies.length === 0) {
    showMessage('', 'Необходимо прикрепить хотя бы одну компанию', 'w');
    return;
  }

  const data: CreateContactDtoZodType = {
    initial,
    position: state.obj.position || '',
    description: state.obj.description || '',
    attention: state.obj.attention,
    requisites: state.obj.requisites,
    companyIds: state.obj.companies.map(item => item.id)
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
      id: state.obj.id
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
  if (state.action === ActionsEnum.create) {
    closeModal();
    return;
  }
  state.obj = JSON.parse(JSON.stringify(state.contact));
  state.isEdit = false;
};
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.right-menu-modal {
  width: 587px;
  height: 100%;
  position: relative;

  & .contact-modal {
    width: 100%;
    height: 100%;
    padding: 30px 30px 30px 30px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    justify-content: space-between;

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
            color: var(--text-black);
            margin: 0;
            font-weight: normal;
          }
        }

        & .initial {
          --background: var(--blue15);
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

        & > h3 {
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
        --background: #f8f9fd;
      }
    }

    & .contact-modal__buttons {
      position: sticky;
      bottom: 30px;
      box-shadow: 0 0 22px 0 #00000012;
      padding: 15px;
      background-color: var(--white);
      border-radius: 10px;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 20px;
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
  --background: var(--blue18);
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
:deep(
    fieldset.input-yui-kit.contact-modal-content__textarea .input-yui-kit__input
  ) {
  height: 118px;
}
</style>
