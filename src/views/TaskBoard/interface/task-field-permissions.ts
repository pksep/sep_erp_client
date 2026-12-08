export interface ITaskFieldIdentity {
  id: number;
  createdById?: number;
  controllerIds?: string[];
  responsibleIds?: string[];
  assigneeIds: string[];
}

export interface ITaskFieldPermissions {
  canEditFields: boolean;
  /** Назначение контроллеров и ответственных за задачу. */
  canEditTaskManagers: boolean;
  canEditAssignees: boolean;
  canEditAttributes: boolean;
  canEditDescription: boolean;
  canEditDueDate: boolean;
  canEditStartDate: boolean;
}
