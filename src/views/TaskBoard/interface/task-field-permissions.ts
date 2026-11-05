export interface ITaskFieldIdentity {
  id: number;
  createdById?: number;
  controllerIds?: string[];
  responsibleIds?: string[];
  assigneeIds: string[];
}

export interface ITaskFieldPermissions {
  canEditFields: boolean;
  canEditAssignees: boolean;
  canEditAttributes: boolean;
  canEditDescription: boolean;
  canEditDueDate: boolean;
  canEditStartDate: boolean;
}
