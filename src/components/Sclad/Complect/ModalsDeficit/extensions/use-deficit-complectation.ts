import {
  IDeficitCompectationItem,
  IDeficitComplectationArrItems
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useMaterialStore } from '@/stores/material';
import { useScladStore } from '@/stores/sclad';
import {
  IzdType,
  ModelAssemble,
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
  }>({
    assembly: null,
    complectations: []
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
    const getDetalItemPromise = async (id: number): Promise<void> => {
      const detal = await detalStore.getOneDetal({
        id: id,
        modelsInclude: ['metaloworking']
      });
      if (!detal) return;

      // const metalloworking = JSON.parse(JSON.stringify(detal.metaloworking));
      // detal.metaloworking = null;

      const demandByParents = await scladStore.fetchNeedsByParent({
        type: IzdType.detal,
        id: id,
        parentId: state.assembly.cbed.id,
        parentType: IzdType[state.assembly.type_izd]
      });

      items.push({
        type: SpetificationEntityKeys.listDetal,
        count: 0,
        countPerUnit: 0,
        deficitByComplectation: 0,
        demand: 0,
        designation: detal.designation,
        ei: 'f',
        freeCount: 0,
        id: detal.id,
        inKits: detal.in_kit,
        name: detal.name,
        orderedOnProduction: 0,
        pleace: 0,
        reandess: 10,
        status: '',
        totalDeficit: 0,
        totalDemand: demandByParents.needs_by_parent_scald_orders,
        attention: detal.attention,
        description: detal.description,
        discontinued: detal.discontinued
      });
    };

    for (const detal of state.assembly.cbed.listDetal) {
      promises.push(getDetalItemPromise(detal.id));
    }

    await Promise.all(promises);

    if (items.length)
      state.complectations.push({
        label: 'Детали',
        items: items
      });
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

    const getCbedItemPromise = async (id: number): Promise<void> => {
      const cbed = await cbedStore.getOneCbEdById({
        id: id,
        modelsInclude: ['assemble']
      });

      console.log('cbed', cbed);

      if (!cbed) return;

      items.push({
        type: SpetificationEntityKeys.listCbed,
        count: 0,
        countPerUnit: 0,
        deficitByComplectation: 0,
        demand: 0,
        designation: cbed.designation,
        ei: 'f',
        freeCount: 0,
        id: cbed.id,
        inKits: cbed.in_kit,
        name: cbed.name,
        orderedOnProduction: 0,
        pleace: 0,
        reandess: 10,
        status: '',
        totalDeficit: 0,
        totalDemand: 0,
        attention: cbed.attention,
        description: cbed.description,
        discontinued: cbed.discontinued
      });
    };

    for (const cbed of state.assembly.cbed.listCbed) {
      promises.push(getCbedItemPromise(cbed.id));
    }

    await Promise.all(promises);

    console.log('items', items);

    if (items.length)
      state.complectations.push({
        label: 'Сборки',
        items: items
      });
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

    const getPokDetalItemPromise = async (id: number): Promise<void> => {
      const material = await materialStore.fetchGetOneMaterial({
        id: id,
        light: true
      });

      items.push({
        type: SpetificationEntityKeys.listPokDet,
        count: 0,
        countPerUnit: 0,
        deficitByComplectation: 0,
        demand: 0,
        designation: '-',
        ei: 'f',
        freeCount: 0,
        id: material.id,
        inKits: material.in_kit,
        name: material.name,
        orderedOnProduction: 0,
        pleace: 0,
        reandess: 10,
        status: '',
        totalDeficit: 0,
        totalDemand: 0,
        attention: material.attention,
        description: material.description
      });
    };

    for (const pokDetal of state.assembly.cbed.listPokDet) {
      promises.push(getPokDetalItemPromise(pokDetal.id));
    }

    await Promise.all(promises);

    if (items.length)
      state.complectations.push({
        label: 'Покупные детали',
        items: items
      });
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

    const getMaterialItemPromise = async (id: number): Promise<void> => {
      const material = await materialStore.fetchGetOneMaterial({
        id: id,
        light: true
      });

      items.push({
        type: SpetificationEntityKeys.materialList,
        count: 0,
        countPerUnit: 0,
        deficitByComplectation: 0,
        demand: 0,
        ei: 'f',
        freeCount: 0,
        id: material.id,
        inKits: material.in_kit,
        name: material.name,
        orderedOnProduction: 0,
        pleace: 0,
        reandess: 10,
        status: '',
        totalDeficit: 0,
        totalDemand: 0,
        attention: material.attention,
        description: material.description,
        designation: '-'
      });
    };

    for (const material of state.assembly.cbed.materialList) {
      promises.push(getMaterialItemPromise(material.id));
    }

    await Promise.all(promises);

    if (items.length)
      state.complectations.push({
        label: 'Материалы',
        items: items
      });
  };

  const setComplectations = async (assembly: ModelAssemble): Promise<void> => {
    state.assembly = assembly;

    const promises = [];
    promises.push(setDetals(), setCbeds(), setPokDetal(), setMaterials());

    await Promise.all(promises);
  };

  return {
    state,
    setComplectations
  };
};

export default useDeficitComplectation;
