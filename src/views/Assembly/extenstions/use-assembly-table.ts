import {
  compareShipmentWorkingDate,
  ModelAssemble,
  moreMinusNum
} from '@pksep/zod-shared';
import {
  type AssembleTableBodyItem,
  type TableHeaderItems
} from '../interfaces/interfaces';
import { getTimeMinutes } from '@/utils/date/default-date';
import { calculateTotalProductionTime } from '@/utils/date/operation-time';

type ModifiedAssemble = ModelAssemble & {
  cbed: { orderedByPz: number };
  timeComplite: number;
  precentCreated?: number;
  quantityToComplect?: number;
};

const transmittedMinusAccepted = ({
  submitted,
  kolvo_create
}: Pick<ModelAssemble, 'submitted' | 'kolvo_create'>) => {
  return moreMinusNum(submitted - kolvo_create);
};

export const useAssembleTable = (): {
  assemblyTableHeaderItems: TableHeaderItems;
  assemblyTableBodyItem: (item: ModifiedAssemble) => AssembleTableBodyItem;
} => {
  const assemblyTableHeaderItems = [
    { label: 'number' },
    { label: 'image' },
    { label: 'type' },
    { label: 'designation' },
    { label: 'name' },
    { label: 'ordered' },
    { label: 'startTime' },
    { label: 'calculateNeedsTime' },
    { label: 'calculatedCreateTime' },
    { label: 'datePlanOrdered' },
    { label: 'operations' },
    { label: 'completionPercent' },
    { label: 'readinessToComplectation' },
    {
      label: 'completionToBuild',
      labelTooltip: 'completionToBuildTooltip'
    },
    { label: 'timeComplete' }
  ];

  const assemblyTableBodyItem = (item: ModifiedAssemble) => {
    const ordered = moreMinusNum(item?.kolvo_shipments - item?.kolvo_create);

    const totalTime = calculateTotalProductionTime(
      item?.cbed?.techProcesses?.operations,
      ordered
    );

    const defaultObject = {
      id: item?.id,
      cbedId: item?.cbed?.id,
      discontinued: item?.cbed?.discontinued,
      attention: item?.cbed?.attention,
      isOrderedByStockOrder: item?.isOrderedByStockOrder,
      image: item?.cbed?.ava_path || '',
      type: item?.type_izd,
      designation: item?.cbed?.designation || '-',
      description: item?.cbed?.description,
      name: item?.cbed?.name,
      ordered: item?.cbed?.production_ordered,
      startTime: item.startTime,
      prevStartTime: item.calculatedCreateTime,
      firstPlanReadyDate: item.firstPlanReadyDate,
      shipmentId: item?.shipment_id,
      estimateDate: new Date(),
      datePlanOrdered: compareShipmentWorkingDate(item),
      operations: item?.cbed?.techProcesses?.operations?.length || 0,
      operationsArr: item?.cbed?.techProcesses?.operations,
      completionPercent: Number(item?.precentCreated) || 0,
      quantityToComplect: Number(item?.quantityToComplect) || 0
    };

    return {
      ...defaultObject,
      collected: item?.collected,
      completionToBuild: `${item.collected}/${transmittedMinusAccepted(item)}`,
      timeComplete: getTimeMinutes(totalTime),
      totalTime: item?.calculateNeedsTime
    };
  };

  return { assemblyTableBodyItem, assemblyTableHeaderItems };
};
