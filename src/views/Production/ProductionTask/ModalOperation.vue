<template>
  <ModalRight
    class="modal-operation__create"
    v-bind="props"
    width="1255px"
    :data-testid="props.dataTestid"
    @unmount-close="unmountCancel"
  >
    <template #title> Операция: {{ props.operation?.full_name }}</template>

    <template #default>
      <POTableByTypeOperation
        data-testid="ModalOperation-POTableByTypeOperation"
        :items="props.operation.productionOperatioins"
        :type-operation-id="props.operation.tOperationId"
        :used-equipments-by-position-id="usedEquipmentsByPositionId"
      />
    </template>

    <template #bottom>
      <div class="modal-operation__buttons center_block">
        <YButton type="outline" @click="unmountCancel">Отменить</YButton>

        <YButton :disabled="isDisableSave" @click="unmountClose">
          Добавить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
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
 * Собирает занятое оборудование по id позиции детали из других операций.
 *
 * @returns Карта, где ключ - id позиции, значение - список занятых id оборудования.
 */
const usedEquipmentsByPositionId = computed<Record<number, number[]>>(() => {
  // Создаем карту занятости оборудования по позиции детали.
  const equipmentsByPositionId: Record<number, number[]> = {};

  // Проходим по всем операциям, чтобы найти оборудование в соседних операциях.
  props.operations.forEach(operation => {
    // Не учитываем текущую открытую операцию, чтобы ее выбор не блокировал сам себя.
    if (operation.tOperationId === props.operation.tOperationId) return;

    // Проверяем позиции внутри другой операции.
    operation.productionOperatioins.forEach(item => {
      // Ограничение действует только для деталей.
      if (item.typeIzd !== EntityTypes.detal) return;

      // Пропускаем позиции без выбранного оборудования.
      if (!item.selectedEquipments?.length) return;

      // Готовим массив занятых станков для конкретной позиции детали.
      equipmentsByPositionId[item.id] ||= [];

      // Добавляем выбранные станки другой операции к этой позиции.
      equipmentsByPositionId[item.id].push(...item.selectedEquipments);
    });
  });

  // Убираем дубли оборудования внутри каждой позиции.
  Object.keys(equipmentsByPositionId).forEach(positionId => {
    equipmentsByPositionId[+positionId] = Array.from(
      new Set(equipmentsByPositionId[+positionId])
    );
  });

  // Возвращаем карту вида { [positionId]: equipmentIds[] }.
  return equipmentsByPositionId;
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
</script>

<style scoped>
.modal-operation__buttons {
  gap: 20px;
}
</style>
