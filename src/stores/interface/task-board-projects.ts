import type { ITaskAttributeDefinition } from '@/views/TaskBoard/interface/task-attribute';

export interface IBoardTagItem {
  value: string;
  label: string;
  color: string;
  bg: string;
  description: string;
}

export interface IBoardUserOption {
  key: string;
  value: string;
  hint: string;
  fullName: string;
  serviceNumber: string;
  image: string | null;
}

export interface IBoardProjectItem {
  id: number;
  title: string;
  prefix: string;
  createdById: number;
  membersCount: number;
  membersIds: string[];
  createdAt: string;
  isFavorite: boolean;
  description: string;
  tags: IBoardTagItem[];
  attributesOwnerOnly?: boolean;
  showInProduction?: boolean;
  taskAttributeDefinitions: ITaskAttributeDefinition[];
}

export interface IBoardProjectForm {
  name: string;
  prefix: string;
  description: string;
  membersIds: string[];
  tags: IBoardTagItem[];
  attributesOwnerOnly?: boolean;
  showInProduction?: boolean;
  taskAttributeDefinitions: ITaskAttributeDefinition[];
}
