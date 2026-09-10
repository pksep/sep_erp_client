/** Создаёт строки сводок для проверки высоты до/после загрузки без данных ERP. */
function productionSummaryResponse(id, count = 0) {
  // Поля повторяют ответы штатных API; расчёты выполняют настоящие компоненты.
  const employment = {
    quantityEntities: 3,
    quantityPositions: 2,
    storageQuantityEntities: 4,
    storageQuantityPositions: 1,
    executionTime: 60,
    storageExecutionTime: 30
  };
  const rows = Array.from({ length: count }, (_, index) => ({
    userId: index + 1,
    equipmentId: index + 1,
    tabel: String(index + 1),
    login: `Исполнитель ${index + 1}`,
    name: `Оборудование ${index + 1}`,
    employment,
    currentEmployment: [
      { ...employment, full_name: 'Тестовая операция', tOperationId: 26 }
    ],
    entitiesCount: 3,
    positionCount: 2,
    executionTime: 60,
    user: {
      id: index + 1,
      tabel: String(index + 1),
      login: `Исполнитель ${index + 1}`
    }
  }));
  return id === 'BodyEquipmentByProductionTask'
    ? { unicalEquipmentsArray: rows, operations: [] }
    : rows;
}

module.exports = { productionSummaryResponse };
