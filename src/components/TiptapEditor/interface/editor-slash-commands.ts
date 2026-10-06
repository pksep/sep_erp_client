import type { IContentEditorSlashMenuItem, IconNameEnum } from '@pksep/yui';

/** Команда общего slash-меню и её штатное действие в редакторе. */
export interface IEditorSlashCommand extends IContentEditorSlashMenuItem {
  /** Только названия из штатного каталога sep-yui; разметку SVG сюда не передаём. */
  iconName?: `${IconNameEnum}`;
  action: () => void;
}
