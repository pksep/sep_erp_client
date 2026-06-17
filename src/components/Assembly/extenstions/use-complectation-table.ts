import useCbed from '@/api/cbed';
import useDetal from '@/api/detal';
import useMaterials from '@/api/materials';
import useProductionTask from '@/api/production-task';
import { IComplectationTableItem } from '@/components/Assembly/interfaces/interfaces';
import { useEdizmStore } from '@/stores/edizm';
import { $tt } from '@/utils/translate';
import {
  calculateByMeasurementRate,
  EntityCommonSpecification,
  IzdType,
  ModelCbed,
  ModelDetal,
  ModelTechProcess,
  ModuleInclude,
  moreMinusNum,
  returnKolvoCreateWorking
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import { reactive } from 'vue';

const useComplectationTable = () => {
  const edizmStore = useEdizmStore();
  const { allEdizm } = storeToRefs(edizmStore);

  const { fetchNeedsByProductionTask } = useProductionTask();
  const { fetchById, fetchGetOneCbedTechProcess } = useCbed();
  const { fetchGetDetal, fetchGetOneDetalTechProcess } = useDetal();
  const { fetchMaterialById } = useMaterials();

  const state = reactive<{
    detals: IComplectationTableItem[];
    cbeds: IComplectationTableItem[];
    materials: IComplectationTableItem[];
    pokMaterials: IComplectationTableItem[];
    needByParent: number;
    collectedParent: number;
    productionOrdered: number;
    shipmentQuantity: number;
  }>({
    cbeds: [],
    detals: [],
    materials: [],
    pokMaterials: [],
    needByParent: 0,
    collectedParent: 0,
    productionOrdered: 0,
    shipmentQuantity: 0
  });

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

  const initComplectationTable = async (
    entityType: IzdType,
    entity: {
      id: number;
      production_ordered: number;
      shipments_kolvo: number;
      listCbed: EntityCommonSpecification[];
      listDetal: EntityCommonSpecification[];
      listPokDet: EntityCommonSpecification[];
      materialList: EntityCommonSpecification[];
    },
    collected: number = 0
  ): Promise<void> => {
    if (!entity) return;

    state.collectedParent = entityType === IzdType.detal ? 0 : collected;

    const promises = [];

    if (entity?.id && entityType) {
      const promiseFunc = async (): Promise<void> => {
        state.needByParent = await fetchNeedsByProductionTask({
          id: entity?.id,
          productionType: entityType
        });
      };

      promises.push(promiseFunc());
    }

    const promiseFuncGetUnit = async (): Promise<void> => {
      await edizmStore.getAllEdizm();
    };

    promises.push(promiseFuncGetUnit());

    await Promise.all(promises);

    state.productionOrdered = entity.production_ordered;
    state.shipmentQuantity = entity.shipments_kolvo;

    if (entityType !== IzdType.detal) {
      if (entity.listCbed) {
        try {
          const listCbed = entity.listCbed;

          for (const listCbedItem of listCbed) {
            const cbed = await fetchById({
              id: listCbedItem.id,
              modelsInclude: [ModuleInclude.assemble, ModuleInclude.techProcess]
            });
            if (!cbed) continue;

            const { techProcesses } = await fetchGetOneCbedTechProcess(cbed.id);
            const percent = getPercentComplect(techProcesses, cbed);

            state.cbeds.push({
              id: listCbedItem.id,
              type: IzdType.cbed,
              designation: listCbedItem.designation,
              name: listCbedItem.name,
              isOrderedByStockOrder: cbed.isOrderedByStockOrder,
              countPerCbed: listCbedItem.quantity,
              unit: getMesureShortName(listCbedItem.measureId),
              image: cbed.ava_path,
              demandByPT: listCbedItem.quantity * state.needByParent,
              calculatedTimePreapare: cbed.calculateNeedsTime,
              calculatedTimeComplectation: cbed.calculateComplectNeedsTime,
              requiredTime: cbed.calculatedCreateTime,
              demandByShipment: state.shipmentQuantity * listCbedItem.quantity,
              totalDeficit: cbed.deficit,
              demandByStorage: state.productionOrdered * listCbedItem.quantity,
              opeartionCount: techProcesses.operations.length,
              deficitByPT: Math.min(
                calculateDeficitByProductionTask(cbed, listCbedItem.quantity),
                0
              ),
              freeCount: Math.max(cbed.quantity - cbed.in_kit, 0),
              percent
            });
          }
        } catch (e) {
          console.error(e);
        }
      }
      if (entity.listDetal) {
        try {
          const det = entity.listDetal;
          for (const listDetalItem of det) {
            const detal = await fetchGetDetal({
              id: listDetalItem.id,
              modelsInclude: [ModuleInclude.metaloworking]
            });
            if (!detal) continue;

            const { techProcesses } = await fetchGetOneDetalTechProcess(
              detal.id
            );

            const percent = getPercentComplect(techProcesses, detal);

            state.detals.push({
              id: listDetalItem.id,
              type: IzdType.detal,
              image: detal.ava_path,
              designation: listDetalItem.designation,
              name: listDetalItem.name,
              isOrderedByStockOrder: detal.isOrderedByStockOrder,
              countPerCbed: listDetalItem.quantity,
              unit: getMesureShortName(listDetalItem.measureId),
              calculatedTimePreapare: detal.calculateNeedsTime,
              requiredTime: detal.calculatedCreateTime,
              demandByShipment: state.shipmentQuantity * listDetalItem.quantity,
              totalDeficit: detal.deficit,
              demandByPT: listDetalItem.quantity * state.needByParent,
              demandByStorage: state.productionOrdered * listDetalItem.quantity,
              opeartionCount: techProcesses.operations.length,
              deficitByPT: Math.min(
                calculateDeficitByProductionTask(detal, listDetalItem.quantity),
                0
              ),
              freeCount: Math.max(detal.quantity - detal.in_kit, 0),
              percent
            });
          }
        } catch (e) {
          console.error(e);
        }
      }
      if (entity.listPokDet) {
        try {
          const listPokDet = entity.listPokDet;

          for (const listPokDetItem of listPokDet) {
            const material = await fetchMaterialById(listPokDetItem.id, true);
            if (!material) continue;

            let avaPath = '';

            if (material.documents && material.documents.length > 0) {
              material.documents.forEach(doc => {
                if (doc.ava) {
                  avaPath = doc.path;
                }
              });
            }

            const convertRate = calculateByMeasurementRate(
              material.units_measurement,
              listPokDetItem.measureId
            );

            const listItemQuantity = convertRate
              ? Math.ceil(listPokDetItem.quantity / convertRate)
              : 0;

            const shipmentsKolvo =
              state.shipmentQuantity * listPokDetItem.quantity;
            state.pokMaterials.push({
              id: listPokDetItem.id,
              type: IzdType.material,
              image: avaPath,
              designation: listPokDetItem.designation,
              name: listPokDetItem.name,
              isOrderedByStockOrder: material.isOrderedByStockOrder,
              countPerCbed: listPokDetItem.quantity,
              unit: getMesureShortName(listPokDetItem.measureId),
              demandByPT: listPokDetItem.quantity * state.needByParent,
              demandByShipment: shipmentsKolvo,
              totalDeficit: material.deficit,
              demandByStorage: material.deficit_by_sclad,
              deficitByPT: Math.min(
                calculateDeficitByProductionTask(material, listItemQuantity),
                0
              ),
              freeCount: Math.max(material.quantity - material.in_kit, 0),
              percent: 0
            });
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
    if (entity.materialList) {
      try {
        const materialList = entity.materialList;

        for (const materialListItem of materialList) {
          const material = await fetchMaterialById(materialListItem.id, true);
          if (!material) continue;

          let avaPath = '';

          if (material.documents && material.documents.length > 0) {
            material.documents.forEach(doc => {
              if (doc.ava) {
                avaPath = doc.path;
              }
            });
          }

          const convertRate = calculateByMeasurementRate(
            material.units_measurement,
            materialListItem.measureId
          );

          const listItemQuantity = convertRate
            ? Math.ceil(materialListItem.quantity / convertRate)
            : 0;

          const shipmentsKolvo =
            state.shipmentQuantity * materialListItem.quantity;
          state.materials.push({
            id: materialListItem.id,
            type: IzdType.material,
            designation: materialListItem.designation,
            name: materialListItem.name,
            isOrderedByStockOrder: material.isOrderedByStockOrder,
            image: avaPath,
            countPerCbed: materialListItem.quantity,
            unit: getMesureShortName(materialListItem.measureId),
            demandByShipment: shipmentsKolvo,
            totalDeficit: material.deficit,
            demandByStorage: material.deficit_by_sclad,
            demandByPT: materialListItem.quantity * state.needByParent,
            deficitByPT: Math.min(
              calculateDeficitByProductionTask(material, listItemQuantity),
              0
            ),
            freeCount: Math.max(material.quantity - material.in_kit, 0),
            percent: 0
          });
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const resetComplectationTable = (): void => {
    state.cbeds = [];
    state.detals = [];
    state.pokMaterials = [];
    state.materials = [];
    state.shipmentQuantity = 0;
    state.needByParent = 0;
    state.collectedParent = 0;
    state.productionOrdered = 0;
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
