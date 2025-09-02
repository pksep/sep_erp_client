import { DeficitComplectationEnum } from '@/components/Sclad/Complect/ModalsDeficit/enum';
import {
  IDeficitCompectationItem,
  IDeficitComplectationArrItems
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useMaterialStore } from '@/stores/material';
import { useScladStore } from '@/stores/sclad';
import {
  EntityCommonSpecification,
  lessPlusNum,
  ModelAssemble,
  ModelCbed,
  ModelDetal,
  ModelMaterial,
  moreMinusNum,
  returnEzName,
  SpetificationEntityKeys
} from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

const useDeficitComplectation = () => {
  const detalStore = useDetalStore();
  const scladStore = useScladStore();
  const cbedStore = useCbedStore();
  const materialStore = useMaterialStore();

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
        modelsInclude: ['metaloworking']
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
        modelsInclude: ['assemble']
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
      console.log('cbed in list', cbed);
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
    let totalDemand = 0;
    const totalDeficit = entity.deficit;
    // свободное кол-во = кол-во на единицу - кол-во в наборах
    const freeCount = moreMinusNum(entity.quantity - entity.in_kit);

    // Кол-во на единицу * кол-во оставшихся
    const requiredToParentCount = data.quantity * state.leftToDo;

    // Дефит по комплектации = свободное кол-во - кол-во на единицу * кол-во оставшихся сделать
    const deficitByComplectation = lessPlusNum(
      freeCount - requiredToParentCount
    );

    let designation = '-';
    if ('designation' in entity) {
      designation = entity.designation;
    }

    if ('deficit_by_sclad' in entity) {
      const { deficit_by_sclad } = entity;
      totalDemand = deficit_by_sclad > 0 ? deficit_by_sclad : -deficit_by_sclad;
    }

    const demand =
      totalDemand < requiredToParentCount ? totalDemand : requiredToParentCount;

    let orderedOnProduction = 0;

    if ('deliveries_kolvo' in entity) {
      orderedOnProduction = entity.deliveries_kolvo;
    }

    if ('production_ordered' in entity) {
      orderedOnProduction = entity.production_ordered;
    }

    // if (data.type === SpetificationEntityKeys.listDetal) {
    //   const demandByParents = await scladStore.fetchNeedsByParent({
    //     type: IzdType.detal,
    //     id: entity.id,
    //     parentId: state.assembly.cbed.id,
    //     parentType: IzdType[state.assembly.type_izd]
    //   });

    //   totalDeficit = demandByParents.needs_by_parent_scald_orders;
    // }

    // if (data.type === SpetificationEntityKeys.listCbed) {
    //   const demandByParents = await scladStore.fetchNeedsByParent({
    //     type: IzdType.cbed,
    //     id: entity.id,
    //     parentId: state.assembly.cbed.id,
    //     parentType: IzdType[state.assembly.type_izd]
    //   });

    //   totalDeficit = demandByParents.needs_by_parent_scald_orders;
    // }

    return {
      type: data.type,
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
      reandess: 10,
      status: '',
      totalDeficit,
      totalDemand,
      attention: entity.attention,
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
