import { DeficitComplectationEnum } from '@/components/Sclad/Complect/ModalsDeficit/enum';
import {
  IDeficitCompectationItem,
  IDeficitComplectationArrItems,
  TDeficitComplectationStatus
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import { useAssembleStore } from '@/stores/assemble';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useMaterialStore } from '@/stores/material';
import { useMetalworkingStore } from '@/stores/metaloworking';
import {
  ActionEntityTypes,
  EntityCommonSpecification,
  lessPlusNum,
  ModelAssemble,
  ModelCbed,
  ModelDetal,
  ModelMaterial,
  ModuleInclude,
  moreMinusNum,
  returnEzName,
  SpetificationEntityKeys
} from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

const useDeficitComplectation = () => {
  const detalStore = useDetalStore();
  const cbedStore = useCbedStore();
  const materialStore = useMaterialStore();
  const metaloworkingStore = useMetalworkingStore();
  const assembleStore = useAssembleStore();

  const state = reactive<{
    assembly: ModelAssemble | null;
    complectations: IDeficitComplectationArrItems<IDeficitCompectationItem>[];
    leftToDo: number;
  }>({
    assembly: null,
    complectations: [],
    leftToDo: 0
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
      const detal = await detalStore.getOneDetal({
        id: specDetal.id,
        modelsInclude: [ModuleInclude.metaloworking]
      });
      if (!detal) return;

      items.push(
        await getDeficitComplectation({
          assemble: state.assembly,
          entity: detal,
          quantity: specDetal.quantity,
          type: SpetificationEntityKeys.listDetal,
          unit: specDetal.units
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
      const cbed = await cbedStore.getOneCbEdById({
        id: specCbed.id,
        modelsInclude: [ModuleInclude.assemble]
      });

      if (!cbed) return;

      items.push(
        await getDeficitComplectation({
          assemble: state.assembly,
          entity: cbed,
          quantity: specCbed.quantity,
          type: SpetificationEntityKeys.listCbed,
          unit: specCbed.units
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
      const material = await materialStore.fetchGetOneMaterial({
        id: specMaterial.id,
        light: true
      });

      items.push(
        await getDeficitComplectation({
          type: SpetificationEntityKeys.listPokDet,
          entity: material,
          assemble: state.assembly,
          unit: specMaterial.units,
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
      const material = await materialStore.fetchGetOneMaterial({
        id: specMaterial.id,
        light: true
      });

      items.push(
        await getDeficitComplectation({
          assemble: state.assembly,
          entity: material,
          quantity: specMaterial.quantity,
          type: SpetificationEntityKeys.materialList,
          unit: specMaterial.units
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
    const totalDeficit = entity.deficit;
    // свободное кол-во = кол-во на единицу - кол-во в наборах
    const freeCount = moreMinusNum(entity.quantity - entity.in_kit);

    // Кол-во на единицу * кол-во оставшихся
    const requiredToParentCount = data.quantity * state.leftToDo;

    // Дефит по комплектации = свободное кол-во - кол-во на единицу * кол-во оставшихся сделать
    const deficitByComplectation = lessPlusNum(
      freeCount - requiredToParentCount
    );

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

    // Заказано на производстве
    let orderedOnProduction = 0;

    if ('deliveries_kolvo' in entity) {
      orderedOnProduction = entity.deliveries_kolvo;
    }

    if ('production_ordered' in entity) {
      orderedOnProduction = entity.production_ordered;
    }

    // Статус
    let status = 'Не заказано';
    let statusType: TDeficitComplectationStatus = 'red';
    if (orderedOnProduction > 0) {
      status = 'Заказано';
      statusType = 'green';
    }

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

      if (data.entity.metaloworking[0]) {
        const metalloworkingEntity = data.entity.metaloworking[0];
        const metalloworking = await metaloworkingStore.fetchMetaloworkingById(
          metalloworkingEntity.id
        );

        metalloworkingId = metalloworkingEntity.id;

        // Получаем процент готовности
        if (metalloworking && 'precentCreated' in metalloworking) {
          reandess = +metalloworking.precentCreated;
        }
      }
    }

    if (data.type === SpetificationEntityKeys.listCbed) {
      entityType = ActionEntityTypes.cbed;

      if (data.entity.assemble[0]) {
        const assembleEntity = data.entity.assemble[0];
        const assemble = await assembleStore.fetchAssembleById(
          assembleEntity.id
        );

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

  return {
    state,
    setComplectations
  };
};

export default useDeficitComplectation;
