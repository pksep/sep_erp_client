<template>
  <div class="operation-path-resource" @click.stop @dblclick.stop>
    <div
      v-for="(resource, index) in resources"
      :key="index"
      class="operation-path-resource__assignment"
    >
      <button
        v-if="resource.assigned"
        v-permission-disabled="resourceViewPermission"
        class="operation-path-resource__name link"
        type="button"
        @click="openResource(resource)"
      >
        {{ resource.label }}
      </button>
      <span v-else>{{ resource.label }}</span>
      <YButton
        v-if="resource.assigned"
        class="operation-path-resource__change no-print"
        size="little"
        type="secondary"
        :aria-label="
          equipment ? 'Изменить оборудование' : 'Изменить исполнителя'
        "
        :disabled="!productionTaskId || !operation.operationPositionId"
        @click="openEditor"
        ><YIcon height="16" name="reset" width="16"
      /></YButton>
    </div>
    <YButton
      class="operation-path-resource__edit no-print"
      size="little"
      type="ghost"
      :aria-label="
        productionTaskId
          ? 'Назначить ресурсы или разделить операцию'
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
import { computed, defineAsyncComponent, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { openInNewTab } from '@pksep/zod-shared';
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
const resourceViewPermission = computed(() =>
  props.equipment ? PRODUCTION_TASKS_VIEW_PERMISSION : EMPLOYEES_VIEW_PERMISSION
);
const ModalOneProductionTaskNew = defineAsyncComponent(
  () => import('@/components/Production/ModalOneProductionTaskNew.vue')
);

/** Показывает каждую долю отдельно, не подменяя её ресурс общим назначением. */
const resources = computed((): IOperationPathResourceItem[] => {
  if (props.operation.startTimeAssignments?.length) {
    return props.operation.startTimeAssignments.map(assignment => {
      const name = props.equipment
        ? assignment.equipmentName
        : assignment.userLogin;

      return {
        id:
          (props.equipment ? assignment.equipmentId : assignment.userId) ||
          null,
        label: `${name || 'Не назначен'} (${assignment.quantity} шт.)`,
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

/** Открывает ПЗ назначенного ресурса штатным маршрутом страницы. */
const openResource = (resource: IOperationPathResourceItem): void => {
  if (!resource.id) return;

  const route = router.resolve({
    name: props.equipment ? 'task-by-equipment' : 'task-by-user',
    params: {
      taskId: 'null',
      [props.equipment ? 'equipmentId' : 'userId']: resource.id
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
  padding: 20px 12px 16px 4px;
}
.operation-path-resource__assignment + .operation-path-resource__assignment {
  margin-top: 8px;
}
.operation-path-resource__assignment {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.operation-path-resource__name {
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
  text-align: left;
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
