import { DeficitComplectationEnum } from '@/components/Sclad/Complect/ModalsDeficit/enum';
import {
  IDeficitCompectationItem,
  IDeficitComplectationState,
  IParentDeficitComplectation,
  IDeficitSpecificationMeasure,
  IDeficitMaterialMeasure,
  IDeficitMaterialLabelInput,
  IDeficitOrderStatus,
  IShortDeficitComplectationInput
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import { useAssembleStore } from '@/stores/assemble';
import useAssemble from '@/api/assemble';
import { formatDeficitComplectationNumber } from './format-deficit-complectation-number';
import {
  ActionEntityTypes,
  DeficitComplectationComponent,
  EdizmIdByName,
  EntityCommonSpecification,
  IzdType,
  lessPlusNum,
  ModelAssemble,
  ModelCbed,
  ModelDetal,
  ModelMaterial,
  moreMinusNum,
  returnEzName,
  SpetificationEntityKeys,
  StockOrderType,
  UnitsEnum
} from '@pksep/zod-shared';
import { isNumber } from 'lodash';
import { reactive } from 'vue';

const PIECES_UNIT_ID = EdizmIdByName[UnitsEnum.pc];
const DEFAULT_CONVERT_RATE = 1;
const SINGLE_UNIT_MEASUREMENT_COUNT = 1;
const PIECES_UNIT_NAME = returnEzName(PIECES_UNIT_ID);

const useDeficitComplectation = () => {
  const { fetchDeficitComplectation } = useAssemble();
  const assembleStore = useAssembleStore();

  const state = reactive<IDeficitComplectationState>({
    assembly: null,
    complectations: [],
    leftToDo: 0,
    components: null
  });

  /**
   * Устанавливает список деталей
   */
  const setDetals = async (): Promise<void> => {
    // провекра на наличие детали в комплектации

    if (
      !state.assembly ||
      !state.assembly.cbed ||
      !state.assembly.cbed.listDetal ||
      !state.assembly.cbed.listDetal.length
    )
      return;

    const items: IDeficitCompectationItem[] = [];
    const promises = [];

    // оборачиаем в промис функцию для того, чтобы не блокировать поток
    const getDetalItemPromise = async (
      specDetal: EntityCommonSpecification
    ): Promise<void> => {
      const detal = state.components?.detals.find(
        item => item.id === specDetal.id
      );
      if (!detal) return;

      items.push(
        await getDeficitComplectation({
          assemble: state.assembly,
          entity: detal,
          quantity: specDetal.quantity,
          type: SpetificationEntityKeys.listDetal,
          unit: getComplectationMeasureId(SpetificationEntityKeys.listDetal)
        })
      );
    };

    for (const detal of state.assembly.cbed.listDetal) {
      promises.push(getDetalItemPromise(detal));
    }

    await Promise.all(promises);

    if (items.length) {
      const sorterdItems = items.sort((a, b) => a.name.localeCompare(b.name));

      state.complectations.push({
        label: DeficitComplectationEnum.detal,
        items: sorterdItems
      });
    }
  };

  /**
   * Устанавливает список сборок
   * @returns
   */
  const setCbeds = async (): Promise<void> => {
    if (
      !state.assembly ||
      !state.assembly.cbed ||
      !state.assembly.cbed.listCbed ||
      !state.assembly.cbed.listCbed.length
    )
      return;

    const items: IDeficitCompectationItem[] = [];
    const promises = [];

    const getCbedItemPromise = async (
      specCbed: EntityCommonSpecification
    ): Promise<void> => {
      const cbed = state.components?.cbeds.find(
        item => item.id === specCbed.id
      );

      if (!cbed) return;

      items.push(
        await getDeficitComplectation({
          assemble: state.assembly,
          entity: cbed,
          quantity: specCbed.quantity,
          type: SpetificationEntityKeys.listCbed,
          unit: getComplectationMeasureId(SpetificationEntityKeys.listCbed)
        })
      );
    };

    for (const cbed of state.assembly.cbed.listCbed) {
      promises.push(getCbedItemPromise(cbed));
    }

    await Promise.all(promises);

    if (items.length) {
      const sorterdItems = items.sort((a, b) => a.name.localeCompare(b.name));
      state.complectations.push({
        label: DeficitComplectationEnum.cbed,
        items: sorterdItems
      });
    }
  };

  /**
   * Устанавливает покупные детали
   */
  const setPokDetal = async (): Promise<void> => {
    if (
      !state.assembly ||
      !state.assembly.cbed ||
      !state.assembly.cbed.listPokDet ||
      !state.assembly.cbed.listPokDet.length
    )
      return;

    const items: IDeficitCompectationItem[] = [];
    const promises = [];

    const getPokDetalItemPromise = async (
      specMaterial: EntityCommonSpecification
    ): Promise<void> => {
      const material = state.components?.pokDets.find(
        item => item.id === specMaterial.id
      );
      if (!material) throw new Error('Покупная деталь комплектации не найдена');

      items.push(
        await getDeficitComplectation({
          type: SpetificationEntityKeys.listPokDet,
          entity: material,
          assemble: state.assembly,
          unit: getComplectationMeasureId(
            SpetificationEntityKeys.listPokDet,
            specMaterial
          ),
          quantity: specMaterial.quantity
        })
      );
    };

    for (const pokDetal of state.assembly.cbed.listPokDet) {
      promises.push(getPokDetalItemPromise(pokDetal));
    }

    await Promise.all(promises);

    if (items.length) {
      const sorterdItems = items.sort((a, b) => a.name.localeCompare(b.name));

      state.complectations.push({
        label: DeficitComplectationEnum.pokDetal,
        items: sorterdItems
      });
    }
  };

  const setMaterials = async (): Promise<void> => {
    if (
      !state.assembly ||
      !state.assembly.cbed ||
      !state.assembly.cbed.materialList ||
      !state.assembly.cbed.materialList.length
    )
      return;

    const items: IDeficitCompectationItem[] = [];
    const promises = [];

    const getMaterialItemPromise = async (
      specMaterial: EntityCommonSpecification
    ): Promise<void> => {
      const material = state.components?.materials.find(
        item => item.id === specMaterial.id
      );
      if (!material) throw new Error('Материал комплектации не найден');

      items.push(
        await getDeficitComplectation({
          assemble: state.assembly,
          entity: material,
          quantity: specMaterial.quantity,
          type: SpetificationEntityKeys.materialList,
          unit: getComplectationMeasureId(
            SpetificationEntityKeys.materialList,
            specMaterial
          )
        })
      );
    };

    for (const material of state.assembly.cbed.materialList) {
      promises.push(getMaterialItemPromise(material));
    }

    await Promise.all(promises);

    if (items.length) {
      const sorterdItems = items.sort((a, b) => a.name.localeCompare(b.name));
      state.complectations.push({
        label: DeficitComplectationEnum.material,
        items: sorterdItems
      });
    }
  };

  /**
   * Возвращает свободное количество элементов
   */
  const getFreeCount = (
    item: DeficitComplectationComponent | ModelCbed | ModelDetal | ModelMaterial
  ): number => moreMinusNum(item.quantity - item.in_kit);

  /**
   * Возвращает ЕИ материала из спецификации с поддержкой старого поля units
   */
  const getSpecificationMeasureId = (
    specification?: IDeficitSpecificationMeasure
  ): number => {
    return (
      Number(
        specification?.measureId ||
          specification?.measure_id ||
          specification?.units
      ) || PIECES_UNIT_ID
    );
  };

  /**
   * Возвращает ЕИ позиции комплектации
   */
  const getComplectationMeasureId = (
    type: SpetificationEntityKeys,
    specification?: IDeficitSpecificationMeasure
  ): number => {
    if (
      type === SpetificationEntityKeys.listCbed ||
      type === SpetificationEntityKeys.listDetal
    )
      return PIECES_UNIT_ID;

    return getSpecificationMeasureId(specification);
  };

  /**
   * Проверяет является ли позиция материалом
   */
  const isMaterialComplectationType = (
    type: SpetificationEntityKeys
  ): boolean =>
    type === SpetificationEntityKeys.listPokDet ||
    type === SpetificationEntityKeys.materialList;

  /**
   * Возвращает коэффициент пересчета материала в складские штуки
   */
  const getMaterialConvertRate = (
    material: IDeficitMaterialMeasure,
    measureId: number
  ): number => {
    const preparedConvertRate = Number(material.convertRate || 0);
    if (preparedConvertRate > 0) return preparedConvertRate;

    const currentUnit = material.units_measurement?.find(
      unitMeasurement => Number(unitMeasurement.unitTypeId) === measureId
    );

    return Number(currentUnit?.convertRate || DEFAULT_CONVERT_RATE);
  };

  /**
   * Проверяет, что материал учитывается только в штуках
   */
  const isOnlyPiecesMaterial = (
    material: IDeficitMaterialMeasure,
    measureId: number
  ): boolean => {
    const unitsMeasurement = material.units_measurement || [];

    return (
      measureId === PIECES_UNIT_ID ||
      (unitsMeasurement.length === SINGLE_UNIT_MEASUREMENT_COUNT &&
        unitsMeasurement[0].isBase &&
        Number(unitsMeasurement[0].unitTypeId) === PIECES_UNIT_ID)
    );
  };

  /**
   * Возвращает дефицит материала в складской и выбранной ЕИ
   */
  const getMaterialDeficitLabel = (
    data: IDeficitMaterialLabelInput
  ): string => {
    if (!data.stockDeficit) return '0';

    const stockDeficitLabel = formatDeficitComplectationNumber(
      data.stockDeficit
    );
    const specificationDeficitLabel = formatDeficitComplectationNumber(
      data.specificationDeficit
    );

    if (isOnlyPiecesMaterial(data.material, data.measureId)) {
      return `${stockDeficitLabel} ${PIECES_UNIT_NAME}`;
    }

    return `${stockDeficitLabel} ${PIECES_UNIT_NAME} / ${specificationDeficitLabel} ${returnEzName(data.measureId)}`;
  };

  /**
   * Возвращает отрицательное значение дефицита
   */
  const getNegativeDeficit = (deficit: number): number => {
    const preparedDeficit = Number(deficit || 0);
    if (!preparedDeficit || Number.isNaN(preparedDeficit)) return 0;

    return preparedDeficit > 0 ? -preparedDeficit : preparedDeficit;
  };

  /**
   * Возвращает статус заказа для позиции комплектации
   */
  const getComplectationOrderStatus = (
    orderedOnProduction: number
  ): IDeficitOrderStatus => {
    // Если позиция заказана, показываем тот же зеленый статус, что и в кратком дефиците
    if (orderedOnProduction > 0) {
      return {
        status: 'Заказано',
        statusType: 'green'
      };
    }

    // Без заказанного количества позиция считается не заказанной
    return {
      status: 'Не заказано',
      statusType: 'red'
    };
  };

  /**
   * Возвращает количество материала в ЕИ спецификации
   */
  const getMaterialSpecificationQuantity = (
    value: number | undefined,
    fallback: number
  ): number => {
    const preparedValue = Number(value || 0);

    return preparedValue || Number(fallback || 0);
  };

  /**
   * Возвращает отформатированную позицию комплектации
   * @param data
   * @returns
   */
  const getDeficitComplectation = async (
    data: IShortDeficitComplectationInput
  ): Promise<IDeficitCompectationItem> => {
    const entity = data.entity;

    // Общий дефицит
    const totalDeficit = entity.deficit;
    // свободное кол-во = кол-во на единицу - кол-во в наборах
    const freeCount = getFreeCount(entity);
    const isMaterial = isMaterialComplectationType(data.type);
    const material = entity;
    const convertRate = isMaterial
      ? getMaterialConvertRate(material, data.unit)
      : DEFAULT_CONVERT_RATE;
    const quantityByStockUnit = isMaterial
      ? Math.ceil(data.quantity / convertRate)
      : data.quantity;

    // Кол-во на единицу * кол-во оставшихся
    const requiredToParentCount = quantityByStockUnit * state.leftToDo;

    // Дефит по комплектации = свободное кол-во - кол-во на единицу * кол-во оставшихся сделать
    const deficitByComplectation = lessPlusNum(
      freeCount - requiredToParentCount
    );
    let deficitByComplectationLabel: string | undefined = undefined;

    if (isMaterial) {
      const stockDeficit = Number(deficitByComplectation || 0);
      const availableStockQuantity = Math.min(freeCount, requiredToParentCount);
      const specificationDeficit = -moreMinusNum(
        data.quantity * state.leftToDo - availableStockQuantity * convertRate
      );

      deficitByComplectationLabel = getMaterialDeficitLabel({
        material,
        measureId: data.unit,
        stockDeficit,
        specificationDeficit
      });
    }

    // Обозначение
    let designation = '-';
    if ('designation' in entity) {
      designation = entity.designation;
    }

    // Общая потребность склада
    let totalDemand = 0;
    if ('deficit_by_sclad' in entity) {
      const { deficit_by_sclad } = entity;
      totalDemand = deficit_by_sclad > 0 ? deficit_by_sclad : -deficit_by_sclad;
    }

    // потребность на позицию
    const demand =
      totalDemand < requiredToParentCount ? totalDemand : requiredToParentCount;
    // Заказано на складе
    let orderedOnProduction = 0;

    if ('delivery_ordered' in entity) {
      orderedOnProduction = entity.delivery_ordered;
    }

    if ('production_ordered' in entity) {
      orderedOnProduction = entity.production_ordered;
    }

    // Статус заказа
    const { status, statusType } =
      getComplectationOrderStatus(orderedOnProduction);

    // Процент готовности
    let reandess = 0;

    let assembleId: number,
      metalloworkingId: number = undefined;

    let entityType:
      | ActionEntityTypes.detal
      | ActionEntityTypes.cbed
      | ActionEntityTypes.material = ActionEntityTypes.material;

    if (data.type === SpetificationEntityKeys.listDetal) {
      entityType = ActionEntityTypes.detal;

      const entity = data.entity;

      if (entity.metaloworking?.[0]) {
        const metalloworkingEntity = entity.metaloworking[0];
        const metalloworking = metalloworkingEntity;

        metalloworkingId = metalloworkingEntity.id;

        // Получаем процент готовности
        if (metalloworking && 'precentCreated' in metalloworking) {
          reandess = +metalloworking.precentCreated;
        }
      }
    }

    if (data.type === SpetificationEntityKeys.listCbed) {
      entityType = ActionEntityTypes.cbed;

      const entity = data.entity;

      if (entity.assemble?.[0]) {
        const assembleEntity = entity.assemble[0];
        const assemble = assembleEntity;

        assembleId = assembleEntity.id;

        // Получаем процент готовности
        if (assemble && 'precentCreated' in assemble) {
          reandess = +assemble.precentCreated;
        }
      }
    }

    let discontinued = false;

    if ('discontinued' in entity) {
      discontinued = entity.discontinued;
    }

    return {
      type: data.type,
      metalloworkingId,
      assembleId,
      entityType,
      count: entity.quantity,
      countPerUnit: data.quantity,
      deficitByComplectation,
      deficitByComplectationLabel,
      demand,
      ei: returnEzName(data.unit),
      freeCount,
      id: entity.id,
      inKits: entity.in_kit,
      name: entity.name,
      orderedOnProduction,
      pleace: 0,
      reandess,
      status,
      statusType,
      totalDeficit,
      totalDemand,
      isOrderedByStockOrder: Boolean(entity.isOrderedByStockOrder),
      attention: entity.attention,
      discontinued,
      description: entity.description,
      designation
    };
  };

  /**
   * Возвращает отформатированную позицию комплектации
   * @param data
   * @returns
   */
  const getDeepDeficitComplectation = async (
    data: (
      | {
          type: SpetificationEntityKeys.listCbed;
          entity: ModelCbed;
        }
      | {
          type: SpetificationEntityKeys.listDetal;
          entity: ModelDetal;
        }
      | {
          type:
            | SpetificationEntityKeys.listPokDet
            | SpetificationEntityKeys.materialList;
          entity: ModelMaterial;
        }
    ) & {
      assemble: ModelAssemble;
      unit: number;
      quantity: number;
    }
  ): Promise<IDeficitCompectationItem> => {
    const entity = data.entity;

    // Общий дефицит
    const totalDeficit = entity.totalDeficit;
    // свободное кол-во = кол-во на единицу - кол-во в наборах
    const freeCount = entity.freeQuantity;
    const isMaterial = isMaterialComplectationType(data.type);
    const needsTotal = Number(entity.needsTotal || 0);
    const material = entity as ModelMaterial & {
      needsBySpecificationNotConverted?: number;
      needsTotalNotConverted?: number;
    };

    // Дефит по комплектации = свободное кол-во - кол-во на единицу * кол-во оставшихся сделать
    const deficitByComplectation = isMaterial
      ? lessPlusNum(freeCount - needsTotal)
      : getNegativeDeficit(entity.complectationDeficit);
    let deficitByComplectationLabel: string | undefined = undefined;

    if (isMaterial) {
      const stockDeficit = Number(deficitByComplectation || 0);
      const convertRate = getMaterialConvertRate(material, data.unit);
      const availableStockQuantity = Math.min(freeCount, needsTotal);
      const specificationDeficit = -moreMinusNum(
        getMaterialSpecificationQuantity(
          material.needsTotalNotConverted,
          needsTotal
        ) -
          availableStockQuantity * convertRate
      );

      deficitByComplectationLabel = getMaterialDeficitLabel({
        material,
        measureId: data.unit,
        stockDeficit,
        specificationDeficit
      });
    }

    // Обозначение
    const designation = entity.childDesignation;

    // Общая потребность склада
    let totalDemand = 0;

    totalDemand = entity.deficitBySclad;

    // потребность на позицию
    const demand = entity.needsTotal;

    // Заказано на складе
    const orderedOnProduction = Number(
      (entity as { productionOrdered?: number }).productionOrdered || 0
    );

    // Статус заказа должен совпадать с кратким дефицитом
    const { status, statusType } =
      getComplectationOrderStatus(orderedOnProduction);

    // Процент готовности
    let reandess = 0;

    let assembleId: number = undefined;
    let metalloworkingId: number = undefined;

    if (entity.productionEntityType === StockOrderType.metall) {
      metalloworkingId = entity.productionEntityID;
    } else {
      assembleId = entity.productionEntityID;
    }
    const assigne = {
      [SpetificationEntityKeys.listCbed]: ActionEntityTypes.cbed,
      [SpetificationEntityKeys.listDetal]: ActionEntityTypes.detal,
      [SpetificationEntityKeys.listPokDet]: ActionEntityTypes.detal,
      [SpetificationEntityKeys.materialList]: ActionEntityTypes.material
    };
    const entityType:
      | ActionEntityTypes.detal
      | ActionEntityTypes.cbed
      | ActionEntityTypes.material = assigne[data.type];

    reandess = entity.percentCreated;

    let discontinued = false;

    if ('discontinued' in entity) {
      discontinued = entity.discontinued;
    }

    // Сущность принадлежность
    let parent: IParentDeficitComplectation = undefined;

    if (entity.parendId) {
      parent = {
        id: entity.parendId,
        type: entity.parentType,
        name: entity.parentName,
        designation: entity.parentDesignation,
        countCompleted: entity.parentCollected,
        attention: entity.relativeAttention,
        discontinued: entity.relativeDiscontinued
      };
    }

    return {
      type: data.type,
      parent,
      metalloworkingId,
      assembleId,
      entityType,
      count: entity.quantity,
      countPerUnit: isMaterial
        ? getMaterialSpecificationQuantity(
            material.needsBySpecificationNotConverted,
            entity.needsBySpecification
          )
        : entity.needsBySpecification,
      deficitByComplectation,
      deficitByComplectationLabel,
      demand,
      ei: returnEzName(data.unit),
      freeCount,
      id: entity.childId,
      inKits: entity.inKit,
      name: entity.childName,
      orderedOnProduction,
      pleace: 0,
      reandess,
      status,
      statusType,
      totalDeficit,
      totalDemand,
      isOrderedByStockOrder: Boolean(entity.isOrderedByStockOrder),
      attention: entity.attention,
      discontinued,
      description: entity.description,
      designation
    };
  };

  /**
   * Устанавливает в state кол-во единици, сколько осталось собрать с учетом уже собранных наборов
   * @param assemble
   */
  const setLeftToDo = (assemble: ModelAssemble): void => {
    state.leftToDo = moreMinusNum(
      assemble.kolvo_shipments - assemble.kolvo_create - assemble.collected
    );
  };

  /**
   * Получает и сортирует комплектации по сборке
   *
   * Сортирует типы комплектации (сборки - детали - покупные детали - материалы)
   * @param assembly
   */
  const setComplectations = async (assembly: ModelAssemble): Promise<void> => {
    // Получаем сборку
    state.assembly = assembly;

    // Считаем сколько осталось собрать
    setLeftToDo(assembly);

    // Разрешение определяется корнем; карточки баз и чужие типы дефицитов не запрашиваются.
    state.components = await fetchDeficitComplectation(
      assembly.id,
      assembly.type_izd as IzdType
    );

    // Кладем все функции получения элементов комлпектации в массив для promises
    const promises = [];
    promises.push(setDetals(), setCbeds(), setPokDetal(), setMaterials());

    // Дожидаемся завершение всех функций
    await Promise.all(promises);

    // формируем массив для сортировки
    const sortedArr = [
      DeficitComplectationEnum.cbed,
      DeficitComplectationEnum.detal,
      DeficitComplectationEnum.pokDetal,
      DeficitComplectationEnum.material
    ];

    // Сортиурем комплектации по типу
    state.complectations.sort((a, b) => {
      return sortedArr.indexOf(a.label) - sortedArr.indexOf(b.label);
    });
  };

  /**
   * Проверяет является ли сущность дефицитной
   * @param entity
   * @returns
   */
  const isDeficit = (
    entity: (ModelCbed | ModelDetal | ModelMaterial) & {
      count_to_obj?: number | string;
    }
  ): boolean => {
    const quantity = isNumber(entity.count_to_obj)
      ? +entity.count_to_obj
      : entity.quantity;
    const needByParent = quantity * state.leftToDo;
    const freeCount = getFreeCount(entity);

    return Boolean(lessPlusNum(freeCount - needByParent));
  };

  type DeficitInput =
    | { type: SpetificationEntityKeys.listCbed; entity: ModelCbed }
    | { type: SpetificationEntityKeys.listDetal; entity: ModelDetal }
    | {
        type:
          | SpetificationEntityKeys.listPokDet
          | SpetificationEntityKeys.materialList;
        entity: ModelMaterial;
      };

  const setDeepDeficitItems = async <T extends DeficitInput>(
    assembly: ModelAssemble,
    entities: T[],
    type: T['type']
  ): Promise<void> => {
    const items: IDeficitCompectationItem[] = [];
    const promises = [];

    for (const entity of entities) {
      const entityPorimisesFunc = async () => {
        const quantity = entity.quantity;

        const item = await getDeepDeficitComplectation({
          assemble: assembly,
          entity,
          quantity,
          type: type,
          unit: getComplectationMeasureId(type, entity)
        } as any);

        items.push(item);
      };

      promises.push(entityPorimisesFunc());
    }

    await Promise.all(promises);

    if (items.length) {
      const assigneObjectType = {
        [SpetificationEntityKeys.listCbed]: DeficitComplectationEnum.cbed,
        [SpetificationEntityKeys.listDetal]: DeficitComplectationEnum.detal,
        [SpetificationEntityKeys.listPokDet]: DeficitComplectationEnum.pokDetal,
        [SpetificationEntityKeys.materialList]:
          DeficitComplectationEnum.material
      };

      const sorterdItems = items.sort((a, b) => a.name.localeCompare(b.name));
      state.complectations.push({
        label: assigneObjectType[type],
        items: sorterdItems
      });
    }
  };

  const setDeepComplectations = async (
    assembly: ModelAssemble
  ): Promise<void> => {
    state.assembly = assembly;

    setLeftToDo(assembly);

    const res = await assembleStore.fethcGetDeepDeficit({
      id: assembly.id,
      entityId: assembly.cbed.id,
      assembleType: IzdType[assembly.type_izd]
    });

    if (!res) return;

    const promises = [
      setDeepDeficitItems(
        assembly,
        res.cbeds,
        SpetificationEntityKeys.listCbed
      ),
      setDeepDeficitItems(
        assembly,
        res.detals,
        SpetificationEntityKeys.listDetal
      ),
      setDeepDeficitItems(
        assembly,
        res.materials,
        SpetificationEntityKeys.materialList
      ),
      setDeepDeficitItems(
        assembly,
        res.pokDets,
        SpetificationEntityKeys.listPokDet
      )
    ];

    await Promise.all(promises);

    // формируем массив для сортировки
    const sortedArr = [
      DeficitComplectationEnum.cbed,
      DeficitComplectationEnum.detal,
      DeficitComplectationEnum.pokDetal,
      DeficitComplectationEnum.material
    ];

    // Сортиурем комплектации по типу
    state.complectations.sort((a, b) => {
      return sortedArr.indexOf(a.label) - sortedArr.indexOf(b.label);
    });
  };

  const resetComplectations = (): void => {
    state.complectations = [];
  };

  return {
    state,
    setComplectations,
    setDeepComplectations,
    isDeficit,
    resetComplectations
  };
};

export default useDeficitComplectation;
