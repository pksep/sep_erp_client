export const useOperationTable = () => {
  const operationTable = {
    header: [
      {
        label: 'popover1'
      },
      {
        label: 'number'
      },
      {
        label: 'createMark'
      },
      {
        label: 'image'
      },
      {
        label: 'articl'
      },
      {
        label: 'name'
      },
      {
        label: 'count'
      },
      {
        label: 'dateByUrgency'
      },
      {
        label: 'datePlanOrdered'
      },
      {
        label: 'operation'
      },
      {
        label: 'status'
      },
      {
        label: 'maked'
      },
      {
        label: 'remainder'
      },
      {
        label: 'popover2'
      },
      {
        label: 'timeNorm',
        colspan: 3,
        rowspan: 1
      },
      {
        label: 'marks',
        colspan: 3,
        rowspan: 1
      }
    ],
    subHeader: [
      {
        label: 'preTime',
        tooltip: {
          label: 'preTimeTooltip',
          position: 'bottom-left'
        }
      },
      {
        label: 'auxTime',
        tooltip: {
          label: 'auxTimeTooltip',
          position: 'bottom-left'
        }
      },
      {
        label: 'mainTime',
        tooltip: {
          label: 'mainTimeTooltip',
          position: 'bottom-left'
        }
      },
      {
        label: 'dateExecution'
      },
      {
        label: 'countOfComplete'
      },
      {
        label: 'executor'
      }
    ]
  };

  return { operationTable };
};
