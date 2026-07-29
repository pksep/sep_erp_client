<template>
  <ModalRight
    v-bind="props"
    class="right-menu-modal"
    width="1121px"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    @unmount-close="closeModal"
    @unmount-refresh="loadCompany"
  >
    <template #title>
      <template v-if="!state.isEdit">
        Подробная информация о компании
      </template>

      <template v-else-if="state.action === ActionsEnum.create">
        Создание подробной информации о компании
      </template>

      <template v-else>
        Редактирование подробной информации о компании
      </template>
    </template>
    <div
      v-if="state.entity"
      class="company-modal"
      :data-testid="`${props.dataTestid}-Company`"
    >
      <div
        id="company-content"
        class="company-modal-content"
        :data-testid="`${props.dataTestid}-ModalContent`"
      >
        <div
          class="company-modal-content__info"
          :data-testid="`${props.dataTestid}-ModalCompany-Info`"
        >
          <div
            class="company-modal-content__info__left"
            :data-testid="`${props.dataTestid}-ModalCompany-InfoLeft`"
          >
            <div
              class="company-modal-content__info__left__heading"
              :data-testid="`${props.dataTestid}-ModalCompany-Heading`"
            >
              <YButton
                class="company-modal-content__info__left__history-button no-print"
                size="small"
                type="outline"
                :data-testid="`${props.dataTestid}-ModalCompany-Button`"
                @click="state.historyModal = true"
                >История изменений</YButton
              >

              <div
                v-if="state.isEdit"
                class="company-modal-content__inputs__attention"
                :data-testid="`${props.dataTestid}-ModalCompany-Attention`"
              >
                <label
                  class="company-modal-content__inputs__attention__label"
                  for="attention"
                  :data-testid="`${props.dataTestid}-Attention-Label`"
                  >Выделить в поиске
                </label>
                <YCheckbox
                  id="attention"
                  v-model="state.entity.attention"
                  size="big"
                  :data-testid="`${props.dataTestid}-Attention-Checkbox`"
                />
              </div>
            </div>

            <h4
              class="textarea-label"
              :data-testid="`${props.dataTestid}-Textarea-Title`"
            >
              Примечание
            </h4>
            <YTextarea
              v-model="state.entity.description"
              class="company-modal-content__info__left__textarea initial"
              placeholder="Введите примечание"
              :data-testid="`${props.dataTestid}-Textarea`"
              :readonly="!state.isEdit"
            />

            <section :data-testid="`${props.dataTestid}-MediaSlider`">
              <h4 :data-testid="`${props.dataTestid}-MediaSlider-Title`">
                Медиа файлы
              </h4>
              <AttachFileComponent
                v-model="state.entity.documents"
                :data-testid="`${props.dataTestid}-AttachFileComponent`"
                :editable="state.isEdit"
              />
            </section>
          </div>
          <div
            class="company-modal-content__info__right"
            :data-testid="`${props.dataTestid}-ModalContent-Right`"
          >
            <div
              class="company-modal-content__info__right__heading"
              :data-testid="`${props.dataTestid}-ModalContentRight-Heading`"
            >
              <div :data-testid="`${props.dataTestid}-Heading-Buyers`">
                <label
                  for="provider"
                  :data-testid="`${props.dataTestid}-Provider-Paragraph`"
                >
                  Поставщик
                </label>
                <YCheckbox
                  id="provider"
                  :data-testid="`${props.dataTestid}-Provider-Checkbox`"
                  :disabled="!state.isEdit"
                  :model-value="
                    state.entity.type.includes(EnumCompanyType.provider)
                  "
                  @update:model-value="toggleType(EnumCompanyType.provider)"
                />
              </div>
              <div :data-testid="`${props.dataTestid}-Buyer`">
                <label
                  for="buyer"
                  :data-testid="`${props.dataTestid}-Buyer-Title`"
                >
                  Покупатель
                </label>
                <YCheckbox
                  id="buyer"
                  :data-testid="`${props.dataTestid}-Buyer-Checkbox`"
                  :disabled="!state.isEdit"
                  :model-value="
                    state.entity.type.includes(EnumCompanyType.buyer)
                  "
                  @update:model-value="toggleType(EnumCompanyType.buyer)"
                />
              </div>
              <div :data-testid="`${props.dataTestid}-Diler`">
                <label
                  for="dealer"
                  :data-testid="`${props.dataTestid}-Diler-Paragraph`"
                >
                  Дилер
                </label>
                <YCheckbox
                  id="dealer"
                  :data-testid="`${props.dataTestid}-Diler-Checkbox`"
                  :disabled="!state.isEdit"
                  :model-value="
                    state.entity.type.includes(EnumCompanyType.dealer)
                  "
                  @update:model-value="toggleType(EnumCompanyType.dealer)"
                />
              </div>
            </div>

            <div
              class="short-information__informations"
              :data-testid="`${props.dataTestid}-ShortInformation-Inofrmation`"
            >
              <div
                class="company-modal-content__inputs short-information__information"
                :data-testid="`${props.dataTestid}-ShortInformation-Inputs`"
              >
                <div :data-testid="`${props.dataTestid}-ShortInformation-Name`">
                  <span
                    class="short-information__information-title"
                    :data-testid="`${props.dataTestid}-Name-Title`"
                    >Наименование:</span
                  >
                  <YInput
                    v-if="state.isEdit"
                    v-model="state.entity.name"
                    class="initial"
                    placeholder="Введите Наименование"
                    :data-testid="`${props.dataTestid}-Name-Input`"
                  />
                  <div
                    v-else
                    class="short-information__information-text"
                    :data-testid="`${props.dataTestid}-entity-Name`"
                  >
                    <span>{{ state.entity.name }}</span>
                  </div>
                </div>
                <div :data-testid="`${props.dataTestid}-Inn`">
                  <span
                    class="short-information__information-title"
                    :data-testid="`${props.dataTestid}-Inn-Title`"
                    >ИНН:</span
                  >
                  <YInput
                    v-if="state.isEdit"
                    v-model="state.entity.inn"
                    class="initial"
                    placeholder="Введите ИНН"
                    :data-testid="`${props.dataTestid}-Inn-Input`"
                  />
                  <div
                    v-else
                    class="short-information__information-text"
                    :data-testid="`${props.dataTestid}-Text-Object`"
                  >
                    <span :data-testid="`${props.dataTestid}-Object-Text`">{{
                      state.entity.inn
                    }}</span>
                  </div>
                </div>
                <div :data-testid="`${props.dataTestid}-Kpp`">
                  <span
                    class="short-information__information-title"
                    :data-testid="`${props.dataTestid}-Kpp-Title`"
                    >КПП:</span
                  >
                  <YInput
                    v-if="state.isEdit"
                    v-model="state.entity.cpp"
                    class="initial"
                    placeholder="Введите КПП"
                    :data-testid="`${props.dataTestid}-Kpp-Input`"
                  />
                  <div
                    v-else
                    class="short-information__information-text"
                    :data-testid="`${props.dataTestid}-Kpp-Object`"
                  >
                    <span :data-testid="`${props.dataTestid}-Object-Kpp`">{{
                      state.entity.cpp
                    }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div :data-testid="`${props.dataTestid}-Requistes`">
              <h4 :data-testid="`${props.dataTestid}-Requistes-Title`">
                Реквизиты
              </h4>
              <RequisiteTable
                v-model="state.entity.requisites"
                :data-testid="`${props.dataTestid}-Requistes-Table`"
                :editable="state.isEdit"
              />
            </div>

            <div :data-testid="`${props.dataTestid}-Contacts`">
              <h4 :data-testid="`${props.dataTestid}-Contacts-Title`">
                Контакты
              </h4>
              <AttachContactComponent
                v-model="state.entity.contacts"
                :data-testid="`${props.dataTestid}-AttachContactComponent`"
                :editable="state.isEdit"
              />
            </div>
          </div>
        </div>

        <div
          v-if="state.entity.type.length > 0"
          class="company-modal-content__orders"
          :data-testid="`${props.dataTestid}-CompanyOrders-Wrapper`"
        >
          <CompanyOrders
            :key="`company-orders-${props.id || 0}-${state.ordersRefreshKey}`"
            :company-id="props.id || null"
            :data-testid="`${props.dataTestid}-CompanyOrders`"
            :refresh-key="state.ordersRefreshKey"
            :type="state.entity.type"
            @unmount-select-delivery="unmountSelectDelivery"
          />

          <div
            v-if="!state.isEdit"
            class="company-modal-content__orders__buttons no-print"
            :data-testid="`${props.dataTestid}-CompanyOrders-Buttons`"
          >
            <YButton
              size="small"
              type="primary"
              :data-testid="`${props.dataTestid}-Buttons-ArchiveDelivery`"
              :disabled="isDisabledArchiveDelivery"
              @click="state.deliveryBanDialogOpen = true"
            >
              <template #left-icon>
                <YIcon height="16" name="archive" width="16" />
              </template>
              Архив
            </YButton>
          </div>
        </div>

        <div
          class="company-modal-content__attachment"
          :data-testid="`${props.dataTestid}-Attachment-Select`"
        >
          <SelectAttachment
            v-model="state.entity"
            :data-testid="`${props.dataTestid}-SelectAttachment`"
            :editable="state.isEdit"
            @unmount="unmountAttachment"
          />
        </div>
      </div>
      <div
        v-if="!state.isEdit"
        class="company-modal__buttons no-print"
        :data-testid="`${props.dataTestid}-Company-Buttons`"
      >
        <YButton
          type="outline"
          :data-testid="`${props.dataTestid}-Buttons-Cancel`"
          @click="closeModal"
          >Отменить</YButton
        >
        <YButton
          :data-testid="`${props.dataTestid}-Buttons-Print`"
          @click="handlePrint"
        >
          <template #left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>
          Печать
        </YButton>
        <YButton
          v-if="!props.viewOnly"
          class="position-right"
          type="outline"
          :data-testid="`${props.dataTestid}-Buttons-Edit`"
          @click="state.isEdit = true"
        >
          <template v-slot:left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>
      </div>

      <div
        v-else
        class="company-modal__buttons"
        :data-testid="`${props.dataTestid}-Companies-Buttons`"
      >
        <YButton
          type="outline"
          :data-testid="`${props.dataTestid}-CompaniesButtons-Cancel`"
          @click="cancelEdit"
          >Отменить</YButton
        >

        <YButton
          :data-testid="`${props.dataTestid}-CompaniesButtons-Save`"
          @click="saveCompany"
          >Сохранить</YButton
        >

        <YButton
          class="position-right"
          type="outline"
          :data-testid="`${props.dataTestid}-CompaniesButtons-Remove`"
          @click="state.banDialogOpen = true"
        >
          <template v-slot:left-icon>
            <YIcon height="18" name="archive" width="18" /> </template
          >Архив</YButton
        >
      </div>
    </div>

    <ModalConfirm
      :open="state.deliveryBanDialogOpen"
      @unmount-close="state.deliveryBanDialogOpen = false"
      @unmount-confirm="banDelivery"
    >
      <template #title>Архив</template>

      <template #default>
        Вы уверены, что хотите перенести выбранную поставку в архив?
      </template>
    </ModalConfirm>

    <ModalConfirm
      :open="state.banDialogOpen"
      @unmount-close="state.banDialogOpen = false"
      @unmount-confirm="banCompany"
    >
      <template #title>Архив</template>

      <template #default>
        Вы уверены, что хотите перенести в архив “Компания”?
      </template>
    </ModalConfirm>

    <ModalHistoryAction
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="state?.entity?.id"
      :name="state.historyActionName"
      :open="state.historyModal"
      :type="ActionEntityTypes.company"
      @unmount-close="state.historyModal = false"
    />
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, onUnmounted, reactive, watch } from 'vue';
import {
  IAttachmentList,
  IModalCompany
} from '@/components/Company/interfaces/interface';
import { useCompanyStore } from '@/stores/company';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import RequisiteTable from '@/components/Contact/RequisiteTable.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import AttachContactComponent from '@/components/Contact/AttachContactComponent.vue';
import SelectAttachment from '@/components/Company/SelectAttachment.vue';
import type { IModelDeliveriesExtended } from '@/api/interface/delivery.interface';
import {
  EnumCompanyType,
  EnumStatusOrder,
  ModelDocuments,
  CreateCompanyDtoZodType,
  UpdateCompanyDtoZodType
} from '@pksep/zod-shared';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import { ActionEntityTypes } from '@pksep/zod-shared';
import CompanyOrders from '@/components/Company/CompanyOrders.vue';
import ModalRight from '@/UI/ModalRight.vue';
import printJS from 'print-js';
import useDelivery from '@/api/delivery';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const props = withDefaults(defineProps<IModalCompany>(), {
  viewOnly: false,
  dataTestid: 'ModalCompany'
});

const companyStore = useCompanyStore();
const { fetchBannedDelivery } = useDelivery();

const state = reactive({
  company: computed(() => companyStore.getOneCompany),
  entity: null,
  isFetchError: false,
  banDialogOpen: false,
  deliveryBanDialogOpen: false,
  isEdit: false,
  action: ActionsEnum.update,
  historyModal: false,
  historyActionName: computed(() => []),
  ordersRefreshKey: 0,
  selectedDelivery: null as IModelDeliveriesExtended | null
});

const isDisabledArchiveDelivery = computed<boolean>(
  () =>
    !state.selectedDelivery?.id ||
    Boolean(state.selectedDelivery?.ban) ||
    ![EnumStatusOrder.overdue, EnumStatusOrder.ordered].includes(
      state.selectedDelivery?.status_computed || null
    )
);

/** Загружает основную компанию и её включения. */
const loadCompany = async (): Promise<void> => {
  // Не выполняем загрузку в режиме создания.
  if (!props.id) return;
  // Сохраняем текущую сущность для восстановления после ошибки обновления.
  const previousEntity = state.entity;
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  try {
    // Сначала загружаем базовую сущность, затем include.
    const company = await companyStore.fetchOneCompany(props.id);
    if (!company) {
      state.isFetchError = true;
      return;
    }
    await companyStore.fetchIncludesCompany(props.id, [
      'documents',
      'instruments',
      'materials',
      'equipments',
      'inventary',
      'contacts'
    ]);

    state.entity = JSON.parse(JSON.stringify(state.company));
    state.ordersRefreshKey += 1;
    state.selectedDelivery = null;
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
  () => props.open,
  async () => {
    if (!props.open) {
      // При закрытии сбрасываем состояние ошибки.
      state.isFetchError = false;
      return;
    }
    if (props.id) {
      // В режиме просмотра и редактирования загружаем компанию.
      await loadCompany();
    } else {
      state.action = ActionsEnum.create;
      state.isEdit = true;
      state.entity = {
        name: '',
        inn: '',
        cpp: '',
        description: '',
        type: [],
        attention: false,
        requisites: [
          {
            title: {
              type: 'phone'
            },
            value: ''
          },
          {
            title: {
              type: 'email'
            },
            value: ''
          },
          {
            title: {
              type: 'telegram'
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
              type: 'address'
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
      state.selectedDelivery = null;
    }
  }
);

const emits = defineEmits(['close']);

const closeModal = () => {
  emits('close');
  if (state.isEdit) {
    cancelEdit();
  }

  state.selectedDelivery = null;
  state.deliveryBanDialogOpen = false;
};

const unmountAttachment = async (entity: IAttachmentList): Promise<void> => {
  state.entity.materials = entity.materials;
  state.entity.equipments = entity.equipments;
  state.entity.instruments = entity.instruments;
  state.entity.inventary = entity.inventary;
};

const cancelEdit = (): void => {
  state.isEdit = false;
  if (state.action === ActionsEnum.create) {
    closeModal();
    return;
  }
  state.entity = JSON.parse(JSON.stringify(state.company));
};

const saveCompany = async (): Promise<void> => {
  let isOk: boolean;
  const data: CreateCompanyDtoZodType = {
    name: state.entity.name,
    inn: state.entity.inn,
    cpp: state.entity.cpp,
    description: state.entity.description,
    attention: state.entity.attention,
    type: state.entity.type,
    requisites: state.entity.requisites,
    documentIds: state.entity.documents.map(item => item.id),
    contactIds: state.entity.contacts.map(item => item.id),
    materialIds: state.entity.materials.map(item => item.id),
    equipmentIds: state.entity.equipments.map(item => item.id),
    instrumentIds: state.entity.instruments.map(item => item.id),
    inventaryIds: state.entity.inventary.map(item => item.id)
  };
  if (state.action === ActionsEnum.create) {
    isOk = await companyStore.addCompany(data);
  } else {
    const updatedData: UpdateCompanyDtoZodType & {
      documents: ModelDocuments[];
    } = {
      ...data,
      id: state.entity.id,
      documents: state.entity.documents
    };
    isOk = await companyStore.updateCompany(updatedData);
  }

  if (isOk) {
    cancelEdit();
    closeModal();
  }
};

/**
 * Обрабатывает выбор поставки в таблице компании.
 * @param delivery
 */
const unmountSelectDelivery = (
  delivery: IModelDeliveriesExtended | null
): void => {
  // Сохраняем выбранную поставку для управления кнопкой Архив.
  state.selectedDelivery = delivery;
};

/**
 * Архивирует выбранную поставку поставщика.
 */
const banDelivery = async (): Promise<void> => {
  // Если поставка не выбрана, просто закрываем confirm.
  if (!state.selectedDelivery?.id) {
    state.deliveryBanDialogOpen = false;
    return;
  }

  const deliveryId = state.selectedDelivery.id;
  try {
    const result = await fetchBannedDelivery(deliveryId);

    if (!result) {
      showMessage('', 'Произошла ошибка при архивировании поставки', 'e');
      return;
    }

    // Обновляем архивированную поставку в текущем списке,
    // чтобы строка осталась в таблице с новым статусом.
    state.selectedDelivery = {
      ...state.selectedDelivery,
      ...result
    };
    state.ordersRefreshKey += 1;

    showMessage('Успешно', 'Поставка успешно отправлена в архив', 's');
  } catch {
    showMessage('', 'Произошла ошибка при архивировании поставки', 'e');
  } finally {
    // Закрываем модальное подтверждение после завершения запроса.
    state.deliveryBanDialogOpen = false;
  }
};

const banCompany = (): void => {
  companyStore.deleteCompanyById(props.id);
  state.banDialogOpen = true;
  closeModal();
};

const toggleType = (type: EnumCompanyType): void => {
  const index = state.entity.type.indexOf(type);
  if (index === -1) {
    state.entity.type.push(type);
  } else {
    state.entity.type.splice(index, 1);
  }
};

const handlePrint = (): void => {
  const style = document.createElement('style');
  style.textContent = `
    .no-print { display: none !important; }
  `;
  document.head.appendChild(style);

  printJS({
    printable: 'company-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Компания'
  });
  style.remove();
};

onUnmounted(() => {
  closeModal();
});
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

.right-menu-modal {
  display: grid;

  & .company-modal {
    width: 100%;
    height: 100%;

    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 30px;

    & .company-modal-content {
      outline: none;
      width: 100%;
      display: grid;
      align-content: start;

      & .company-modal-content__heading {
        & h3 {
          font-size: 20px;
        }
      }

      & .company-modal-content__info {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;

        & .company-modal-content__info__left {
          & .company-modal-content__info__left__heading {
            display: flex;
            align-items: center;
            gap: 20px;
            & .company-modal-content__inputs__attention {
              display: flex;
              align-items: center;
              gap: 5px;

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
            height: 136px;
            --background: var(--background-light-color);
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

        & .company-modal-content__orders__buttons {
          margin-top: 15px;
          display: flex;
          justify-content: flex-end;
        }
      }
    }

    & .company-modal__buttons {
      box-shadow: 0 0 22px 0 #00000012;
      background-color: var(--white);
      padding: 15px;
      border-radius: 10px;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 20px;
      position: sticky;
      bottom: 30px;
      z-index: 10;

      & .position-right {
        position: absolute;
        right: 15px;
      }
    }
  }
}

.company-modal-content__inputs {
  margin-top: 44px;
  grid-auto-flow: row;
  justify-content: normal;
  background-color: var(--background-light-color);
  border-radius: 8px;
  padding: 15px 20px;
  gap: 5px;
  width: 100%;
  min-height: 118px;
  line-height: 32px;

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
  --background: var(--background-light-color);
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
