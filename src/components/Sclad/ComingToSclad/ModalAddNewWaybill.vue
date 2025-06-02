<template>
  <WaybillTemplateModal
    :description="state.description"
    :documents="state.documents"
    v-bind="props"
    width="1255px"
    is-edit
    @unmount-close="unmountClose"
    @unmount-unmounted="unmountUnmounted"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-description="unmountDescription"
    @unmount-documents="unmountDocuments"
  >
    <template #title>Создать приход. {{ titleLable }}</template>

    <template #default>
      <div class="modal-add-new-waybill__main">
        <p class="modal-add-new-waybill__provider-label">
          <span class="modal-add-new-waybill__provider-title">
            Поставщик:
          </span>

          <span class="modal-add-new-waybill__provider">
            {{ props.type }}
          </span>
        </p>

        <div class="modal-add-new-waybill__table-wrapper">
          <ContrastBlock class="modal-add-new-waybill__block">
            <div class="modal-add-new-waybill__block-title">
              Потенциальные от {{ props.type }}
            </div>

            <ComingTable
              v-if="props.type !== WaybilTypeComingEnums.provider"
              :comings="state.allComing"
              :hide-ids="choosedIdsComing"
              :type="props.type"
              class="modal-add-new-waybill__table"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectComing"
            />
          </ContrastBlock>

          <YButton
            class="modal-add-new-waybill__button"
            :disabled="!isDisabled"
            @click="handleChoseComings"
          >
            <template #left-icon>
              <YIcon
                class="modal-add-new-waybill__icon"
                name="plus16"
                width="16"
                height="16"
              />
            </template>

            <template #default> Добавить </template>
          </YButton>
        </div>

        <div
          v-if="state.choosedComing.length"
          class="modal-add-new-waybill__block"
        >
          <div class="modal-add-new-waybill__block-title">
            Выбранные позиции
          </div>

          <ComingSelectedTable
            :comings="state.choosedComing"
            class="modal-add-new-waybill__selected-table"
            @unmount-delete="unmountDeleteChoosed"
          />
        </div>
      </div>

      <Loader v-if="state.loader" data-testid="ModalAddNewWaybill-Loader" />
    </template>

    <template #bottom>
      <div class="modal-add-new-waybill__buttons">
        <YButton
          class="modal-add-new-waybill__button"
          type="outline"
          @click="unmountClose"
        >
          Отменить
        </YButton>

        <YButton
          class="modal-add-new-waybill__button"
          :disabled="!hasAccess"
          @click="handleCreateWaybill"
        >
          Добавить
        </YButton>
      </div>
    </template>
  </WaybillTemplateModal>
</template>

<script setup lang="ts">
import ComingSelectedTable from '@/components/Sclad/ComingToSclad/ComingSelectedTable.vue';
import ComingTable from '@/components/Sclad/ComingToSclad/ComingTable.vue';
import useComingAssembleTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-assemble-table';
import useComingMetalloworkingTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-metalloworking-table';
import {
  IComing,
  IModalAddNewWaybillEmit,
  IModalAddNewWaybillProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import WaybillTemplateModal from '@/components/Sclad/ComingToSclad/WaybillTemplateModal.vue';
import { useAuthStore } from '@/stores/auth';
import { useWaybillsStore } from '@/stores/waybills';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import { showMessage } from '@/utils';
import {
  IProductList,
  ModelAssemble,
  ModelDocuments,
  ModelMetaloworking,
  ModelWaybill,
  PositionItemType,
  WaybilTypeComingEnums
} from '@sep-erp-server/zod-shared';
import { computed, reactive, watch } from 'vue';
defineOptions({
  name: 'ModalAddNewWaybill'
});

// Тут потому что ограничена видимость
/**
 * Оборачивает основную функцию в лоадер
 */
const fetchDecorator = <T extends (...args: any[]) => Promise<any>>(
  calle: T
): ((...args: Parameters<T>) => Promise<ReturnType<T>>) => {
  return async (...args: Parameters<T>) => {
    try {
      state.loader = true;
      return await calle(...args);
    } finally {
      switch (props.type) {
        case WaybilTypeComingEnums.metal:
          state.allComing = getMetalloworkingComing(getMetaloworkings.value);
          break;

        case WaybilTypeComingEnums.cbed:
          state.allComing = getAssembleComing(getAssembles.value);
          break;

        default:
          break;
      }

      state.loader = false;
    }
  };
};

const {
  fetchMetaloworkingComing,
  getMetaloworkings,
  getMetalloworkingComing,
  clearPagination: clearPaginationMetalloworking,
  callPagination: callPaginationMetalloworking,
  state: stateMetalloworking
} = useComingMetalloworkingTable({
  decorators: {
    fetch: fetchDecorator
  }
});

const {
  fetchAssembleComing,
  getAssembleComing,
  clearPagination: clearPaginationAssemble,
  callPagination: callPaginationAssemble,
  getAssembles,
  state: stateAssemble
} = useComingAssembleTable({
  decorators: {
    fetch: fetchDecorator
  }
});

const authStore = useAuthStore();
const waybillStore = useWaybillsStore();

const props = defineProps<IModalAddNewWaybillProps>();
const emit = defineEmits<IModalAddNewWaybillEmit>();

// блокировка кнопки добавления, прие отсутствие выбранных значений
const isDisabled = computed<boolean>(() =>
  Boolean(state.selectedComing.length)
);

const choosedIdsComing = computed<number[]>(() =>
  state.choosedComing.map(coming => coming.id)
);

const hasAccess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'receiptsWarehouseForSuppliersAndProduction',
    true
  )
);

// Заголовое модального окна
const titleLable = computed(() => {
  if (state.lastWaybill)
    return `Накладная № ${state.lastWaybill.id} от ${new Date().toLocaleDateString('ru-RU')}`;

  return '';
});

const state = reactive<{
  description: string;
  documents: ModelDocuments[];
  loader: boolean;
  metalloworkingComing: ModelMetaloworking[];
  assembleComing: ModelAssemble[];
  allComing: IComing[];
  selectedComing: IComing[];
  choosedComing: IComing[];
  isSclad: boolean;
  lastWaybill: ModelWaybill | null;
}>({
  description: '',
  documents: [],
  loader: false,
  metalloworkingComing: [],
  allComing: [],
  assembleComing: [],
  selectedComing: [],
  choosedComing: [],
  isSclad: false,
  lastWaybill: null
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountUnmounted = (): void => {
  emit('unmount-unmounted');
};

/**
 * Обрабатывает окончание анимации закрытия
 */
const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};

/**
 * Обрабатывает поиск
 */
const unmountSearch = (value: string): void => {
  switch (props.type) {
    case WaybilTypeComingEnums.metal:
      stateMetalloworking.searchString = value;
      break;

    case WaybilTypeComingEnums.cbed:
      stateAssemble.searchString = value;
      break;

    default:
      break;
  }
};

/**
 * Получаем выбранные элементы, но не добавленые
 */
const unmountSelectComing = (comings: IComing[]): void => {
  state.selectedComing = comings;
};

/**
 * Удаляем продукты из зафиксированного списка
 */
const unmountDeleteChoosed = (id: number): void => {
  state.choosedComing = state.choosedComing.filter(coming => coming.id !== id);
};

/**
 * Получаем значение описания
 */
const unmountDescription = (value: string): void => {
  state.description = value;
};

/**
 * Получаем список прикрепленных документов
 */
const unmountDocuments = (documents: ModelDocuments[]): void => {
  state.documents = documents;
};

/**
 * Фиксируем выбранные элементы
 */
const handleChoseComings = (): void => {
  state.selectedComing.forEach(coming => {
    if (!state.choosedComing.some(choosed => choosed.id === coming.id))
      state.choosedComing.push(coming);
  });
};

/**
 * Обрабатывает создания накладной
 */
const handleCreateWaybill = async (): Promise<void> => {
  if (!hasAccess.value) return;

  const documentsIds = state.documents.map(document => document.id);

  const productList = getProductList(state.choosedComing);

  if (productList.length === 0)
    return showMessage('', 'Выберите позиции для прихода', 'w');

  const res = await waybillStore.fetchPushWaybillCreate({
    sclad: state.isSclad,
    documentsIds: documentsIds,
    productList,
    typeComing: props.type,
    description: state.description,
    // TODO при верстке поставщиков - поменять
    providerId: null
  });

  if (res !== null) {
    showMessage('', 'Приход создан', 's');
    emit('unmount-create', res);
  }
};

/**
 * Получаем продукт для отправки на сервер
 */
const getProductList = (data: IComing[] | any[]): IProductList[] =>
  data.map(currentElement => {
    const id =
      currentElement.entityId ||
      (currentElement.type === PositionItemType.cbed
        ? currentElement.cbed_id
        : currentElement.product_id);

    console.log(currentElement);

    return {
      art: currentElement.designation || currentElement.articl,
      name: currentElement.name,
      id: id,
      kol: currentElement.countParish,
      ez: 1,
      worker_id: currentElement.worker_id,
      description: currentElement.description,
      sum: currentElement.sum,
      type: currentElement.type,
      kitsSelected: currentElement.kitsSelected,
      units_type: currentElement?.units_type || null
    };
  });

/**
 * Инициализаруем состояние модального окна при открытие
 */
const init = async (): Promise<void> => {
  state.isSclad = props.type !== WaybilTypeComingEnums.provider;

  state.lastWaybill = await waybillStore.fetchGetLastWaybill();

  await loadData();
};

const loadData = async (): Promise<void> => {
  switch (props.type) {
    case WaybilTypeComingEnums.metal:
      await fetchMetaloworkingComing();

      break;

    case WaybilTypeComingEnums.cbed:
      await fetchAssembleComing();
      break;

    default:
      break;
  }
};

/**
 * Обрабатываем скролл таблицы
 */
const callPagination = (event: Event): void => {
  switch (props.type) {
    case WaybilTypeComingEnums.metal:
      callPaginationMetalloworking(event);
      break;

    case WaybilTypeComingEnums.cbed:
      callPaginationAssemble(event);
      break;

    default:
      clearPagination();
      break;
  }
};

const clearPagination = (): void => {
  clearPaginationAssemble();
  clearPaginationMetalloworking();
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    } else {
      state.selectedComing = [];
      state.choosedComing = [];
      clearPagination();
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-add-new-waybill {
}
.modal-add-new-waybill__main,
.modal-add-new-waybill__table-wrapper,
.modal-add-new-waybill__block {
  display: flex;
  flex-direction: column;
}

.modal-add-new-waybill__main {
  gap: 15px;
}

.modal-add-new-waybill__provider-label {
  margin: 0;
}

.modal-add-new-waybill__provider-title {
}

.modal-add-new-waybill__provider {
}

.modal-add-new-waybill__table-wrapper,
.modal-add-new-waybill__block {
  gap: 10px;
}

.modal-add-new-waybill__block:has(.scroll-wrapper__track_vertical) {
  padding: 15px 6px 15px 15px;
}

.modal-add-new-waybill__block-title {
  font-size: 18px;
}

.modal-add-new-waybill__table {
  height: 396px;
}

.modal-add-new-waybill__table-wrapper button.modal-add-new-waybill__button {
  align-self: flex-end;
  padding: 10.5px 8px;
}

:deep(button.modal-add-new-waybill__button span) {
  display: flex;
}

.modal-add-new-waybill__buttons {
  display: flex;
  gap: 20px;
  justify-content: center;
}
</style>
