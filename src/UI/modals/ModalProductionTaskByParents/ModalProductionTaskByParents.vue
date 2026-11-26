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
              {{
                state.ordersSummary
                  ? 'Дефицит по сводной таблице:'
                  : 'Дефицит по ПЗ родителей:'
              }}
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
            highlight-parent-rows
            :data-testid="`${dataTestid}-Content-BlockTable-Table`"
            :is-error-fetch="state.isFetchError"
            :summary-by-parent="summaryByParent"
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
import useProductionTask from '@/api/production-task';
import { groupOrdersSummaryByParent } from '@/components/ProductionTask/extensions/group-orders-summary-by-parent';
import ModalOperationByPt from '@/components/ProductionTask/ModalOperationByPt.vue';
import usePTByEntity from '@/components/ProductionTask/extensions/use-pt-by-entity';
import { ITablePTByEntityTask } from '@/components/ProductionTask/interface';
import TablePTByEntity from '@/components/ProductionTask/TablePTByEntity.vue';
import CopyIcon from '@/UI/CopyIcon/CopyIcon.vue';
import ModalRight from '@/UI/ModalRight.vue';
import {
  IModalProductionTaskByParentsEmit,
  IModalProductionTaskByParentsProps,
  IModalProductionTaskByParentsState
} from '@/UI/modals/ModalProductionTaskByParents/interface/interface';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { IzdType } from '@pksep/zod-shared';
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
const { fetchOrdersSummaryByEntity } = useProductionTask();

const props = withDefaults(defineProps<IModalProductionTaskByParentsProps>(), {
  dataTestid: 'ModalProductionTaskByParents'
});
const emit = defineEmits<IModalProductionTaskByParentsEmit>();
let requestVersion = 0;

const unmountClose = (): void => {
  emit('unmount-close');
};

const state = reactive<IModalProductionTaskByParentsState>({
  ordersSummary: null,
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

/** Используем ту же группировку готовых строк, что и окно сводной таблицы. */
const summaryByParent = computed(() =>
  state.ordersSummary
    ? groupOrdersSummaryByParent(state.ordersSummary.rows)
    : null
);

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
    showMessage('', 'Нет данных для открытия производственного пути', 'w');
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
  const version = ++requestVersion;
  const { type, id } = props;
  // Закрываем окно, если обязательные параметры запроса отсутствуют.
  if (!type || !id) return unmountClose();

  // Сбрасываем ошибку таблицы перед первоначальной и повторной загрузкой.
  state.isFetchError = false;

  try {
    // Показываем loader на время получения данных модального окна.
    state.loader = true;
    let res;

    // Грузим данные
    switch (type) {
      case IzdType.detal:
        res = await fetchGetRelativesProductionTaskByDetal(id);
        break;

      case IzdType.cbed:
        res = await fetchGetRelativesProductionTaskByCbed(id);
        break;

      case IzdType.material:
        res = await fetchGetRelativesProductionTaskByMaterial(id);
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

    // Ответ закрытого окна или предыдущего обновления уже не актуален.
    if (version !== requestVersion) return;

    // Пустой ответ считаем ошибкой загрузки, не очищая текущие данные.
    if (!res) {
      state.isFetchError = true;
      return;
    }

    // Загружаем канонический расчёт; материалы пока не имеют сводной таблицы.
    const ordersSummary =
      type === IzdType.material
        ? null
        : await fetchOrdersSummaryByEntity(type, id);
    if (version !== requestVersion) return;
    if (type !== IzdType.material && !ordersSummary) {
      state.isFetchError = true;
      return;
    }

    // Подготавливаем оба ответа до изменения отображаемых значений.
    const item = res.relativeEntity;
    const tasks = getProductionTasks(res.productionOperationPoses) || [];

    // Обновляем информационный блок только после успешной загрузки.
    state.name = item.name;
    state.designation = item.designation;
    state.demandByPTParents =
      ordersSummary?.totalOrderNeed ?? item.totalNeedsByRelatives;
    state.deficitByPTParents =
      ordersSummary?.totalDeficit ?? item.totalDeficitByRelatives;
    state.quantityOnStock = item.quantity;

    // Заменяем строки таблицы только после успешной подготовки ответа.
    state.tasks = tasks;
    state.ordersSummary = ordersSummary;
  } catch (error) {
    if (version !== requestVersion) return;
    // Отмененный запрос не должен отображаться как ошибка таблицы.
    if (isAbortError(error)) return;

    // Ошибка любого запроса сохраняет предыдущие данные и позволяет повторить загрузку.
    state.isFetchError = true;

    // Показываем сообщение клиентской ошибки через общий helper.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Гарантированно скрываем loader после завершения запроса.
    if (version === requestVersion) state.loader = false;
  }
};

/**
 * Сбрасывает все поля
 */
const reset = (): void => {
  // Поздний ответ не должен восстанавливать данные закрытого окна.
  requestVersion += 1;
  state.loader = false;
  // Очищаем информационные поля после полного закрытия окна.
  state.ordersSummary = null;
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
  max-width: 1190px;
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
