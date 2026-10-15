export interface ITaskFieldIdentity {
  id: number;
  createdById?: number;
  assigneeIds: string[];
}

export interface ITaskFieldPermissions {
  canEditFields: boolean;
  canEditDescription: boolean;
  canEditDueDate: boolean;
  canEditStartDate: boolean;
}
