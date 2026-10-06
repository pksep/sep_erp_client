export interface IParallelAssignmentDraft {
  userId: number | null;
  equipmentId: number | null;
  quantity: number;
}

/** Значения формы, которые возвращаются при отмене выбора исполнителей. */
export interface IOperationResourceSelection {
  selectedUsers: number[];
  selectedEquipments: number[];
  extraAssignments: IParallelAssignmentDraft[];
}
