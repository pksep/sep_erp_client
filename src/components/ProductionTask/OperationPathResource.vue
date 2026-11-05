<template>
  <div class="operation-path-resource" @click.stop @dblclick.stop>
    <div
      v-for="(resource, index) in resources"
      :key="index"
      class="operation-path-resource__row"
    >
      <YBaseFilter
        :key="`${productionTaskId}-${operation.operationPositionId}-${resource.assignmentId}`"
        is-search
        is-use-anchor
        :data-tour-id="
          equipment
            ? 'OperationPathResource-EquipmentFilter'
            : 'OperationPathResource-UserFilter'
        "
        :disabled="!canAssign || submitting"
        :options="getOptions(resource)"
        @change="changeResource($event, resource)"
        @disabled-click="handleDisabledClick"
        @unmount-open="loadOptions"
      >
        <template #body="{ closeOpenList }">
          <div class="operation-path-resource__assignment">
            <button
              v-if="resource.assigned"
              v-permission-disabled="resourceViewPermission"
              class="operation-path-resource__name link"
              type="button"
              @click="openResource(resource)"
            >
              {{ resource.label }}
            </button>
            <YButton
              v-if="resource.assigned"
              class="operation-path-resource__change no-print"
              size="little"
              type="secondary"
              :aria-label="
                equipment ? 'Изменить оборудование' : 'Изменить исполнителя'
              "
              :disabled="!canAssign || submitting"
              @click="closeOpenList"
              ><YIcon height="16" name="reset" width="16"
            /></YButton>
            <YButton
              v-else
              class="operation-path-resource__select no-print"
              size="little"
              type="secondary"
              :aria-label="
                equipment ? 'Выбрать оборудование' : 'Выбрать исполнителя'
              "
              :disabled="!canAssign || submitting"
              @click="closeOpenList"
              >Выбрать</YButton
            >
          </div>
        </template>
      </YBaseFilter>
    </div>
    <YButton
      class="operation-path-resource__edit no-print"
      data-tour-id="OperationPathResource-Split"
      size="little"
      type="ghost"
      :aria-label="
        productionTaskId
          ? 'Разделить операцию'
          : 'Для назначения ресурсов выберите ПЗ'
      "
      :disabled="!productionTaskId || !operation.operationPositionId"
      @click="openEditor"
      ><YIcon color="var(--text-brand)" height="16" name="plus" width="16"
    /></YButton>
    <Teleport to="body">
      <ModalOneProductionTaskNew
        v-if="editing"
        :id="productionTaskId"
        allow-task-split-from-operation
        operation-split-only
        :initial-split-entity-id="entityId"
        :initial-split-operation-position-id="operation.operationPositionId"
        :open="editing"
        @unmount-close="editing = false"
        @unmount-updated="emit('unmount-refresh')"
      />
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { openInNewTab } from '@pksep/zod-shared';
import { isClientError } from '@pksep/reqi';
import useProductionTask from '@/api/production-task';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import useUsersFilter from '@/extensions/users/use-users-filter';
import type { IOption } from '@/components/interface';
import { usePermissionsStore } from '@/stores/permissions';
import { showMessage } from '@/utils';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import {
  EMPLOYEES_VIEW_PERMISSION,
  PRODUCTION_TASKS_VIEW_PERMISSION
} from '@/utils/permissions/permission-policies';
import type {
  IOperationPathResourceProps,
  IOperationPathResourceEmit,
  IOperationPathResourceItem
} from './interface/operation-path-resources';

const props = defineProps<IOperationPathResourceProps>();
const emit = defineEmits<IOperationPathResourceEmit>();
const editing = ref(false);
const router = useRouter();
const permissions = usePermissionsStore();
const submitting = ref(false);
const equipmentFilter = useEquipemntesFilter(undefined, {
  includeAllEquipment: true
});
const userFilter = useUsersFilter();
const {
  fetchSetEquipmentToProductionTaskItem,
  fetchSetResponsibleToProductionTaskItem
} = useProductionTask();

/** Права совпадают с существующими endpoint назначения ресурсов. */
const canAssign = computed((): boolean =>
  Boolean(
    props.productionTaskId &&
      props.operation.operationPositionId &&
      permissions.canRequirement({
        anyOf: [
          { resource: 'production.tasks', action: 'update' },
          { resource: 'production.operation-assembly', action: 'update' },
          { resource: 'production.operation-metalworking', action: 'update' }
        ]
      })
  )
);

/** Загружает штатный справочник, включая оборудование сборочных операций. */
const loadOptions = async (isOpen: boolean): Promise<void> => {
  if (!isOpen || !canAssign.value) return;

  if (props.equipment) {
    await equipmentFilter.loadEquipmentForFilter(props.operation.tOperationId);
  } else {
    await userFilter.loadUsersForFilter(props.operation.tOperationId);
  }
};

/** Повторяет ограничения остального ТП с полным контекстом выбранного ПЗ. */
const getOptions = (
  resource: IOperationPathResourceItem
): IOption<string>[] => {
  const filter = props.equipment ? equipmentFilter : userFilter;
  const options =
    filter.state.optionsByTypeOperationId[props.operation.tOperationId] || [];
  const operations = props.operations || [props.operation];

  return options.map(option => ({
    ...option,
    disabled:
      option.disabled ||
      (props.equipment
        ? !props.isAssembly &&
          resource.id !== +option.key &&
          operations.some(operation =>
            operation.startTimeAssignments?.length
              ? operation.startTimeAssignments.some(
                  assignment =>
                    assignment.id !== resource.assignmentId &&
                    assignment.equipmentId === +option.key
                )
              : operation.operationPositionId !==
                  props.operation.operationPositionId &&
                operation.equipmentId === +option.key
          )
        : props.isAssembly &&
          operations.some(
            operation =>
              operation.operationPositionId ===
                props.operation.operationPositionId &&
              operation.startTimeAssignments?.some(
                assignment =>
                  assignment.id !== resource.assignmentId &&
                  assignment.userId === +option.key
              )
          ))
  }));
};

/** Объясняет запрет ресурса, уже занятого другой долей или операцией. */
const handleDisabledClick = (): void => {
  showMessage(
    '',
    props.equipment
      ? 'Оборудование используется в другой операции'
      : 'Этот исполнитель уже назначен на другую часть операции',
    'w'
  );
};

/** Меняет только выбранный ресурс и долю через тот же API, что и остальной ТП. */
const changeResource = async (
  value: string | string[],
  resource: IOperationPathResourceItem
): Promise<void> => {
  if (!canAssign.value || submitting.value || Array.isArray(value)) return;

  const option = getOptions(resource).find(item => item.key === value);
  if (!option || option.disabled) return;

  // Фиксируем адресата до запроса: при смене ПЗ ответ не должен обновить чужой контекст.
  const taskId = props.productionTaskId;
  const positionId = props.operation.operationPositionId;
  if (!positionId) return;

  submitting.value = true;
  try {
    if (props.equipment) {
      await fetchSetEquipmentToProductionTaskItem(
        positionId,
        +value,
        resource.assignmentId
      );
    } else {
      await fetchSetResponsibleToProductionTaskItem(
        { productionPosId: positionId, userId: +value },
        resource.assignmentId
      );
    }

    if (
      taskId === props.productionTaskId &&
      positionId === props.operation.operationPositionId
    ) {
      emit('unmount-refresh');
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    submitting.value = false;
  }
};

/** Освобождает локальные справочники после закрытия пути. */
onUnmounted((): void => {
  equipmentFilter.resetParams();
  userFilter.resetParams();
});
const resourceViewPermission = computed(() =>
  props.equipment ? PRODUCTION_TASKS_VIEW_PERMISSION : EMPLOYEES_VIEW_PERMISSION
);
const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);

/** Показывает ресурсы назначений; количество доли нужно только при разделении. */
const resources = computed((): IOperationPathResourceItem[] => {
  if (props.operation.startTimeAssignments?.length) {
    // После отмены разделения основное назначение сохраняет собственные ресурсы.
    const isSplit =
      props.split || props.operation.startTimeAssignments.length > 1;

    return props.operation.startTimeAssignments.map(assignment => {
      const name = props.equipment
        ? assignment.equipmentName
        : assignment.userLogin;

      return {
        assignmentId: assignment.id,
        id:
          (props.equipment ? assignment.equipmentId : assignment.userId) ||
          null,
        label: isSplit
          ? `${name || 'Не назначен'} (${assignment.quantity}/${assignment.countCreated ?? 0})`
          : name || 'Не назначен',
        assigned: Boolean(name)
      };
    });
  }

  const name = props.equipment
    ? props.operation.equipmentName
    : props.operation.userLogin;

  return [
    {
      id:
        (props.equipment
          ? props.operation.equipmentId
          : props.operation.userId) || null,
      label: name || 'Не назначен',
      assigned: Boolean(name)
    }
  ];
});

/** Открывает ПЗ назначенного ресурса с поиском по сущности производственного пути. */
const openResource = (resource: IOperationPathResourceItem): void => {
  if (!resource.id) return;

  // Используем тот же поиск, что и ссылка даты начала работ в родительской таблице.
  const route = router.resolve({
    name: props.equipment ? 'task-by-equipment' : 'task-by-user',
    params: {
      taskId: 'null',
      [props.equipment ? 'equipmentId' : 'userId']: resource.id
    },
    query: {
      q: props.searchQuery,
      qAutomatic: props.searchQuery,
      qOperations: props.searchQuery
    }
  });

  openInNewTab(route.fullPath);
};

/** Штатная форма сама проверяет права, доступные ресурсы, количество и состояние операции. */
const openEditor = (): void => {
  if (!props.productionTaskId || !props.operation.operationPositionId) return;

  editing.value = true;
};

watch(
  () => [props.productionTaskId, props.operation.operationPositionId],
  (): void => {
    // Старую форму нельзя сохранить в контексте другого задания.
    editing.value = false;
  }
);
</script>

<style scoped>
.operation-path-resource {
  position: relative;
  min-width: 130px;
  box-sizing: border-box;
  /* Верхняя полоса под «+» оставляет зазор 8px и всю ширину для названия со сбросом. */
  padding: 40px 4px 8px;
}
.operation-path-resource__row + .operation-path-resource__row {
  margin-top: 8px;
}
.operation-path-resource__assignment {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}
.operation-path-resource__name {
  /* Disabled-фильтр запрещает смену, но не переход к ПЗ назначенного ресурса. */
  pointer-events: auto;
  min-width: 0;
  overflow-wrap: anywhere;
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
  text-align: center;
}
.operation-path-resource__change {
  flex-shrink: 0;
}
.operation-path-resource__edit {
  position: absolute;
  right: 0;
  top: 0;
}
</style>
