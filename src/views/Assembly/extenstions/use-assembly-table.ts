import {
  compareShipmentWorkingDate,
  dateToFormat,
  ModelAssemble,
  ModelTechProcess,
  moreMinusNum
} from '@sep-erp-server/zod-shared';
import {
  AssemblyTableType,
  IAssemblyTemplateProps,
  type AssembleTableBodyItem,
  type TableHeaderItems
} from '../interfaces/interfaces';

type ModifiedAssemble = ModelAssemble & {
  tech_process?: ModelTechProcess;
  precentCreated: string;
  timeComplite: number;
};

const transmittedMinusAccepted = ({
  submitted,
  kolvo_create
}: Pick<ModelAssemble, 'submitted' | 'kolvo_create'>) => {
  return moreMinusNum(submitted - kolvo_create);
};

export const useAssembleTable = ({
  type
}: Pick<IAssemblyTemplateProps, 'type'>): {
  assemblyTableHeaderItems: TableHeaderItems;
  assemblyTableBodyItem: (item: ModifiedAssemble) => AssembleTableBodyItem;
} => {
  let assemblyTableHeaderItems = [];

  const assemblyTableHeaderDefaultItems = [
    { label: 'image' },
    { label: 'type' },
    { label: 'designation' },
    { label: 'name' }
  ];

  const assemblyTablePartialItems = [
    { label: 'ordered' },
    { label: 'dateByUrgency' },
    { label: 'datePlanOrered' },
    { label: 'operation' },
    { label: 'completionPercent' }
  ];

  if (type === AssemblyTableType.assembly) {
    assemblyTableHeaderItems = [
      ...assemblyTableHeaderDefaultItems,
      ...assemblyTablePartialItems,
      { label: 'completionToBuild', labelTooltip: 'completionToBuildTooltip' },
      { label: 'timeComplete' }
    ];
  }

  const assemblyTableBodyItem = (item: ModifiedAssemble) => {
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

  return { assemblyTableBodyItem, assemblyTableHeaderItems };
};
