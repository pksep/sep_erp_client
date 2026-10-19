<template>
  <ModalRight
    class="modal-operation__create"
    v-bind="props"
    data-tour-id="ModalOperation-Main"
    width="940px"
    :data-testid="props.dataTestid"
    @unmount-close="unmountCancel"
    @unmount-support="startThisTour"
  >
    <template #title> Операция: {{ props.operation?.full_name }}</template>

    <template #default>
      <POTableByTypeOperation
        data-testid="ModalOperation-POTableByTypeOperation"
        :items="props.operation.productionOperatioins"
        :qualified-users-only="props.qualifiedUsersOnly"
        :type-operation-id="props.operation.tOperationId"
        :used-equipments-by-entity-id="usedEquipmentsByEntityId"
        @entity-closed="refreshOperations"
      />
    </template>

    <template #bottom>
      <div class="modal-operation__buttons center_block">
        <YButton
          data-tour-id="ModalOperation-Button-Otmenit-1"
          type="outline"
          :disabled="isRefreshingOperations"
          @click="unmountCancel"
          >Отменить</YButton
        >

        <YButton
          data-tour-id="ModalOperation-Button-Dobavit-2"
          :disabled="isDisableSave"
          @click="unmountClose"
        >
          Добавить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalOperationTour } from './modal-operation.tour';
/**
 * [TemplateDiscovery]:
 * /create-production-task Создать производственное задание
 * [DiscoveryConditions]:
 * Выбрать мо или сборку, сформировать операции, нажать на любую операцию
 */
import { IModalOperationProps } from './interfaces/modal-operation';
import POTableByTypeOperation from '@/views/Production/ProductionTask/POTableByTypeOperation.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { computed, ref, watch } from 'vue';
import { EntityTypes, StockOrderType } from '@pksep/zod-shared';
import type { IOperationResourceSelection } from './interfaces/parallel-assignment';
import { showMessage } from '@/utils';

const emits = defineEmits(['unmount-close']);
const props = defineProps<IModalOperationProps>();

const prevProductionOperatioins = ref<IOperationResourceSelection[]>([]);
const isRefreshingOperations = ref(false);

/**
 * Собирает занятое оборудование по id детали из других операций.
 *
 * @returns Карта, где ключ - id сущности детали, значение - список занятых id оборудования.
 */
const usedEquipmentsByEntityId = computed<Record<number, number[]>>(() => {
  // Создаем карту занятости оборудования по сущности детали.
  const equipmentsByEntityId: Record<number, number[]> = {};

  // Проходим по всем операциям, чтобы найти оборудование в соседних операциях.
  props.operations.forEach(operation => {
    // Не учитываем только текущую открытую операцию, чтобы она не блокировала сама себя.
    if (operation === props.operation) return;

    // Проверяем позиции внутри другой операции.
    operation.productionOperatioins.forEach(item => {
      // Ограничение действует только для деталей.
      if (item.typeIzd !== EntityTypes.detal) return;

      // Без id сущности нельзя связать одинаковую деталь между операциями.
      if (!item.entity?.id) return;

      // Пропускаем позиции без выбранного оборудования.
      if (!item.selectedEquipments?.length) return;

      // Готовим массив занятых станков для конкретной детали.
      equipmentsByEntityId[item.entity.id] ||= [];

      // Добавляем выбранные станки другой операции к этой детали.
      equipmentsByEntityId[item.entity.id].push(...item.selectedEquipments);
    });
  });

  // Убираем дубли оборудования внутри каждой детали.
  Object.keys(equipmentsByEntityId).forEach(entityId => {
    equipmentsByEntityId[+entityId] = Array.from(
      new Set(equipmentsByEntityId[+entityId])
    );
  });

  // Возвращаем карту вида { [entityId]: equipmentIds[] }.
  return equipmentsByEntityId;
});

/**
 * Проверяет, можно ли сохранить выбранные исполнители и оборудование.
 */
const isDisableSave = computed<boolean>(() => {
  // Пока техпроцесс читается, прежний выбор нельзя подтвердить.
  if (isRefreshingOperations.value) return true;

  const usedEquipmentByEntity = new Map<number, Set<number>>();

  for (const item of props.operation.productionOperatioins) {
    if (!item.selectedUsers?.[0]) return true;
    if (
      props.workType === StockOrderType.metall &&
      !item.selectedEquipments?.[0]
    ) {
      return true;
    }

    const entityId = Number(item.entity?.id);
    const usedEquipment =
      usedEquipmentByEntity.get(entityId) || new Set<number>();
    const primaryEquipmentId = Number(item.selectedEquipments?.[0]);

    if (props.workType === StockOrderType.metall) {
      if (
        usedEquipment.has(primaryEquipmentId) ||
        usedEquipmentsByEntityId.value[entityId]?.includes(primaryEquipmentId)
      ) {
        return true;
      }

      usedEquipment.add(primaryEquipmentId);
      usedEquipmentByEntity.set(entityId, usedEquipment);
    }
  }

  return false;
});

/**
 * Закрывает модалку с сохранением выбранных исполнителей и оборудования.
 */
const unmountClose = async (): Promise<void> => {
  // Проверяем операции повторно, в том числе после ошибки предыдущего чтения.
  if (isDisableSave.value || !(await refreshOperations())) return;

  // Сообщаем родителю, что модалку нужно закрыть.
  emits('unmount-close');
};

/** Проверяет техпроцесс и сохраняет окно назначения открытым при ошибке чтения. */
const refreshOperations = async (): Promise<boolean> => {
  if (isRefreshingOperations.value) return false;
  if (!props.refreshOperations) return true;

  isRefreshingOperations.value = true;

  try {
    // При изменениях родитель закроет устаревший снимок и обновит третий шаг.
    return await props.refreshOperations();
  } catch {
    showMessage(
      '',
      'Не удалось проверить технологический процесс. Повторите добавление назначения, чтобы загрузить актуальные операции.',
      'e'
    );

    return false;
  } finally {
    isRefreshingOperations.value = false;
  }
};

/**
 * Закрывает модалку и откатывает изменения к состоянию на момент открытия.
 */
const unmountCancel = (): void => {
  // Не откатываем строки одновременно с их обновлением из техпроцесса.
  if (isRefreshingOperations.value) return;

  // Сначала закрываем модалку через родительский компонент.
  emits('unmount-close');

  // Возвращаем каждой позиции исполнителей и оборудование из сохраненной копии.
  props.operation?.productionOperatioins.forEach((item, index) => {
    const previous = prevProductionOperatioins.value[index];
    if (!previous) return;

    item.selectedUsers = [...previous.selectedUsers];
    item.selectedEquipments = [...previous.selectedEquipments];
  });
};

watch(
  () => props.open,
  () => {
    // При открытии модалки сохраняем копию выбора для возможного отката.
    if (props.open) {
      prevProductionOperatioins.value =
        props.operation.productionOperatioins.map(item => ({
          selectedUsers: [...(item.selectedUsers || [])],
          selectedEquipments: [...(item.selectedEquipments || [])]
        }));
    }
  }
);

const { startThisTour } = useTour('modal-operation-tour', modalOperationTour);
</script>

<style scoped>
.modal-operation__buttons {
  gap: 20px;
}
</style>
