import { describe, expect, it } from 'bun:test';
import { effectScope, nextTick, ref } from 'vue';
import { getSchema } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { EditorState, TextSelection } from '@tiptap/pm/state';
import { MentionNode } from '../src/components/TiptapEditor/MentionNode';
import { useEditorMentions } from '../src/components/TiptapEditor/composables/useEditorMentions';
import {
  EDITOR_MENTION_CONFIG,
  filterMentionParticipants,
  getEditorMentionContext
} from '../src/components/TiptapEditor/utils/editor-mentions';
import {
  EDITOR_MENTION_SLASH_COMMAND,
  filterEditorSlashCommands
} from '../src/components/TiptapEditor/utils/editor-slash-commands';
import type { IEditorSlashCommand } from '../src/components/TiptapEditor/interface/editor-slash-commands';
import { mapProjectMentionParticipants } from '../src/views/TaskBoard/utils/project-mentions';
import type { IEditorMentionParticipant } from '../src/components/TiptapEditor/interface/editor-mentions';

const schema = getSchema([StarterKit, MentionNode]);

const participants = mapProjectMentionParticipants([
  {
    key: '7',
    value: 'Admin.A.A',
    fullName: 'Пётр Перов',
    serviceNumber: '1007',
    hint: 'Администратор',
    image: ''
  },
  {
    key: '9',
    value: 'User.B.B',
    fullName: 'Мария Иванова',
    serviceNumber: '2009',
    hint: '',
    image: ''
  }
]);

/** Создаёт изолированный документ: тесты не обращаются к серверу или рабочей базе. */
const createState = (
  text: string,
  from: number = text.length + 1,
  to: number = from,
  block: string = 'paragraph'
): EditorState => {
  const doc = schema.node('doc', null, [
    schema.node(block, null, text ? [schema.text(text)] : [])
  ]);

  return EditorState.create({
    schema,
    doc,
    selection: TextSelection.create(doc, from, to)
  });
};

describe('project mentions', () => {
  it('keeps stable project participant IDs and chat labels', () => {
    expect(participants[0].id).toBe('7');
    expect(EDITOR_MENTION_CONFIG.getKey(participants[0], 0)).toBe('7');
    expect(EDITOR_MENTION_CONFIG.getInsertLabel(participants[0])).toBe(
      '@Admin.A.A '
    );
    expect(EDITOR_MENTION_CONFIG.getInsertAttrs(participants[0])).toEqual({
      userId: '7'
    });
  });

  it('searches login, full name, employee number and hint without adding outsiders', () => {
    for (const query of ['ADMIN', 'петр', '1007', 'администратор']) {
      expect(
        filterMentionParticipants(participants, query).map(item => item.id)
      ).toEqual(['7']);
    }

    expect(filterMentionParticipants(participants, '')).toEqual(participants);
    expect(filterMentionParticipants(participants, 'outsider')).toEqual([]);
  });

  it('does not accept an arbitrary user object as an insertable participant', () => {
    expect(EDITOR_MENTION_CONFIG.getInsertAttrs({ id: 'outsider' })).toEqual(
      {}
    );
    expect(EDITOR_MENTION_CONFIG.getInsertLabel(null)).toBe('');
  });

  it('keeps comment, reply and edit searches independent', () => {
    const scope = effectScope();

    scope.run(() => {
      const comment = useEditorMentions(() => participants);
      const reply = useEditorMentions(() => participants);
      const edit = useEditorMentions(() => participants);

      comment.handleMentionChange('admin');
      reply.handleMentionChange('иванова');

      expect(comment.mentionItems.value.map(item => item.id)).toEqual(['7']);
      expect(reply.mentionItems.value.map(item => item.id)).toEqual(['9']);
      expect(edit.mentionItems.value).toHaveLength(2);
      comment.handleMentionChange(null);
      expect(comment.mentionItems.value).toHaveLength(2);
    });
    scope.stop();
  });

  it('updates candidates after project membership changes or arrives later', async () => {
    const current = ref<IEditorMentionParticipant[]>([]);
    const scope = effectScope();
    const search = scope.run(() => useEditorMentions(() => current.value));

    expect(search?.mentionItems.value).toEqual([]);
    current.value = participants;
    await nextTick();
    expect(search?.mentionItems.value).toHaveLength(2);
    current.value = [participants[1]];
    await nextTick();
    expect(search?.mentionItems.value.map(item => item.id)).toEqual(['9']);
    scope.stop();
  });
});

describe('description mention range and persistence', () => {
  it('replaces exactly the typed @query, leaving surrounding text intact', () => {
    expect(getEditorMentionContext(createState('Текст @Ad'))).toEqual({
      from: 7,
      to: 10,
      query: 'ad'
    });
    expect(getEditorMentionContext(createState('@'))).toEqual({
      from: 1,
      to: 2,
      query: ''
    });
  });

  it('closes after a space, removing @, or selecting text', () => {
    expect(getEditorMentionContext(createState('@admin '))).toBeNull();
    expect(getEditorMentionContext(createState('admin'))).toBeNull();
    expect(getEditorMentionContext(createState('@admin', 1, 7))).toBeNull();
  });

  it('keeps the mention range correct in a long paragraph', () => {
    const prefix = 'а'.repeat(120);

    expect(getEditorMentionContext(createState(`${prefix} @Пе`))).toEqual({
      from: 122,
      to: 125,
      query: 'пе'
    });
  });

  it('does not turn @ in code into an unsupported inline atom', () => {
    expect(
      getEditorMentionContext(createState('@admin', 7, 7, 'codeBlock'))
    ).toBeNull();
  });

  it('does not reopen a menu across an existing mention', () => {
    const doc = schema.node('doc', null, [
      schema.node('paragraph', null, [
        schema.text('@'),
        schema.node('spanNode', {
          content: '@Admin.A.A ',
          userId: '7',
          class: 'link'
        })
      ])
    ]);
    const state = EditorState.create({
      schema,
      doc,
      selection: TextSelection.create(doc, 3)
    });

    expect(getEditorMentionContext(state)).toBeNull();
  });

  it('restores the stored mention with the same ID and serializer markers as chat', () => {
    const node = schema.node('spanNode', {
      content: '@<script> ',
      userId: '7',
      class: 'link'
    });
    const restored = schema.nodeFromJSON(
      JSON.parse(JSON.stringify(node.toJSON()))
    );
    const render = restored.type.spec.toDOM;

    expect(render).toBeDefined();
    expect(render?.(restored)).toEqual([
      'span',
      expect.objectContaining({
        'data-user-id': '7',
        'data-span': '',
        contenteditable: 'false',
        class: 'link'
      }),
      '@<script> '
    ]);
    // Имя передаётся как текст DOM, а не как выполняемая HTML-разметка.
    expect(restored.attrs.userId).toBe('7');
  });

  it('registers the mention node before asynchronous participants arrive', () => {
    expect(schema.nodes.spanNode).toBeDefined();
    expect(
      schema.node('spanNode', { userId: '7', content: '@Admin.A.A ' }).isAtom
    ).toBe(true);
  });
});

describe('mention in slash commands', () => {
  const commands: IEditorSlashCommand[] = [
    { ...EDITOR_MENTION_SLASH_COMMAND, action: (): void => {} },
    { id: 'heading', label: 'Заголовок', action: (): void => {} },
    { id: 'table', label: 'Таблица', action: (): void => {} }
  ];

  it('shows the @ command alongside existing commands in task descriptions', () => {
    expect(
      filterEditorSlashCommands(commands, '', true).map(item => item.id)
    ).toEqual(['mention', 'heading', 'table']);
    expect(EDITOR_MENTION_SLASH_COMMAND.iconName).toBe('at-sign');
  });

  it('does not add a mention command to unrelated editor screens', () => {
    expect(
      filterEditorSlashCommands(commands, '', false).map(item => item.id)
    ).toEqual(['heading', 'table']);
  });

  it('finds mentioning by @ and by the participant command label', () => {
    for (const query of ['@', 'УПОм', 'участник']) {
      expect(
        filterEditorSlashCommands(commands, query, true).map(item => item.id)
      ).toEqual(['mention']);
    }
  });

  it('preserves search for the existing table command', () => {
    expect(
      filterEditorSlashCommands(commands, 'таб', true).map(item => item.id)
    ).toEqual(['table']);
    expect(filterEditorSlashCommands(commands, '@', false)).toEqual([]);
  });
});
