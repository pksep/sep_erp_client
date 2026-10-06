import type { IEditorSlashCommand } from '../interface/editor-slash-commands';

export const EDITOR_MENTION_SLASH_COMMAND: Pick<
  IEditorSlashCommand,
  'id' | 'label' | 'iconName'
> = {
  id: 'mention',
  label: 'Упомянуть участника',
  iconName: 'at-sign'
};

/** Сохраняет существующие команды; упоминание доступно только включившему его экрану. */
export const filterEditorSlashCommands = (
  items: IEditorSlashCommand[],
  query: string,
  mentionsEnabled: boolean
): IEditorSlashCommand[] => {
  const search = query.toLowerCase();

  return items.filter(item => {
    const isMention = item.id === EDITOR_MENTION_SLASH_COMMAND.id;

    if (isMention && !mentionsEnabled) return false;

    return (
      !search ||
      item.label.toLowerCase().includes(search) ||
      (isMention && search === '@')
    );
  });
};
