export interface IModalAddRoles {
  parametrs: {
    type: 'create' | 'edit';
    id: number;
    name: string;
    description: string;
  };
}
