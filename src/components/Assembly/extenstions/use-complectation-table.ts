import useProductionTask from '@/api/production-task';
import useSpecification from '@/api/specification';
import {
  IComplectationChildProductionDelay,
  IComplectationTableItem
} from '@/components/Assembly/interfaces/interfaces';
import { useEdizmStore } from '@/stores/edizm';
import { $tt } from '@/utils/translate';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import {
  EntityCommonSpecification,
  IzdType,
  ModelCbed,
  ModelDetal,
  ModelTechProcess,
  moreMinusNum,
  returnKolvoCreateWorking
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive } from 'vue';

/**
 * Управляет данными и состоянием таблиц комплектации производственного пути.
 */
const useComplectationTable = () => {
  const edizmStore = useEdizmStore();
  const { allEdizm } = storeToRefs(edizmStore);

  const { fetchNeedsByProductionTask } = useProductionTask();
  const { fetchGetFirstLevelChildren } = useSpecification();

  const state = reactive<{
    detals: IComplectationTableItem[];
    cbeds: IComplectationTableItem[];
    materials: IComplectationTableItem[];
    pokMaterials: IComplectationTableItem[];
    needByParent: number;
    collectedParent: number;
    productionOrdered: number;
    shipmentQuantity: number;
    isFetchError: boolean;
  }>({
    cbeds: [],
    detals: [],
    materials: [],
    pokMaterials: [],
    needByParent: 0,
    collectedParent: 0,
    productionOrdered: 0,
    shipmentQuantity: 0,
    isFetchError: false
  });
  let requestVersion = 0;

  const getPercentComplect = (
    techProcesses: ModelTechProcess,
    entity: ModelCbed | ModelDetal
  ): number => {
    const finishedOperationCount = techProcesses.operations.reduce(
      (sum, operation) => sum + returnKolvoCreateWorking(operation.marks),
      0
    );

    return (
      Math.round(
        (finishedOperationCount * 100) /
          (entity.production_ordered * techProcesses.operations.length)
      ) || 0
    );
  };

  const calculateDeficitByProductionTask = (
    entity: any,
    needsBySpecification: number
  ): number => {
    return (
      moreMinusNum(entity.quantity - entity.in_kit) -
      moreMinusNum(state.needByParent - state.collectedParent) *
        needsBySpecification
    );
  };

  /**
   * Возвращает короткое наименование по id единицы измерения
   * @param id
   */
  const getMesureShortName = (id: number | undefined): string => {
    let currentId = 1;
    if (id) {
      currentId = id;
    }

    const edizm = allEdizm.value.find(ed => ed.id === currentId);

    const name = edizm ? $tt('unitDefignation', edizm.short_name) : 'шт';
    return name;
  };

  /**
   * Загружает таблицы комплектации для выбранной сущности.
   * @param entityType Тип родительской сущности.
   * @param entity Родительская сущность со спецификацией.
   * @param collected Уже скомплектованное количество.
   */
  const initComplectationTable = async (
    entityType: IzdType.cbed | IzdType.detal | IzdType.product,
    entity: {
      id: number;
      production_ordered: number;
      shipments_kolvo: number;
      listCbed: EntityCommonSpecification[];
      listDetal: EntityCommonSpecification[];
      listPokDet: EntityCommonSpecification[];
      materialList: EntityCommonSpecification[];
    },
    collected: number = 0,
    requiredQuantity?: number | null,
    productionTaskId?: number | null
  ): Promise<boolean> => {
    // Фиксируем поколение, чтобы поздний ответ не заменил актуальную комплектацию.
    const currentRequestVersion = ++requestVersion;

    // Сбрасываем ошибку только таблиц комплектации перед новой попыткой.
    state.isFetchError = false;

    // Отсутствующую родительскую сущность считаем ошибкой загрузки таблиц.
    if (!entity) {
      state.isFetchError = true;
      return false;
    }

    try {
      // Подготавливаем значения и строки локально, сохраняя текущие таблицы.
      const collectedParent = entityType === IzdType.detal ? 0 : collected;
      let needByParent = 0;
      let isNeedsResponseValid = true;
      const cbedsItems: IComplectationTableItem[] = [];
      const detalsItems: IComplectationTableItem[] = [];
      const materialsItems: IComplectationTableItem[] = [];
      const pokMaterialsItems: IComplectationTableItem[] = [];
      const promises = [];

      // Загружаем потребность по производственным заданиям.
      if (entity?.id && entityType) {
        const promiseFunc = async (): Promise<void> => {
          const result = await fetchNeedsByProductionTask({
            id: entity.id,
            productionType: entityType
          });

          // Пустой ответ фиксируем без изменения текущих таблиц.
          if (result === undefined || result === null) {
            isNeedsResponseValid = false;
            return;
          }

          needByParent = result;
        };

        promises.push(promiseFunc());
      }

      // Параллельно загружаем справочник единиц измерения.
      const promiseFuncGetUnit = async (): Promise<void> => {
        await edizmStore.getAllEdizm();
      };

      promises.push(promiseFuncGetUnit());
      await Promise.all(promises);

      if (currentRequestVersion !== requestVersion) {
        // Прекращаем обработку запроса, сброшенного или замененного новым.
        return false;
      }

      // Не продолжаем подготовку строк после пустого ответа потребности.
      if (!isNeedsResponseValid) {
        state.isFetchError = true;
        return false;
      }

      // Загружаем первый уровень дочерних сущностей спецификации.
      const children = await fetchGetFirstLevelChildren({
        itemId: entity.id,
        itemType: entityType,
        ...(entityType !== IzdType.detal
          ? { includeProductionCompletion: true }
          : {}),
        // Один контекст определяет потребность и расчётные даты дочерних позиций.
        ...(requiredQuantity !== null && requiredQuantity !== undefined
          ? { requiredQuantity }
          : {}),
        ...(productionTaskId ? { productionTaskId } : {})
      });

      if (currentRequestVersion !== requestVersion) {
        // Не применяем спецификацию, полученную для прежней сущности.
        return false;
      }

      // Пустой ответ спецификации считаем ошибкой таблиц.
      if (!children) {
        state.isFetchError = true;
        return false;
      }

      const {
        cbed: cbeds,
        detal: detals,
        material: materials,
        pokDet: pokDets
      } = children;

      for (const cbed of cbeds) {
        // Расширяем тип локально, пока общий DTO первого уровня не описывает productionDelay.
        const cbedWithDelay = cbed as typeof cbed &
          IComplectationChildProductionDelay;

        cbedsItems.push({
          id: cbed.id,
          type: IzdType.cbed,
          designation: cbed.designation,
          name: cbed.name,
          isOrderedByStockOrder: cbed.isOrderedByStockOrder,
          countPerCbed: cbed.quantityPerAssembly,
          unit: getMesureShortName(1),
          image: cbed.image,
          demandByPT: cbed.needsByProductionTask,
          calculatedTimePreapare: cbed.calculateNeedsTime
            ? String(cbed.calculateNeedsTime)
            : null,
          productionDelay: cbedWithDelay.productionDelay ?? null,
          calculatedTimeComplectation: cbed.calculatedNeedsComplectTime
            ? String(cbed.calculatedNeedsComplectTime)
            : null,
          // Собственный срок сохраняем, а срок родителя нужен только при дефиците позиции.
          requiredTime:
            cbed.calculatedCreateTime ||
            (cbed.deficitByProductionTask < 0 && cbed.requiredManufactureDate)
              ? String(
                  cbed.calculatedCreateTime || cbed.requiredManufactureDate
                )
              : null,
          demandByShipment: cbed.needsByCustomerOrders,
          totalDeficit: cbed.totalDeficit,
          demandByStorage: cbed.needsByStockOrders,
          opeartionCount: cbed.operationsCount,
          deficitByPT: Math.min(cbed.deficitByProductionTask, 0),
          freeCount: cbed.freeQuantity,
          percent: cbed.percentCompletion,
          productionCompletionPercent: cbed.productionCompletionPercent,
          attention: cbed.attention,
          discontinued: cbed.discontinued,
          description: cbed.description
        });
      }

      for (const detal of detals) {
        // Расширяем тип локально, пока общий DTO первого уровня не описывает productionDelay.
        const detalWithDelay = detal as typeof detal &
          IComplectationChildProductionDelay;

        detalsItems.push({
          id: detal.id,
          type: IzdType.detal,
          image: detal.image,
          designation: detal.designation,
          name: detal.name,
          isOrderedByStockOrder: detal.isOrderedByStockOrder,
          countPerCbed: detal.quantityPerAssembly,
          unit: getMesureShortName(1),
          calculatedTimePreapare: detal.calculateNeedsTime
            ? String(detal.calculateNeedsTime)
            : null,
          productionDelay: detalWithDelay.productionDelay ?? null,
          // Собственный срок сохраняем, а срок родителя нужен только при дефиците позиции.
          requiredTime:
            detal.calculatedCreateTime ||
            (detal.deficitByProductionTask < 0 && detal.requiredManufactureDate)
              ? String(
                  detal.calculatedCreateTime || detal.requiredManufactureDate
                )
              : null,
          demandByShipment: detal.needsByCustomerOrders,
          totalDeficit: detal.totalDeficit,
          demandByPT: detal.needsByProductionTask,
          demandByStorage: detal.needsByStockOrders,
          opeartionCount: detal.operationsCount,
          deficitByPT: Math.min(detal.deficitByProductionTask, 0),
          freeCount: detal.freeQuantity,
          percent: detal.percentCompletion,
          productionCompletionPercent: detal.productionCompletionPercent,
          attention: detal.attention,
          description: detal.description,
          discontinued: detal.discontinued
        });
      }

      for (const material of materials) {
        materialsItems.push({
          id: material.id,
          type: IzdType.material,
          image: material.image,
          designation: material.designation || '-',
          name: material.name,
          isOrderedByStockOrder: material.isOrderedByStockOrder,
          calculatedTimeDelivery: material.minDeliveryDate,
          countPerCbed: material.quantityPerAssembly,
          unit: getMesureShortName(material.measureId),
          demandByShipment: material.needsByCustomerOrders,
          totalDeficit: material.totalDeficit,
          demandByPT: material.needsByProductionTask,
          demandByStorage: material.needsByStockOrders,
          opeartionCount: material.operationsCount,
          deficitByPT: Math.min(material.deficitByProductionTask, 0),
          freeCount: material.freeQuantity,
          percent: material.percentCompletion,
          attention: material.attention,
          description: material.description,
          discontinued: material.discontinued
        });
      }

      for (const pokDet of pokDets) {
        pokMaterialsItems.push({
          id: pokDet.id,
          type: IzdType.material,
          image: pokDet.image,
          designation: pokDet.designation || '-',
          name: pokDet.name,
          isOrderedByStockOrder: pokDet.isOrderedByStockOrder,
          countPerCbed: pokDet.quantityPerAssembly,
          calculatedTimeDelivery: pokDet.minDeliveryDate,
          unit: getMesureShortName(pokDet.measureId),
          demandByShipment: pokDet.needsByCustomerOrders,
          totalDeficit: pokDet.totalDeficit,
          demandByPT: pokDet.needsByProductionTask,
          demandByStorage: pokDet.needsByStockOrders,
          opeartionCount: pokDet.operationsCount,
          deficitByPT: Math.min(pokDet.deficitByProductionTask, 0),
          freeCount: pokDet.freeQuantity,
          percent: pokDet.percentCompletion,
          attention: pokDet.attention,
          description: pokDet.description,
          discontinued: pokDet.discontinued
        });
      }

      // Заменяем все таблицы только после успешной подготовки данных.
      state.cbeds = cbedsItems;
      state.detals = detalsItems;
      state.materials = materialsItems;
      state.pokMaterials = pokMaterialsItems;
      state.collectedParent = collectedParent;
      state.needByParent = needByParent;
      state.productionOrdered = entity.production_ordered;
      state.shipmentQuantity = entity.shipments_kolvo;
      return true;
    } catch (error) {
      if (currentRequestVersion !== requestVersion) {
        // Ошибка устаревшего запроса не относится к текущим таблицам.
        return false;
      }

      // Отмененный запрос не должен отображаться как ошибка таблиц.
      if (isAbortError(error)) return false;

      // Сохраняем текущие строки и включаем состояние ошибки.
      state.isFetchError = true;

      // Используем сообщение API для известной клиентской ошибки.
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return false;
      }

      throw error;
    }
  };

  /**
   * Полностью очищает таблицы комплектации при закрытии модального окна.
   */
  const resetComplectationTable = (): void => {
    // Инвалидируем любой запрос, который был запущен до закрытия модалки.
    requestVersion += 1;

    // Очищаем строки всех типов дочерних сущностей.
    state.cbeds = [];
    state.detals = [];
    state.pokMaterials = [];
    state.materials = [];
    state.shipmentQuantity = 0;
    state.needByParent = 0;
    state.collectedParent = 0;
    state.productionOrdered = 0;
    state.isFetchError = false;
  };

  return {
    state,
    getPercentComplect,
    calculateDeficitByProductionTask,
    getMesureShortName,
    initComplectationTable,
    resetComplectationTable
  };
};

export default useComplectationTable;
