import { DeficitComplectationEnum } from '@/components/Sclad/Complect/ModalsDeficit/enum';
import {
  IActualShipmentSource,
  IDeficitCompectationItem,
  IDeficitComplectationState,
  IDeficitProductionPath,
  IDeepDeficitComplectationInput,
  IShortDeficitComplectationInput,
  IParentDeficitComplectation,
  IRelativeActualShipmentSource
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import useAssemble from '@/api/assemble';
import type { IDeepDeficitItemWithOperations } from '@/api/interface/deficit.interface';
import {
  getShortDeficitValues,
  getDeepDeficitValues,
  getComplectationMeasureId,
  type DeficitMaterialUnits
} from '@pksep/zod-shared';
import {
  ActionEntityTypes,
  EntityCommonSpecification,
  EntityTypes,
  IzdType,
  lessPlusNum,
  ModelAssemble,
  ModelCbed,
  ModelDetal,
  ModelMaterial,
  moreMinusNum,
  SpetificationEntityKeys,
  StockOrderType
} from '@pksep/zod-shared';
import { isNumber } from 'lodash';
import { reactive } from 'vue';

const useDeficitComplectation = () => {
  const { fetchDeficitComplectation, fetchDeepDeficit } = useAssemble();
  const productionPaths = new Map<string, IDeficitProductionPath>();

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
   * Возвращает отформатированную позицию комплектации
   * @param data
   * @returns
   */
  const getDeficitComplectation = async (
    data: IShortDeficitComplectationInput
  ): Promise<IDeficitCompectationItem> => {
    const entity = data.entity;

    const values = getShortDeficitValues(data, state.leftToDo);
    const demand = values.demand;
    const designation = 'designation' in entity ? entity.designation : '-';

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
      ...values,
      demand,
      type: data.type,
      metalloworkingId,
      assembleId,
      // Сохраняем счётчик выбранной сборки/МО без дополнительных запросов.
      operations:
        data.type === SpetificationEntityKeys.listCbed
          ? entity.assemble?.[0]?.operations
          : data.type === SpetificationEntityKeys.listDetal
            ? entity.metaloworking?.[0]?.operations
            : undefined,
      actualShipmentId: (entity as IActualShipmentSource).actual_shipment_id,
      entityType,
      id: entity.id,
      name: entity.name,
      reandess,
      isOrderedByStockOrder: Boolean(
        'isOrderedByStockOrder' in entity && entity.isOrderedByStockOrder
      ),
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
    data: IDeepDeficitComplectationInput
  ): Promise<IDeficitCompectationItem> => {
    const entity = data.entity;

    const values = getDeepDeficitValues(data);
    const designation = entity.childDesignation;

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
    } as const;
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
        // Принадлежность открывает своё производство, а не путь дочерней строки.
        ...productionPaths.get(`${entity.parentType}-${entity.parendId}`),
        id: entity.parendId,
        type: EntityTypes[entity.parentType],
        name: entity.parentName,
        designation: entity.parentDesignation,
        actualShipmentId: (entity as IRelativeActualShipmentSource)
          .relativeActualShipmentId,
        countCompleted: entity.parentCollected,
        attention: entity.relativeAttention,
        discontinued: entity.relativeDiscontinued
      };
    }

    return {
      ...values,
      type: data.type,
      parent,
      metalloworkingId,
      assembleId,
      operations: entity.operations,
      actualShipmentId: (entity as IActualShipmentSource).actual_shipment_id,
      entityType,
      id: entity.childId,
      name: entity.childName,
      reandess,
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
    const freeCount = moreMinusNum(entity.quantity - entity.in_kit);

    return Boolean(lessPlusNum(freeCount - needByParent));
  };

  const setDeepDeficitItems = async (
    assembly: ModelAssemble,
    entities: (IDeepDeficitItemWithOperations & DeficitMaterialUnits)[],
    type: SpetificationEntityKeys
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
        });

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

  /** Загружает полный дефицит и связывает строки с путями их принадлежности. */
  const setDeepComplectations = async (
    assembly: ModelAssemble
  ): Promise<void> => {
    state.assembly = assembly;

    setLeftToDo(assembly);

    const res = await fetchDeepDeficit({
      id: assembly.id,
      entityId: assembly.cbed.id,
      assembleType: IzdType[assembly.type_izd]
    });

    if (!res) return;

    // Строим индекс один раз: родитель может встречаться в нескольких строках.
    productionPaths.clear();
    productionPaths.set(`${assembly.type_izd}-${assembly.cbed.id}`, {
      assembleId: assembly.id,
      operations: assembly.cbed.techProcesses?.operations?.length
    });

    for (const entity of res.cbeds) {
      productionPaths.set(`${IzdType.cbed}-${entity.childId}`, {
        assembleId: entity.productionEntityID,
        operations: entity.operations
      });
    }

    for (const entity of res.detals) {
      productionPaths.set(`${IzdType.detal}-${entity.childId}`, {
        metalloworkingId: entity.productionEntityID,
        operations: entity.operations
      });
    }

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
