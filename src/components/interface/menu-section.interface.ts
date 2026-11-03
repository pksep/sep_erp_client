import type { IMenuItem } from '@/extensions/items/interface/menu-item.interface';

export interface IMenuSectionEntry {
  item: IMenuItem;
  index: number;
}

export interface IMenuSection {
  label: string;
  items: IMenuSectionEntry[];
}

export interface IMenuSectionProps {
  title: string;
  collapsed: boolean;
  sectionKey: string;
  userId: number | null;
}
