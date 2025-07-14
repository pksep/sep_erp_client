export const useOperationTable = () => {
  const operationTable = {
    header: [
      {
        label: null
      },
      {
        label: 'number'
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
        label: 'status'
      },
      {
        label: 'maked'
      },
      {
        label: 'ostatok'
      },
      {
        label: null
      },
      {
        label: 'timeNorm'
      },
      {
        label: 'marks'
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
