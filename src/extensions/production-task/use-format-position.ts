export const useFormatPosition = (
  productionOperations: any,
  operations: any
) => {
  for (const item of productionOperations) {
    item.operationPositions = operations
      .map(operation => {
        const filtersMyPositions = operation.productionOperatioins.filter(
          position => position.id === item.id
        );

        return filtersMyPositions
          .map(el => {
            const currentOperation = el.entity.techProcesses.operations.filter(
              ops => ops.tOperationId === operation.tOperationId
            );

            return currentOperation.map(curOperation => {
              return {
                operationId: curOperation.id,
                equipmentId: el.selectedEquipments?.[0] || null,
                employeeId: el.selectedUsers?.[0] || null
              };
            });
          })
          .flat();
      })
      .filter(operation => operation.length)
      .flat();
  }

  return productionOperations;
};
