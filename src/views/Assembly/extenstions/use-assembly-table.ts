import {
  compareShipmentWorkingDate,
  dateToFormat,
  ModelAssemble,
  ModelTechProcess,
  moreMinusNum
} from '@sep-erp-server/zod-shared';
import type {
  AssembleTableBodyItem,
  TableHeaderItems
} from '../interfaces/interfaces';

export const assembleTableHeaderItems: TableHeaderItems = [
  { label: 'image' },
  { label: 'type' },
  { label: 'designation' },
  { label: 'name' },
  { label: 'ordered' },
  { label: 'dateByUrgency' },
  { label: 'datePlanOrered' },
  { label: 'operation' },
  { label: 'completionPercent' },
  { label: 'completionToBuild', labelTooltip: 'completionToBuildTooltip' },
  { label: 'timeComplete' }
];

const transmittedMinusAccepted = ({
  submitted,
  kolvo_create
}: Pick<ModelAssemble, 'submitted' | 'kolvo_create'>) => {
  return moreMinusNum(submitted - kolvo_create);
};

export const assembleTableBodyItems = (
  item: ModelAssemble & {
    tech_process?: ModelTechProcess;
    precentCreated: string;
  }
): AssembleTableBodyItem => {
  return {
    id: item?.id,
    cbedId: item?.cbed?.id,
    discontinued: item?.cbed.discontinued,
    image: item?.cbed?.ava_path || '',
    type: item?.type_izd,
    designation: item?.cbed?.designation || '-',
    description: item?.description,
    name: item?.cbed?.name,
    ordered: item?.cbed.production_ordered,
    dateByUrgency: item?.shipment?.date_by_urgency
      ? dateToFormat(item?.shipment.date_by_urgency)
      : '-',
    datePlanOrdered: compareShipmentWorkingDate(item),
    operations: item?.tech_process?.operations?.length || 0,
    completionPercent: Number(item?.precentCreated) || 0,
    collected: item?.collected,
    completionToBuild: `${item.collected}/${transmittedMinusAccepted(item)}`,
    timeComplete: item?.timeComplite || 0
  };
};
