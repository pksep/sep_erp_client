import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { EditorContent } from '@tiptap/vue-3';
import TiptapEditor from '@/components/TiptapEditor/TiptapEditor.vue';
import CrmDescription from '@/views/CRM/CrmDescription.vue';

const { upload, showError } = vi.hoisted(() => ({
  upload: vi.fn(),
  showError: vi.fn()
}));

vi.mock('@/stores/comment-entity', () => ({
  useCommentEntityStore: () => ({ uploadCommentDocuments: upload })
}));
vi.mock('@/views/TaskBoard/composables/useBoardNotifications', () => ({
  useBoardNotifications: () => ({ showError })
}));

enableAutoUnmount(afterEach);
afterEach((): void => {
  vi.clearAllMocks();
});

/** Монтирует настоящий редактор задач с данными сделки без сетевых записей. */
function description(
  modelValue: string,
  editable = true
): ReturnType<typeof mount> {
  return mount(CrmDescription, {
    props: {
      modelValue,
      editable,
      canUpload: true,
      users: [{ value: '17', label: 'Анна' }]
    },
    attachTo: document.body
  });
}

describe('CRM description reuses the project editor', () => {
  it('renders legacy multiline text without interpreting symbols or changing the stored draft on open', async (): Promise<void> => {
    const wrapper = description(
      'Первая строка\nЦена < 100 & срок > 3\nПоследняя строка'
    );
    await flushPromises();
    expect(wrapper.findAll('.tiptap p').map(node => node.text())).toEqual([
      'Первая строка',
      'Цена < 100 & срок > 3',
      'Последняя строка'
    ]);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(wrapper.getComponent(TiptapEditor).props()).toMatchObject({
      mediaSlider: true,
      mentionsEnabled: true,
      emitModelSync: false,
      mentionParticipants: [{ id: '17', label: 'Анна' }]
    });
  });

  it('retains rich text, links and tables after reopening and prevents editing in read-only mode', async (): Promise<void> => {
    const html =
      '<p><strong>Условия</strong> <a href="https://example.com">Ссылка</a></p><table><tbody><tr><td><p>10</p></td></tr></tbody></table>';
    const wrapper = description(html, false);
    await flushPromises();
    expect(wrapper.get('.tiptap strong').text()).toBe('Условия');
    expect(wrapper.get('.tiptap a').attributes('href')).toBe(
      'https://example.com'
    );
    expect(wrapper.get('.tiptap table').text()).toBe('10');
    expect(wrapper.get('.tiptap').attributes('contenteditable')).toBe('false');
    wrapper
      .getComponent(TiptapEditor)
      .vm.$emit('update:modelValue', '<p>Запрещено</p>');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(
      wrapper.getComponent(EditorContent).props('editor')?.getHTML()
    ).toContain('<strong>Условия</strong>');
  });

  it('uses the existing ERP uploader, propagates failure, and refuses attachments without CRM rights', async (): Promise<void> => {
    const wrapper = description('');
    const uploadFile = wrapper.getComponent(TiptapEditor).props('uploadFn');
    if (!uploadFile) throw new Error('Upload callback is missing');
    const file = new File(['условия'], 'условия.txt', { type: 'text/plain' });
    upload.mockResolvedValueOnce([
      { path: 'http://127.0.0.1/files/conditions.txt' }
    ]);
    await expect(uploadFile(file)).resolves.toBe(
      'http://127.0.0.1/files/conditions.txt'
    );
    expect(upload).toHaveBeenCalledWith([file]);
    upload.mockRejectedValueOnce(new Error('Storage unavailable'));
    await expect(uploadFile(file)).rejects.toThrow('Storage unavailable');
    expect(showError).toHaveBeenCalled();
    await wrapper.setProps({ canUpload: false });
    await expect(uploadFile(file)).rejects.toThrow('Недостаточно прав');
    expect(upload).toHaveBeenCalledTimes(2);
  });
});
