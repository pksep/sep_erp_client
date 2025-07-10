import { IDeliveryItem } from '@/components/Delivery/interface';
import { TRecourceEntity } from '@/components/Recources/interface/interface';
import {
  EdizmNameById,
  EnumEntityDeliveryItem,
  getAvailableUnitsIdsByUnitsMeasurementStructure,
  UnitsEnum
} from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';

const useDeliverChoosedTable = () => {
  const duplicateUnique = computed(() =>
    state.items.map(item => getUnique(item))
  );

  const state = reactive<{
    items: IDeliveryItem[];
  }>({
    items: []
  });

  const getDeliveryItem = (item: TRecourceEntity): IDeliveryItem => {
    let type: EnumEntityDeliveryItem = EnumEntityDeliveryItem.material;

    let availableUnits = [UnitsEnum.pc];

    if ('pInstrumentId' in item) type = EnumEntityDeliveryItem.instrument;
    if ('equipmentPTypeId' in item) type = EnumEntityDeliveryItem.equipment;
    if ('parent_pt_id' in item) type = EnumEntityDeliveryItem.inventary;
    if ('units_measurement' in item) {
      const unitsIds = getAvailableUnitsIdsByUnitsMeasurementStructure(
        item.units_measurement
      );
      availableUnits = [];

      unitsIds.forEach(id => {
        availableUnits.push(EdizmNameById[id]);
      });
    }

    return {
      entityId: item.id,
      name: item.name,
      ezType: UnitsEnum.pc,
      quantity: 0,
      sum: 0,
      type,
      description: '',
      availableUnits
    };
  };

  /**
   * Получаем
   * @param items
   * @returns
   */
  const getDeliveryItems = (items: TRecourceEntity[]): IDeliveryItem[] =>
    items.map(item => getDeliveryItem(item));

  /**
   * Проверяет на уникальность элемент
   * @param item
   * @returns
   */
  const isUnique = (item: IDeliveryItem): boolean =>
    !duplicateUnique.value.includes(getUnique(item));

  /**
   * Получает уникальный индетификатор
   * @param item
   * @returns
   */
  const getUnique = (item: IDeliveryItem): string => item.entityId + item.type;

  /**
   * Добавляет позицию в массив позиций
   * @param item
   */
  const addDeliveryItem = (item: TRecourceEntity): void => {
    const formated = getDeliveryItem(item);

    if (isUnique(formated)) state.items.push(formated);
  };

  const deleteDeliveryItem = (
    unique: [number, EnumEntityDeliveryItem]
  ): void => {
    state.items = state.items.filter(
      item => !(item.entityId === unique[0] && item.type === unique[1])
    );
  };

  /**
   * Заменяет исходный объект
   * используется для изменения элемента, который был скопирован
   * @param item
   */
  const replacementDeliveryItem = (item: IDeliveryItem): void => {
    item.sum = Number(item.sum);
    const oldItem = state.items.find(
      oldItem =>
        oldItem.entityId === item.entityId && oldItem.type === item.type
    );

    if (oldItem) Object.assign(oldItem, item);
  };

  return {
    state,
    getDeliveryItem,
    getDeliveryItems,
    isUnique,
    getUnique,
    addDeliveryItem,
    deleteDeliveryItem,
    replacementDeliveryItem
  };
};

export default useDeliverChoosedTable;
