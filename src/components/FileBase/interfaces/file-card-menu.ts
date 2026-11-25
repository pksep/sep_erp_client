import type { InjectionKey, WritableComputedRef } from 'vue';
import type usePopover from '@/extensions/popover/use-popover';

/** Общая группа меню файлов и папок одной страницы базы файлов. */
export const FILE_CARD_MENU_GROUP_KEY: InjectionKey<
  ReturnType<typeof usePopover>
> = Symbol('file-card-menu-group');

export interface IFileCardMenu {
  isMenuOpen: WritableComputedRef<boolean>;
}
