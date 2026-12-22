<template>
  <ModalRight
    class="modal-history-action"
    data-tour-id="ModalHistoryAction-Main"
    width="755px"
    :data-testid="props.dataTestid"
    :open="props.open"
    @unmount-close="handleClose"
    @unmount-support="startThisTour"
  >
    <template #title> История изменений </template>

    <template #default>
      <div
        ref="modalHistoryActionContent"
        class="modal-history-action__content"
      >
        <div
          v-if="typeof props.name === 'string'"
          class="modal-history-action__information"
        >
          <span class="modal-history-action__information-title">
            {{ props.name }}
          </span>
        </div>

        <div
          v-for="(name, inx) of props.name"
          v-else-if="Boolean(props.name)"
          :key="name.key"
          class="modal-history-action__information"
          :data-testid="`${props.dataTestid}-Information${inx}`"
        >
          <span
            class="modal-history-action__information-title"
            :data-testid="`${props.dataTestid}-Information-Title${inx}`"
          >
            Тип сущности:
          </span>

          <span
            class="modal-history-action__information-text"
            :data-testid="`${props.dataTestid}-Information-Text${inx}`"
          >
            {{ name.value }}
          </span>
        </div>

        <div v-if="isExtensionType" class="modal-history-action__filters">
          <YCalendar
            class="modal-history-action__calendar"
            data-tour-id="ModalHistoryAction-DateRange"
            is-range
            last-date
            :range
            @change="handleChange"
          />

          <div class="modal-history-action__filters-rows">
            <FilterUser
              v-model="state.responsibleId"
              class="modal-history-action__filter"
              data-tour-id="ModalHistoryAction-Filter-Filtr1-1"
            />

            <FilterActionType
              v-model="state.choosenCategory"
              class="modal-history-action__filter"
              data-tour-id="ModalHistoryAction-Filter-Filtr2-2"
            />

            <YButton
              class="modal-history-action__button"
              data-tour-id="ModalHistoryAction-Button-Sbrosit-1"
              size="small"
              :disabled="isDisabledResetButton"
              @click="handleResetButton"
            >
              Сбросить
            </YButton>
          </div>
        </div>

        <YTable
          v-if="stateActions.actions.length || stateActions.isErrorFetch"
          class="modal-history-action__table table-action__table"
          data-tour-id="ModalHistoryAction-Table"
          :data-testid="`${props.dataTestid}-Table`"
          :is-error="stateActions.isErrorFetch"
          @error-handler="retryFetchActions"
          @unmount-scroll="formatedCallPagination"
        >
          <template #head>
            <YHeadTableRow
              class="modal-history-action__head-row"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <YTableTh
                class="modal-history-action__th modal-history-action__th_date"
                data-tour-id="ModalHistoryAction-Column-DataIVremya-1"
                width="160"
                :data-testid="`${props.dataTestid}-Thead-Date`"
              >
                Дата и время
              </YTableTh>

              <YTableTh
                class="modal-history-action__th modal-history-action__th_user"
                data-tour-id="ModalHistoryAction-Column-Sotrudnik-2"
                width="130"
                :data-testid="`${props.dataTestid}-Thead-User`"
              >
                Сотрудник
              </YTableTh>

              <YTableTh
                v-if="isExtensionType"
                class="modal-history-action__th modal-history-action__th_type"
                data-tour-id="ModalHistoryAction-Column-TipSuschnosti-3"
                width="150"
                :data-testid="`${props.dataTestid}-Thead-Type`"
              >
                Тип сущности
              </YTableTh>

              <YTableTh
                class="modal-history-action__th modal-history-action__th_job"
                data-tour-id="ModalHistoryAction-Column-Deistvie-4"
                width="258"
                :data-testid="`${props.dataTestid}-Thead-Action`"
              >
                Действие
              </YTableTh>
            </YHeadTableRow>
          </template>

          <template #body>
            <YTableRow
              v-for="action in stateActions.actions"
              :key="action.id"
              class="modal-history-action__row"
              :data-testid="`${props.dataTestid}-Tbody-TableRow${action.id}`"
            >
              <YTableTd class="modal-history-action__td">
                {{ parseDateHandle(action.createdAt) }}
              </YTableTd>

              <YTableTd
                v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
                class="modal-history-action__td link"
                @click="handleOpenUserModal(action?.user?.id)"
              >
                {{ action?.user?.login }}
              </YTableTd>

              <YTableTd v-if="isExtensionType" class="modal-history-action__td">
                <div class="modal-history-action__wrapper">
                  <YBadges
                    type="blue"
                    disabled
                    :text="$tt('entityNames', action?.type_object)"
                  />
                </div>
              </YTableTd>

              <YTableTd class="modal-history-action__td">
                <template
                  v-for="(text, idx) in action.parsedActionsText"
                  :key="idx"
                >
                  <div
                    v-html="formatActionDates(text)"
                    class="modal-history-action__text"
                  />

                  <template v-if="idx !== action.parsedActionsText.length - 1"
                    >, <br
                  /></template>
                </template>
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>

        <p v-else class="center">Нет сохраненных действий пользователей</p>

        <MiniLoader v-if="state.loader" />

        <ModalCompany
          v-if="state.isShowCompanyModal"
          :id="state.selectedEntityId"
          view-only
          @close="unmountCloseModal"
        />

        <ModalOpenFile
          :open="state.isShowFileModal"
          :parametrs="state.selectedFile"
          @unmount="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedEntityId"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedEntityId"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedEntityId"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedEntityId"
          :open="state.isShowMaterialModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalInventary
          :id="state.selectedEntityId"
          :open="state.isShowInventaryModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalEquipment
          :id="state.selectedEntityId"
          :open="state.isShowEquipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalInstrumentInformation
          :id="state.selectedEntityId"
          :open="state.isShowInstrumentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalUpComing
          :open="state.isShowWaybillModal"
          :waybill-id="state.selectedEntityId"
          @unmount-close="unmountCloseModal"
        />

        <ModalUserInfo
          :id="state.selectedEntityId"
          :open="state.isShowUserModal"
          @unmount-close="unmountCloseModal"
        />
      </div>
    </template>

    <template #bottom>
      <div class="modal-history-action__bottom">
        <YButton
          class="modal-history-action__button"
          data-tour-id="ModalHistoryAction-Button-Zakryt-2"
          type="outline"
          @click="handleClose"
        >
          Закрыть
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalHistoryActionTour } from './modal-history-action.tour';
/**
 * [TemplateDiscovery]:
 * Склад => заказано у поставщиков => создать заказ => поставщик
 * [DiscoveryConditions]:
 * Кликнул на "добавить заказ" => "поставщик"
 */

import { computed, reactive, useTemplateRef, watch } from 'vue';
import {
  ActionEntityTypes,
  ActionWithParsedTextType,
  IActionKeyItem,
  IActionText,
  ModelDocuments,
  parseDate
} from '@pksep/zod-shared';
import type { IModalHistoryActionProps } from './interfaces/interfaces.ts';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import { areDatesEqual, showMessage } from '@/utils';
import { formatActionDates } from '@/utils/date/format-action-dates';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalEquipment from '@/components/Equipment/ModalInformation.vue';
import ModalInventary from '@/components/Inventary/ModalInformation.vue';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';
import FilterActionType from '@/UI/Filters/FilterActionType.vue';
import useCalendar from '@/extensions/use-calendar';
import { isClientError } from '@pksep/reqi';
import FilterUser from '@/UI/Filters/FilterUser.vue';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import useActionTable from '@/extensions/actions/use-action-table';
import { IRangeForDatePicker } from '@/utils/interface';
import useDocuments from '@/api/documents';
import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';

const handleClose = () => {
  closeModal();
};

const { fetchFileById } = useDocuments();

const props = withDefaults(defineProps<IModalHistoryActionProps>(), {
  dataTestid: 'ModalHistoryAction'
});
const emits = defineEmits<IYModalEmit>();

const defaultRange: IRangeForDatePicker = {
  start: new Date(),
  end: new Date()
};

const {
  range,
  handleChange,
  reset: resetRange
} = useCalendar({
  defaultRange
});

const {
  state: stateActions,
  fetchActions: fetchActionsTable,
  retryLastFetch,
  clearActions,
  callPagination
} = useActionTable();

const state = reactive<{
  openModal: boolean;
  loader: boolean;
  offset: number;
  isScrolling: boolean;
  isShowCompanyModal: boolean;
  isShowFileModal: boolean;
  isShowDetalModal: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowMaterialModal: boolean;
  isShowInventaryModal: boolean;
  isShowEquipmentModal: boolean;
  isShowInstrumentModal: boolean;
  isShowWaybillModal: boolean;
  isShowUserModal: boolean;
  selectedEntityId: number | null;
  selectedFile: ModelDocuments | null;
  choosenCategory: ActionEntityTypes | null;
  responsibleId: string[];
}>({
  openModal: false,
  loader: false,
  offset: 0,
  isScrolling: false,
  isShowCompanyModal: false,
  isShowFileModal: false,
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowMaterialModal: false,
  isShowInventaryModal: false,
  isShowEquipmentModal: false,
  isShowInstrumentModal: false,
  isShowWaybillModal: false,
  isShowUserModal: false,
  selectedEntityId: null,
  selectedFile: null,
  choosenCategory: null,
  responsibleId: []
});

const allowedExtensionType = [
  ActionEntityTypes.product,
  ActionEntityTypes.detal,
  ActionEntityTypes.cbed,
  ActionEntityTypes.material,
  ActionEntityTypes.instrument,
  ActionEntityTypes.equipment,
  ActionEntityTypes.inventary
];

const contentRef = useTemplateRef('modalHistoryActionContent');

const isExtensionType = computed(() =>
  allowedExtensionType.includes(props.type)
);

const isDisabledResetButton = computed(() => {
  let isDefault = true;

  if (isDefault)
    isDefault =
      (state.choosenCategory as string) === '' ||
      state.choosenCategory === null;

  if (isDefault)
    isDefault =
      areDatesEqual(new Date(), range.value.start) &&
      areDatesEqual(new Date(), range.value.end);

  if (isDefault) isDefault = state.responsibleId.length === 0;

  return isDefault;
});

const unmountCloseModal = (): void => {
  state.isShowCompanyModal = false;
  state.isShowFileModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowCbedModal = false;
  state.isShowMaterialModal = false;
  state.isShowInventaryModal = false;
  state.isShowEquipmentModal = false;
  state.isShowInstrumentModal = false;
  state.isShowWaybillModal = false;
  state.isShowUserModal = false;
  state.selectedEntityId = null;
  state.selectedFile = null;
};

watch([() => state.responsibleId, () => state.choosenCategory, range], () => {
  // Возвращаемся к первой странице, сохраняя текущие строки до успешного ответа.
  state.offset = 0;
  stateActions.page = 0;

  // Загружаем историю с актуальными фильтрами.
  fetchActions();
});

/**
 * Загружает историю действий с текущими фильтрами или повторяет неудачный запрос.
 */
const fetchActions = async (): Promise<void> => {
  // Показываем локальный loader на время первоначальной и повторной загрузки.
  state.loader = true;

  try {
    // Подготавливаем выбранных ответственных для параметров запроса.
    const usersIds = state.responsibleId.length
      ? state.responsibleId.map(Number)
      : undefined;

    // Нормализуем пустое значение фильтра типа действия.
    const type =
      (state.choosenCategory as string) === '' ? null : state.choosenCategory;

    // Первую страницу заменяем, последующие страницы добавляем к текущим строкам.
    const isLoaded = await fetchActionsTable(
      {
        typeObject: props.type,
        idObject: props.entityId,
        offset: state.offset,
        responsibleId: usersIds,
        rangeDate: isExtensionType.value ? range.value : null,
        relativeActionType: type
      },
      stateActions.page === 0
    );

    // Не обновляем обработчики ссылок, если запрос завершился ошибкой.
    if (!isLoaded) return;

    // Переподключаем обработчики к новым текстовым ссылкам таблицы.
    setEventOnMarks();
  } finally {
    // Гарантированно скрываем loader после завершения запроса.
    state.loader = false;
  }
};

/**
 * Повторяет точный запрос истории, который завершился ошибкой.
 */
const retryFetchActions = async (): Promise<void> => {
  // Показываем loader на время повторной загрузки страницы.
  state.loader = true;

  try {
    // Повторяем запрос с сохраненными страницей и фильтрами.
    const isLoaded = await retryLastFetch();

    // После успешного refresh подключаем ссылки в обновленных строках.
    if (isLoaded) setEventOnMarks();
  } finally {
    // Гарантированно скрываем loader после завершения refresh.
    state.loader = false;
  }
};

const handleOpenCompanyModal = (id: number): void => {
  state.selectedEntityId = id;
  state.isShowCompanyModal = true;
};

const handleOpenFileModal = async (id: number): Promise<void> => {
  try {
    const document = await fetchFileById(id);
    state.selectedFile = document;
    state.isShowFileModal = true;
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const handleOpenDetalModal = (id: number): void => {
  state.isShowDetalModal = true;
  state.selectedEntityId = id;
};

const handleOpenProductModal = (id: number): void => {
  state.isShowProductModal = true;
  state.selectedEntityId = id;
};

const handleOpenCbedModal = (id: number): void => {
  state.isShowCbedModal = true;
  state.selectedEntityId = id;
};

const handleOpenMaterialModal = (id: number): void => {
  state.isShowMaterialModal = true;
  state.selectedEntityId = id;
};

const handleOpenInventaryModal = (id: number): void => {
  state.isShowInventaryModal = true;
  state.selectedEntityId = id;
};

const handleOpenEquipmentModal = (id: number): void => {
  state.isShowEquipmentModal = true;
  state.selectedEntityId = id;
};

const handleOpenInstrumentModal = (id: number): void => {
  state.isShowInstrumentModal = true;
  state.selectedEntityId = id;
};

const handleOpenWaybillModal = (id: number): void => {
  state.isShowWaybillModal = true;
  state.selectedEntityId = id;
};

const handleOpenUserModal = (id?: number): void => {
  if (!id) return;
  state.selectedEntityId = id;
  state.isShowUserModal = true;
};

/** сбрасывает фильтры */
const handleResetButton = (): void => {
  state.choosenCategory = null;
  state.responsibleId = [];
  resetRange();
};

const setEventOnMarks = (): void => {
  if (!contentRef.value) return;

  // Получаем все марки в модальном окне
  const marks = contentRef.value.querySelectorAll('mark');

  if (!marks || marks.length === 0) return;
  // Получаем все замещенные ключи
  const keys = getKeysArray(stateActions.actions);

  marks.forEach(mark => {
    // находим ключ для марки
    const key = mark.dataset.key;

    // Находим объект ключа марки
    const keyItem = keys.find(item => item.key === key);
    if (!keyItem) return;

    const setLinkClass = (): void => {
      mark.classList.add('link');
    };

    const openModalDecorator = <T extends (id: number) => void>(
      calle: T
    ): void => {
      mark.addEventListener('click', () => {
        calle(keyItem.entityId);
      });
      setLinkClass();
    };

    // в заваисимости от типа сущности устанавливаем обработчик открытия модального окна
    switch (keyItem.entityType) {
      case ActionEntityTypes.company:
        openModalDecorator(handleOpenCompanyModal);
        break;

      case ActionEntityTypes.document:
        openModalDecorator(handleOpenFileModal);
        break;

      case ActionEntityTypes.detal:
        openModalDecorator(handleOpenDetalModal);
        break;

      case ActionEntityTypes.product:
        openModalDecorator(handleOpenProductModal);
        break;

      case ActionEntityTypes.cbed:
        openModalDecorator(handleOpenCbedModal);
        break;

      case ActionEntityTypes.material:
        openModalDecorator(handleOpenMaterialModal);
        break;

      case ActionEntityTypes.inventary:
        openModalDecorator(handleOpenInventaryModal);
        break;

      case ActionEntityTypes.equipment:
        openModalDecorator(handleOpenEquipmentModal);
        break;

      case ActionEntityTypes.instrument:
        openModalDecorator(handleOpenInstrumentModal);
        break;

      case ActionEntityTypes.waybill:
        openModalDecorator(handleOpenWaybillModal);
        break;

      default:
        mark.addEventListener('click', () => {
          showMessage('', 'Невозможно открыть модальное окно', 'i');
        });
        break;
    }
  });
};

/**
 * Получаем массив ключей, связанных с сущностнями
 * @param actions
 */
const getKeysArray = (
  actions: (ActionWithParsedTextType & { action: IActionText[] })[]
): IActionKeyItem[] => {
  return (
    actions
      // Фильтруем действия, где есть ключ
      .filter(action => {
        let isKeyExist = false;
        action.action.forEach(item => {
          if (!isKeyExist) {
            isKeyExist = item.keys?.length !== 0;
          }
        });

        return isKeyExist;
      })
      //  приводим массив к плоскому состоянию
      .flatMap(action => {
        return action.action.map(item => item.keys);
      })
      .flat()
  );
};

const formatedCallPagination = (event: Event): void => {
  const type =
    (state.choosenCategory as string) === '' ? null : state.choosenCategory;
  const usersIds = state.responsibleId.length
    ? state.responsibleId.map(id => Number(id))
    : undefined;

  callPagination(event, {
    typeObject: props.type,
    idObject: props.entityId,
    offset: state.offset,
    responsibleId: usersIds,
    rangeDate: isExtensionType.value ? range.value : null,
    relativeActionType: type
  });
};

const reset = (): void => {
  handleResetButton();
  clearActions();
};

const closeModal = () => {
  emits('unmount-close');
};

const parseDateHandle = str => {
  return str && parseDate(new Date(str));
};

watch(
  () => props.open,
  async () => {
    if (!props.entityId) {
      return closeModal();
    }
    if (props.open) {
      await fetchActions();

      state.openModal = true;
    } else {
      reset();
    }
  }
);

const { startThisTour } = useTour(
  'modal-history-action-tour',
  modalHistoryActionTour
);
</script>

<style scoped>
.modal-history-action {
  width: min(760px, 100vw);
  max-width: 100vw;
}

.modal-history-action :deep(.modal-yui-kit__modal-content) {
  max-width: 100%;
}

.modal-history-action__information-title {
  color: var(--text-brand);
}

.modal-history-action__information {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 15px;

  & span {
    font-size: 18px;
  }
}

tr.table-yui-kit__tr {
  & th.table-yui-kit__th {
    padding-block: 10px;
  }
  & td.table-yui-kit__td {
    text-align: left;
  }
}

tbody tr.table-yui-kit__tr:first-child {
  & td.table-yui-kit__td {
    padding-block: 11px;
  }
}

.modal-history-action__table {
  max-height: calc(100vh - 370px);
}

.modal-history-action__table th {
  height: 40px;
}

:deep(.modal-right__main_with-bottom) {
  --modal-right-vertical-padding: 0px;
}

:deep(.table-yui-kit__td p) {
  margin: 0;
}

.modal-history-action__text {
  display: inline-block;
}

.modal-history-action__filters {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.modal-history-action__filters-rows {
  display: flex;

  gap: 10px;
}

.modal-history-action__button {
  box-sizing: border-box;
  height: 44px;
  min-height: 44px;
  padding-block: 0;
}

.modal-history-action__filter {
  width: auto;
  --filter-padding: 11px 10px;
}

.modal-history-action__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-history-action__calendar :deep(.button-yui-kit) {
  padding: 0;
  min-height: auto;
}

.modal-history-action__wrapper {
  display: flex;
  justify-content: center;
}

.modal-history-action__bottom {
  display: flex;
  justify-content: center;
}

.modal-history-action__table td {
  height: 40px;
}
</style>
