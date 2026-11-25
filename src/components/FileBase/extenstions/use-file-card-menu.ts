import { computed, inject, onUnmounted, useId } from 'vue';
import usePopover from '@/extensions/popover/use-popover';
import { FILE_CARD_MENU_GROUP_KEY } from '../interfaces/file-card-menu';
import type { IFileCardMenu } from '../interfaces/file-card-menu';

/** Открывает только одно меню группы, сохраняя самостоятельную работу карточки. */
export const useFileCardMenu = (): IFileCardMenu => {
  const group = inject(FILE_CARD_MENU_GROUP_KEY, usePopover, true);
  // ID экземпляра различает файл и папку даже при совпадении серверных ID.
  const menuId = useId();
  const isMenuOpen = computed({
    /** Возвращает состояние только этой карточки из общей группы. */
    get: (): boolean => Boolean(group.state.popoverOpen[menuId]),
    /** Штатное открытие popover закрывает остальные меню этой страницы. */
    set: (isOpen: boolean): void => {
      if (isOpen) group.openPopover(menuId);
      else group.closePopover(menuId);
    }
  });

  onUnmounted((): void => {
    // Виртуализация не должна накапливать записи о карточках, вышедших из DOM.
    delete group.state.popoverOpen[menuId];
  });

  return { isMenuOpen };
};
