export interface ITaskFieldIdentity {
  id: number;
  createdById?: number;
  controllerIds?: string[];
  assigneeIds: string[];
}

export interface ITaskFieldPermissions {
  canEditFields: boolean;
  canEditDescription: boolean;
  canEditDueDate: boolean;
  canEditStartDate: boolean;
}
