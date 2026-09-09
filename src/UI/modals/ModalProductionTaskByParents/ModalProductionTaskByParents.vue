<template>
  <ModalRight
    class="modal-production-task-by-parents"
    :data-testid
    :is-error="state.isFetchError"
    :loader="state.loader"
    :open
    @unmount-close="unmountClose"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-refresh="init"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title>ПЗ по родителям</template>

    <template #default>
      <div
        class="modal-production-task-by-parents__content"
        :data-testid="`${dataTestid}-Content`"
      >
        <div
          class="modal-production-task-by-parents__block"
          :data-testid="`${dataTestid}-Content-BlockInfo`"
        >
          <div
            class="modal-production-task-by-parents__label-block"
            :data-testid="`${dataTestid}-Content-BlockInfo-LabelName`"
          >
            <div
              class="modal-production-task-by-parents__label-title"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelName-LabelTitle`"
            >
              Для {{ typeLabel }}:
            </div>

            <div
              class="modal-production-task-by-parents__label-value"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelName-Value`"
            >
              {{ state.name }}
            </div>

            <CopyIcon
              class="modal-production-task-by-parents__copy"
              :content="state.name"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelName-Copy`"
            />
          </div>

          <div
            class="modal-production-task-by-parents__label-block"
            :data-testid="`${dataTestid}-Content-BlockInfo-LabelDesignation`"
          >
            <div
              class="modal-production-task-by-parents__label-title"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDesignation-LabelTitle`"
            >
              Обозначение:
            </div>

            <div
              class="modal-production-task-by-parents__label-value"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDesignation-Value`"
            >
              {{ state.designation }}
            </div>

            <CopyIcon
              class="modal-production-task-by-parents__copy"
              :content="state.designation"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDesignation-Copy`"
            />
          </div>

          <div
            class="modal-production-task-by-parents__label-block"
            :data-testid="`${dataTestid}-Content-BlockInfo-LabelDemandByPTParents`"
          >
            <div
              class="modal-production-task-by-parents__label-title"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDemandByPTParents-LabelTitle`"
            >
              Потребность по ПЗ родителей:
            </div>

            <div
              class="modal-production-task-by-parents__label-value"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDemandByPTParents-Value`"
            >
              {{ state.demandByPTParents }}
            </div>
          </div>

          <div
            class="modal-production-task-by-parents__label-block"
            :data-testid="`${dataTestid}-Content-BlockInfo-LabelDeficitByPTParents`"
          >
            <div
              class="modal-production-task-by-parents__label-title"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDeficitByPTParents-LabelTitle`"
            >
              Дефицит по ПЗ родителей:
            </div>

            <div
              class="modal-production-task-by-parents__label-value"
              :class="{
                'modal-production-task-by-parents__label-value_deficit':
                  state.deficitByPTParents < 0
              }"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelDeficitByPTParents-Value`"
            >
              {{ state.deficitByPTParents }}
            </div>
          </div>

          <div
            class="modal-production-task-by-parents__label-block"
            :data-testid="`${dataTestid}-Content-BlockInfo-LabelQuantityOnStock`"
          >
            <div
              class="modal-production-task-by-parents__label-title"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelQuantityOnStock-LabelTitle`"
            >
              Кол-во на складе:
            </div>

            <div
              class="modal-production-task-by-parents__label-value"
              :data-testid="`${dataTestid}-Content-BlockInfo-LabelQuantityOnStock-Value`"
            >
              {{ state.quantityOnStock }}
            </div>
          </div>
        </div>

        <div
          class="modal-production-task-by-parents__block"
          :data-testid="`${dataTestid}-Content-BlockTable`"
        >
          <div
            class="modal-production-task-by-parents__table-title"
            :data-testid="`${dataTestid}-Content-BlockTable-Title`"
          >
            Список ПЗ
          </div>

          <TablePTByEntity
            class="modal-production-task-by-parents__table"
            :data-testid="`${dataTestid}-Content-BlockTable-Table`"
            :is-error-fetch="state.isFetchError"
            :tasks="state.tasks"
            @open-operation-by-pt="openOperationByPt"
            @unmount-refresh="init"
          />
        </div>
      </div>

      <Teleport to="body">
        <ModalOperationByPt
          :entity-id="state.selectedProductionEntityId"
          :entity-type="state.selectedProductionEntityType"
          :open="state.isShowOperationByPtModal"
          :operation-id="state.selectedOperationId"
          :production-task-id="state.selectedProductionTaskId"
          @unmount-close="unmountCloseOperationByPtModal"
        />
      </Teleport>
    </template>

    <template #bottom>
      <div class="modal-production-task-by-parents__buttons">
        <YButton type="outline" @click="unmountClose">Закрыть</YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { usePermissionsStore } from '@/stores/permissions';
import { PRODUCTION_TASKS_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import useCbed from '@/api/cbed';
import useDetal from '@/api/detal';
import useMaterials from '@/api/materials';
import ModalOperationByPt from '@/components/ProductionTask/ModalOperationByPt.vue';
import usePTByEntity from '@/components/ProductionTask/extensions/use-pt-by-entity';
import { ITablePTByEntityTask } from '@/components/ProductionTask/interface';
import TablePTByEntity from '@/components/ProductionTask/TablePTByEntity.vue';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';
import ModalRight from '@/UI/ModalRight.vue';
import {
  IModalProductionTaskByParentsEmit,
  IModalProductionTaskByParentsProps
} from '@/UI/modals/ModalProductionTaskByParents/interface/interface';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { IzdType, StockOrderType } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';

/**
 * Модально окно ПЗ по родителям
 *
 * Выводит список ПЗ по родителям
 */
defineOptions({
  name: 'ModalProductionTaskByParents'
});

const {
  fetchGetRelativesProductionTask: fetchGetRelativesProductionTaskByDetal
} = useDetal();

const {
  fetchGetRelativesProductionTask: fetchGetRelativesProductionTaskByCbed
} = useCbed();

const {
  fetchGetRelativesProductionTask: fetchGetRelativesProductionTaskByMaterial
} = useMaterials();

const { getProductionTasks } = usePTByEntity();
const permissionsStore = usePermissionsStore();

const props = withDefaults(defineProps<IModalProductionTaskByParentsProps>(), {
  dataTestid: 'ModalProductionTaskByParents'
});
const emit = defineEmits<IModalProductionTaskByParentsEmit>();

const unmountClose = (): void => {
  emit('unmount-close');
};

const state = reactive<{
  name: string;
  designation: string;
  demandByPTParents: number;
  deficitByPTParents: number;
  quantityOnStock: number;
  loader: boolean;
  isFetchError: boolean;
  tasks: ITablePTByEntityTask[];
  selectedOperationId: number | undefined;
  selectedProductionEntityId: number | undefined;
  selectedProductionEntityType: StockOrderType | undefined;
  selectedProductionTaskId: number | undefined;
  isShowOperationByPtModal: boolean;
}>({
  name: '',
  designation: '',
  demandByPTParents: 0,
  deficitByPTParents: 0,
  quantityOnStock: 0,
  loader: false,
  isFetchError: false,
  tasks: [],
  selectedOperationId: undefined,
  selectedProductionEntityId: undefined,
  selectedProductionEntityType: undefined,
  selectedProductionTaskId: undefined,
  isShowOperationByPtModal: false
});

const typeLabel = computed(() => {
  if (props.type === IzdType.material) return 'материала';
  if (props.type === IzdType.cbed) return 'сборки';
  if (props.type === IzdType.detal) return 'детали';
  return '';
});

const unmountCloseOperationByPtModal = (): void => {
  state.isShowOperationByPtModal = false;
  state.selectedOperationId = undefined;
  state.selectedProductionEntityId = undefined;
  state.selectedProductionEntityType = undefined;
  state.selectedProductionTaskId = undefined;
};

const openOperationByPt = (task: ITablePTByEntityTask): void => {
  if (
    !task.operationId ||
    !task.productionEntityId ||
    !task.productionEntityType
  ) {
    showMessage('', 'Нет данных для открытия ПЗ по операциям', 'w');
    return;
  }

  state.selectedOperationId = task.operationId;
  state.selectedProductionEntityId = task.productionEntityId;
  state.selectedProductionEntityType = task.productionEntityType;
  state.selectedProductionTaskId = task.id;
  state.isShowOperationByPtModal = true;
};

/**
 * Инициализация модального окна
 *
 * Подгружает данные в зависимости от типа сущности и устанавливает значения в поля и в таблицу
 */
const init = async (): Promise<void> => {
  // Не запрашиваем данные при программном открытии без права просмотра ПЗ.
  if (!permissionsStore.canRequirement(PRODUCTION_TASKS_VIEW_PERMISSION))
    return unmountClose();
  // Закрываем окно, если обязательные параметры запроса отсутствуют.
  if (!props.type || !props.id) return unmountClose();

  // Сбрасываем ошибку таблицы перед первоначальной и повторной загрузкой.
  state.isFetchError = false;

  try {
    // Показываем loader на время получения данных модального окна.
    state.loader = true;
    let res;

    // Грузим данные
    switch (props.type) {
      case IzdType.detal:
        res = await fetchGetRelativesProductionTaskByDetal(props.id);
        break;

      case IzdType.cbed:
        res = await fetchGetRelativesProductionTaskByCbed(props.id);
        break;

      case IzdType.material:
        res = await fetchGetRelativesProductionTaskByMaterial(props.id);
        break;

      case IzdType.product:
        showMessage('', 'Для изделия нет ПЗ по родителям', 'w');
        unmountClose();
        return;

      default:
        showMessage('', 'Невозможно получить данные', 'e');
        unmountClose();
        return;
    }

    // Пустой ответ считаем ошибкой загрузки, не очищая текущие данные.
    if (!res) {
      state.isFetchError = true;
      return;
    }

    // Подготавливаем данные сущности после успешного ответа.
    const item = res.relativeEntity;

    // Обновляем информационный блок только после успешной загрузки.
    state.name = item.name;
    state.designation = item.designation;
    state.demandByPTParents = item.totalNeedsByRelatives;
    state.deficitByPTParents = item.totalDeficitByRelatives;
    state.quantityOnStock = item.quantity;

    // Заменяем строки таблицы только после успешной подготовки ответа.
    state.tasks = getProductionTasks(res.productionOperationPoses) || [];
  } catch (error) {
    // Отмененный запрос не должен отображаться как ошибка таблицы.
    if (isAbortError(error)) return;

    // Устанавливаем ошибку единственного запроса модального окна.
    state.isFetchError = true;

    // Показываем сообщение клиентской ошибки через общий helper.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Гарантированно скрываем loader после завершения запроса.
    state.loader = false;
  }
};

/**
 * Сбрасывает все поля
 */
const reset = (): void => {
  // Очищаем информационные поля после полного закрытия окна.
  state.name = '';
  state.designation = '';
  state.demandByPTParents = 0;
  state.deficitByPTParents = 0;
  state.quantityOnStock = 0;

  // Сбрасываем ошибку и строки таблицы для следующего открытия.
  state.isFetchError = false;
  state.tasks = [];
  unmountCloseOperationByPtModal();
};

watch(
  () => props.open,
  () => {
    // При открытии загружаем данные с актуальными параметрами сущности.
    if (props.open) {
      init();
    } else {
      // После закрытия полностью очищаем состояние модального окна.
      reset();
    }
  }
);
</script>

<style scoped>
.modal-production-task-by-parents {
  max-width: 970px;
  color: var(--text-primary);
}
.modal-production-task-by-parents__content,
.modal-production-task-by-parents__block {
  display: flex;
  flex-direction: column;
}

.modal-production-task-by-parents__content {
  gap: 20px;
}

.modal-production-task-by-parents__block {
  gap: 15px;
}

.modal-production-task-by-parents__label-block {
  display: flex;
  gap: 10px;
  font-size: 18px;
}

.modal-production-task-by-parents__label-title {
  color: var(--text-brand);
  flex-shrink: 0;
}

.modal-production-task-by-parents__label-value {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.modal-production-task-by-parents__label-value_deficit {
  color: var(--status-errorDark);
}

.modal-production-task-by-parents__table-title {
  font-size: 18px;
  color: var(--text-primary);
}

.modal-production-task-by-parents__buttons {
  display: flex;
  justify-content: center;
}
</style>
