import type { IContentEditorProps } from '@pksep/yui';
import type { ComputedRef } from 'vue';

/** Участник, доступный для упоминания в конкретном редакторе. */
export interface IEditorMentionParticipant {
  id: string;
  label: string;
  subtitle: string;
  avatarUrl: string;
  searchText: string;
}

export type TEditorMentionConfig = Required<
  NonNullable<IContentEditorProps['mentionConfig']>
>;

export interface IEditorMentions {
  mentionItems: ComputedRef<IEditorMentionParticipant[]>;
  mentionConfig: TEditorMentionConfig;
  handleMentionChange: (query: string | null) => void;
}

/** Диапазон введённого @запроса; позиции относятся к документу редактора. */
export interface IEditorMentionContext {
  from: number;
  to: number;
  query: string;
}

export interface IEditorMentionMenu {
  context: IEditorMentionContext | null;
  selectedIndex: number;
  dismissedQuery: string | null;
  positionStyle: Record<string, string>;
}

export interface ITiptapMentions extends IEditorMentions {
  mentionMenu: IEditorMentionMenu;
  isMentionMenuVisible: ComputedRef<boolean>;
  syncMentionMenu: () => void;
  closeMentionMenu: () => void;
  positionMentionMenu: () => void;
  selectMention: (item: unknown) => void;
  insertMentionTrigger: () => void;
  handleMentionKeydown: (event: KeyboardEvent) => boolean;
}
