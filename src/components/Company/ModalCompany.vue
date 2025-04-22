<template>
  <YModal :open="state.openModal" @close="closeModal" class="right-menu-modal">
    <div class="company-modal" v-if="state.obj">
      <div class="company-modal__info" id="company-info">
        <div class="company-modal-content__heading">
          <h3 v-if="!state.isEdit">Подробная информация о компании</h3>
          <h3 v-else-if="state.action === ActionsEnum.create">
            Создание подробной информации о компании
          </h3>
          <h3 v-else>Редактирование подробной информации о компании</h3>
        </div>

        <div class="company-modal-content__info">
          <div class="company-modal-content__info__left">
            <div class="company-modal-content__info__left__heading">
              <YButton
                class="company-modal-content__info__left__history-button"
                type="outline"
                size="small"
                :disabled="state.action === ActionsEnum.create"
                @click="state.historyModal = true"
                >История изменений</YButton
              >

              <div
                class="company-modal-content__inputs__attention"
                v-if="state.isEdit"
              >
                <label
                  class="company-modal-content__inputs__attention__label"
                  for="attention"
                  >Выделить в поиске
                </label>
                <YCheckbox v-model="state.obj.attention" />
              </div>
            </div>

            <h4 class="textarea-label">Примечание</h4>
            <YTextarea
              class="company-modal-content__info__left__textarea initial"
              v-model="state.obj.description"
              :readonly="!state.isEdit"
              :placeholder="primetchPlaceholder"
            />

            <section>
              <h4>Медиа файлы</h4>
              <AttachFileComponent
                v-model="state.obj.documents"
                :editable="state.isEdit"
              />
            </section>
          </div>
          <div class="company-modal-content__info__right">
            <div class="company-modal-content__info__right__heading">
              <div>
                <p>Поставщик</p>
                <YCheckbox
                  :model-value="
                    state.obj.type.includes(EnumCompanyType.provider)
                  "
                  @update:model-value="toggleType(EnumCompanyType.provider)"
                  :disabled="!state.isEdit"
                />
              </div>
              <div>
                <p>Покупатель</p>
                <YCheckbox
                  :model-value="state.obj.type.includes(EnumCompanyType.buyer)"
                  @update:model-value="toggleType(EnumCompanyType.buyer)"
                  :disabled="!state.isEdit"
                />
              </div>
              <div>
                <p>Дилер</p>
                <YCheckbox
                  :model-value="state.obj.type.includes(EnumCompanyType.dealer)"
                  @update:model-value="toggleType(EnumCompanyType.dealer)"
                  :disabled="!state.isEdit"
                />
              </div>
            </div>

            <div class="short-information__informations">
              <div
                class="company-modal-content__inputs short-information__information"
              >
                <div>
                  <span class="short-information__information-title"
                    >Наименование:</span
                  >
                  <YInput
                    v-if="state.isEdit"
                    v-model="state.obj.name"
                    class="initial"
                    placeholder="Введите Наименование"
                  />
                  <div v-else class="short-information__information-text">
                    <span>{{ state.obj.name }}</span>
                  </div>
                </div>
                <div>
                  <span class="short-information__information-title">ИНН:</span>
                  <YInput
                    v-if="state.isEdit"
                    v-model="state.obj.inn"
                    class="initial"
                    placeholder="Введите ИНН"
                  />
                  <div v-else class="short-information__information-text">
                    <span>{{ state.obj.inn }}</span>
                  </div>
                </div>
                <div>
                  <span class="short-information__information-title">КПП:</span>
                  <YInput
                    v-if="state.isEdit"
                    v-model="state.obj.cpp"
                    class="initial"
                    placeholder="Введите КПП"
                  />
                  <div v-else class="short-information__information-text">
                    <span>{{ state.obj.cpp }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4>Реквизиты</h4>
              <RequisiteTable
                :editable="state.isEdit"
                v-model="state.obj.requisites"
              />
            </div>

            <div>
              <h4>Контакты</h4>
              <AttachContactComponent
                :editable="state.isEdit"
                v-model="state.obj.contacts"
              />
            </div>
          </div>
        </div>

        <div
          class="company-modal-content__orders"
          v-if="state.obj.type.length > 0"
        >
          <CompanyOrders :type="state.obj.type" />
        </div>

        <div class="company-modal-content__attachment">
          <SelectAttachment
            @unmount="unmountAttachment"
            v-model="state.obj"
            :editable="state.isEdit"
          />
        </div>
      </div>

      <div class="company-modal__buttons">
        <template v-if="!state.isEdit">
          <YButton type="outline" @click="closeModal">Отменить</YButton>

          <YButton @click="unmountPrint">
            <template #left-icon>
              <YIcon width="16" height="16" name="printer" />
            </template>
            Печать
          </YButton>

          <YButton
            class="position-right"
            type="outline"
            v-if="!props.viewOnly"
            @click="state.isEdit = true"
          >
            <template v-slot:left-icon>
              <YIcon width="16" height="16" name="editing" />
            </template>
            Редактировать
          </YButton>
        </template>

        <template v-else>
          <YButton type="outline" @click="cancelEdit">Отменить</YButton>
          <YButton @click="saveCompany">Сохранить</YButton>
        </template>
      </div>
    </div>

    <BanDialog
      :dialogOpen="state.banDialogOpen"
      name="Компания"
      @ban="banCompany"
      @cancel="() => (state.banDialogOpen = false)"
    />
  </YModal>

  <ModalHistoryAction
    v-if="state.historyModal"
    :type="ActionEntityTypes.company"
    :open="state.historyModal"
    :object-id="state.obj.id"
    :name="state.historyActionName"
    @close="state.historyModal = false"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive } from 'vue';
import {
  IAttachmentList,
  IModalCompany
} from '@/components/Company/interfaces/interface';
import { useCompanyStore } from '@/stores/company';
import BanDialog from '@/UI/BanDialog.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import RequisiteTable from '@/components/Contact/RequisiteTable.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import AttachContactComponent from '@/components/Contact/AttachContactComponent.vue';
import SelectAttachment from '@/components/Company/SelectAttachment.vue';
import { EnumCompanyType } from '@sep-erp-server/zod-shared';
import {
  CreateCompanyDtoZodType,
  UpdateCompanyDtoZodType
} from '@sep-erp-server/zod-shared/dist/company';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import CompanyOrders from '@/components/Company/CompanyOrders.vue';
import printJS from 'print-js';
import { showMessage } from '@/utils';

const props = withDefaults(defineProps<IModalCompany>(), {
  viewOnly: false
});

const companyStore = useCompanyStore();

const primetchPlaceholder = computed<string>(() =>
  !state.isEdit ? 'Отсутствует' : 'Введите примечание'
);

const state = reactive({
  openModal: false,
  company: computed(() => companyStore.getOneCompany),
  obj: null,
  banDialogOpen: false,
  isEdit: false,
  action: ActionsEnum.update,
  historyModal: false,
  historyActionName: computed(() => [])
});

onMounted(async () => {
  if (props.id) {
    await companyStore.fetchOneCompany(props.id);
    await companyStore.fetchIncludesCompany(props.id, [
      'documents',
      'shipments',
      'instruments',
      'materials',
      'equipments',
      'inventary',
      'contacts'
    ]);
    state.obj = JSON.parse(JSON.stringify(state.company));
  } else {
    state.action = ActionsEnum.create;
    state.isEdit = true;
    state.obj = {
      name: '',
      inn: '',
      cpp: '',
      description: '',
      type: [],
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
      documents: [],
      contacts: [],
      materials: [],
      equipments: [],
      instruments: [],
      inventary: []
    };
  }
  state.openModal = true;
});

onUnmounted(() => {
  closeModal();
});

const emits = defineEmits(['close']);

const closeModal = () => {
  state.openModal = false;

  setTimeout(() => {
    emits('close');
  }, 100);
};

const unmountAttachment = async (obj: IAttachmentList): Promise<void> => {
  state.obj.materials = obj.materials;
  state.obj.equipments = obj.equipments;
  state.obj.instruments = obj.instruments;
  state.obj.inventary = obj.inventary;
};

const unmountPrint = (): void => {
  requestIdleCallback(() => {
    printJS({
      printable: 'company-info',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: state.company.name || 'Компания',
      font_size: '10pt'
    });
  });
};

const saveCompany = async (): Promise<void> => {
  let isOk: boolean;
  const name = state.obj.name.trim();

  if (!name) {
    showMessage('', 'Наименование не может быть пустым', 'w');
    return;
  }

  if (name.length <= 2) {
    showMessage('', 'Наименование не может быть меньше 3 символов', 'w');
    return;
  }

  const data: CreateCompanyDtoZodType = {
    name: name,
    inn: state.obj.inn,
    cpp: state.obj.cpp,
    description: state.obj.description,
    attention: state.obj.attention,
    type: state.obj.type,
    requisites: state.obj.requisites,
    documentIds: state.obj.documents.map(item => item.id),
    contactIds: state.obj.contacts.map(item => item.id),
    materialIds: state.obj.materials.map(item => item.id),
    equipmentIds: state.obj.equipments.map(item => item.id),
    instrumentIds: state.obj.instruments.map(item => item.id),
    inventaryIds: state.obj.inventary.map(item => item.id)
  };
  if (state.action === ActionsEnum.create) {
    isOk = await companyStore.addCompany(data);
  } else {
    const updatedData: UpdateCompanyDtoZodType = {
      ...data,
      id: state.obj.id
    };
    isOk = await companyStore.updateCompany(updatedData);
  }

  if (isOk) {
    closeModal();
  }
};

const banCompany = (): void => {
  companyStore.deleteCompanyById(props.id);
  state.banDialogOpen = true;
  closeModal();
};

const cancelEdit = (): void => {
  if (state.action === ActionsEnum.create) {
    closeModal();
    return;
  }
  state.obj = JSON.parse(JSON.stringify(state.company));
  state.isEdit = false;
};

const toggleType = (type: EnumCompanyType): void => {
  const index = state.obj.type.indexOf(type);
  if (index === -1) {
    state.obj.type.push(type);
  } else {
    state.obj.type.splice(index, 1);
  }
};
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

h3,
h4,
p {
  margin: 0;
}

h4 {
  font-weight: 400;
  font-size: 18px;
  line-height: 21.78px;
}

.textarea-label {
  margin-top: 15px;
}

.editor-table {
  margin-top: 20px;
}

.right-menu-modal {
  width: 1115px;
  height: 100%;
  display: flex;

  & .company-modal {
    width: 100%;
    height: 100%;

    position: relative;
    padding: 30px 30px 30px 30px;

    display: grid;
    align-content: space-between;

    gap: 32px;

    & .company-modal-content__heading {
      & h3 {
        font-size: 20px;
        font-weight: 700;
      }
    }

    & .company-modal-content__info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-top: 20px;

      & .company-modal-content__info__left {
        & .company-modal-content__info__left__heading {
          display: flex;
          align-items: center;
          gap: 20px;
          & .company-modal-content__inputs__attention {
            display: flex;
            align-items: center;
            gap: 10px;

            & .company-modal-content__inputs__attention__label {
              font-size: 16px;

              color: var(--text-black);
              margin: 0;
              font-weight: normal;
            }
          }

          & .company-modal-content__info__left__history-button {
            height: 40px;
          }
        }

        & .company-modal-content__info__left__textarea {
          margin-top: 7px;
          margin-bottom: 20px;
          --background: #f8f9fd;
        }
      }

      & .company-modal-content__info__right {
        h4 {
          margin-top: 20px;
        }

        & .short-information__information-title {
          font-size: 16px;
        }

        & .short-information__information-text span {
          font-size: 16px;
        }

        & .company-modal-content__info__right__heading {
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: end;
          gap: 20px;

          & > div {
            display: flex;
            align-items: center;
            gap: 5px;
          }

          & :deep(.checkbox-yui-kit) {
            --size: 20px;
          }
        }
      }
    }

    & .company-modal-content__orders {
      margin-top: 20px;
    }
  }

  & .company-modal__buttons {
    position: sticky;
    z-index: 2;
    bottom: 30px;
    background-color: var(--white);
    box-shadow: 0 0 22px 0 #00000012;
    padding: 15px;
    border-radius: 10px;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 20px;

    & .position-right {
      position: absolute;
      right: 15px;
    }
  }
}

.company-modal__buttons :deep(.button-yui-kit) {
  gap: 10px;
}

.company-modal-content__inputs {
  margin-top: 44px;
  grid-auto-flow: row;
  justify-content: normal;
  background-color: var(--blue9);
  border-radius: 8px;
  padding: 15px 20px;
  gap: 5px;
  width: 100%;
  min-height: 118px;

  & > div {
    display: flex;
    gap: 15px;
    align-items: center;

    &:has(.short-information__information-text) {
      align-items: start;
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

:deep(.company-modal-content__inputs fieldset.input-yui-kit) {
  height: 32px;
  width: 100%;
}

:deep(
    .company-modal-content__inputs fieldset.input-yui-kit .input-yui-kit__input
  ) {
  padding-block: 0;
}

:deep(.company-modal-content__info__left__textarea .input-yui-kit__input) {
  height: 118px !important;
}
</style>
