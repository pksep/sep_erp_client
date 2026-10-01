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
      />
    </template>

    <template #bottom>
      <div class="modal-operation__buttons center_block">
        <YButton
          data-tour-id="ModalOperation-Button-Otmenit-1"
          type="outline"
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

const emits = defineEmits(['unmount-close']);
const props = defineProps<IModalOperationProps>();

const prevProductionOperatioins = ref(null);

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
const isDisableSave = computed(
  () =>
    !props.operation.productionOperatioins.every(
      item => item.selectedUsers.length > 0
    ) ||
    (props.workType === StockOrderType.metall &&
      !props.operation.productionOperatioins.every(
        item => item.selectedEquipments.length > 0
      ))
);

/**
 * Закрывает модалку с сохранением выбранных исполнителей и оборудования.
 */
const unmountClose = () => {
  // Сообщаем родителю, что модалку нужно закрыть.
  emits('unmount-close');
};

/**
 * Закрывает модалку и откатывает изменения к состоянию на момент открытия.
 */
const unmountCancel = () => {
  // Сначала закрываем модалку через родительский компонент.
  emits('unmount-close');

  // Возвращаем каждой позиции исполнителей и оборудование из сохраненной копии.
  props.operation?.productionOperatioins.forEach((item, index) => {
    item.selectedUsers = prevProductionOperatioins.value[index].selectedUsers;
    item.selectedEquipments =
      prevProductionOperatioins.value[index].selectedEquipments;
  });
};

watch(
  () => props.open,
  () => {
    // При открытии модалки сохраняем копию выбора для возможного отката.
    if (props.open) {
      prevProductionOperatioins.value = JSON.parse(
        JSON.stringify(props.operation.productionOperatioins)
      );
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
