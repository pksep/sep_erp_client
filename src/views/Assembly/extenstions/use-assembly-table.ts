import {
  ActionEntityTypes,
  compareShipmentWorkingDate,
  dateToFormat,
  ModelAssemble,
  ModelTechProcess,
  moreMinusNum
} from '@sep-erp-server/zod-shared';
import {
  AssemblyTableTypeEnum,
  IAssemblyTemplateProps,
  type AssembleTableBodyItem,
  type TableHeaderItems
} from '../interfaces/interfaces';

type ModifiedAssemble = ModelAssemble & {
  tech_process?: ModelTechProcess;
  precentCreated: string;
  timeComplite: number;
  cbed: { orderedByPz: number };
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
    { label: 'datePlanOrered' }
  ];

  const assemblyTableEndItems = [
    { label: 'operation' },
    { label: 'completionPercent' }
  ];

  switch (type) {
    case AssemblyTableTypeEnum.assembly:
      assemblyTableHeaderItems = [
        ...assemblyTableHeaderDefaultItems,
        ...assemblyTablePartialItems,
        ...assemblyTableEndItems,
        {
          label: 'completionToBuild',
          labelTooltip: 'completionToBuildTooltip'
        },
        { label: 'timeComplete' }
      ];
      break;
    case AssemblyTableTypeEnum.assemblySclad:
      assemblyTableHeaderItems = [
        ...assemblyTableHeaderDefaultItems,
        {
          label: 'orderedByPz'
        },
        ...assemblyTablePartialItems,
        {
          label: 'orderDemand',
          labelTooltip: 'orderDemandTooltip'
        },
        {
          label: 'deficit',
          labelTooltip: 'deficitTooltip'
        },
        { label: 'countOfSclad' },
        ...assemblyTableEndItems
      ];
      break;
    default:
      return;
  }

  const assemblyTableBodyItem = (item: ModifiedAssemble) => {
    const defaultObject = {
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
      completionPercent: Number(item?.precentCreated) || 0
    };
    if (type === AssemblyTableTypeEnum.assembly) {
      return {
        ...defaultObject,
        collected: item?.collected,
        completionToBuild: `${item.collected}/${transmittedMinusAccepted(item)}`,
        timeComplete: item?.timeComplite || 0
      };
    } else if (type === AssemblyTableTypeEnum.assemblySclad) {
      const getNeeds =
        item.type_izd === ActionEntityTypes.cbed
          ? item.cbed.deficit_by_sclad
          : item.cbed.shipments_kolvo;
      return {
        ...defaultObject,
        orderedByPz: item?.cbed?.orderedByPz || 0,
        orderDemand: getNeeds,
        deficit: getNeeds || 0,
        countOfSclad: item?.cbed.quantity
      };
    }
  };

  return { assemblyTableBodyItem, assemblyTableHeaderItems };
};
