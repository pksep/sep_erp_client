import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, markRaw, onMounted, ref, type VNode } from 'vue';
import { createMemoryHistory, createRouter, RouterView } from 'vue-router';
import { createCrmRoutes, type CrmWorkspaceHost } from '@pksep/crm-client';
import type {
  CrmAccess,
  CrmReference,
  CrmRecordKind
} from '@pksep/crm-contracts';
import { crmUpdateRequestSchema } from '@pksep/crm-contracts';
import TaskDetailLayout from '@/views/TaskBoard/TaskDetailLayout.vue';
import TaskDetailHeader from '@/views/TaskBoard/TaskDetailHeader.vue';
import TaskAttributeRow from '@/views/TaskBoard/TaskAttributeRow.vue';
import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';
import CrmAttributeControl from '@/views/CRM/CrmAttributeControl.vue';
import CrmDescription from '@/views/CRM/CrmDescription.vue';
import { EditorContent } from '@tiptap/vue-3';
import BasePage from '@/components/BasePage/BasePage.vue';

enableAutoUnmount(afterEach);

vi.mock('@/stores/comment-entity', () => ({
  useCommentEntityStore: () => ({ uploadCommentDocuments: vi.fn() })
}));
vi.mock('@/views/TaskBoard/composables/useBoardNotifications', () => ({
  useBoardNotifications: () => ({ showError: vi.fn() })
}));

const copiedLinks: string[] = [];
const pickProduct = vi.fn<() => Promise<CrmReference | null>>();
const pickCompany = vi.fn<() => Promise<CrmReference | null>>();

const record = {
  id: 1,
  kind: 'deal',
  version: 7,
  data: {
    potentialname: 'Поставка Север',
    related_to: 100,
    assigned_user_id: 17,
    amount: '100.25',
    sales_stage: 'Prospecting',
    invoiceNumber: 'СЧЕТ-7',
    cf_935: '2026-10-08',
    cf_937: '2026-10-09',
    productIds: [4, 5],
    documentIds: [9]
  },
  products: [
    { id: 4, label: 'Корпус' },
    { id: 5, label: 'Крышка' }
  ],
  contact: { id: 100, label: 'Иван Петров' },
  owner: { id: 17, label: 'Анна' },
  createdAt: '2026-10-08T00:00:00Z',
  updatedAt: '2026-10-09T00:00:00Z'
};

/** Монтирует настоящее окно CRM с каноническими компонентами Проектов. */
async function workspace(
  canCreate = true,
  rights: Partial<CrmAccess> = {},
  kind: CrmRecordKind = 'deal'
): Promise<ReturnType<typeof mount>> {
  pickProduct.mockResolvedValue(null);
  pickCompany.mockResolvedValue(null);
  const fixtureRecord =
    kind === 'deal'
      ? record
      : {
          ...record,
          kind: 'lead',
          data: {
            lastname: 'Иван Петров',
            firstname: '',
            company: 'Завод',
            assigned_user_id: 17,
            description: '<p>Обсудить поставку</p>'
          },
          products: []
        };
  const copyText = async (value: string): Promise<void> => {
    copiedLinks.push(value);
  };
  const Comments = defineComponent({
    setup(): () => VNode {
      const draft = ref('');
      onMounted((): void => {
        mounts += 1;
      });

      return (): VNode =>
        h('input', {
          'data-testid': 'CommentDraft',
          value: draft.value,
          onInput: (event: Event): void => {
            if (event.target instanceof HTMLInputElement)
              draft.value = event.target.value;
          }
        });
    }
  });
  const host: CrmWorkspaceHost = {
    currentUserId: (): number => 17,
    selectContact: async (): Promise<null> => null,
    selectCompany: pickCompany,
    selectProduct: pickProduct,
    pageComponent: markRaw(BasePage),
    recordLayoutComponent: markRaw(TaskDetailLayout),
    recordHeaderComponent: markRaw(TaskDetailHeader),
    attributeRowComponent: markRaw(TaskAttributeRow),
    attributeControlComponent: markRaw(CrmAttributeControl),
    tagsSelectComponent: markRaw(TaskTagsSelect),
    descriptionComponent: markRaw(CrmDescription),
    commentsComponent: markRaw(Comments),
    copyText
  };
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    if (url.endsWith('/options'))
      return Response.json({
        access: {
          view: true,
          create: canCreate,
          update: true,
          attach: true,
          detach: true,
          scope: 'all',
          ...rights
        },
        users: [{ id: 17, label: 'Анна' }]
      });
    if (init?.method === 'PUT') {
      const input = crmUpdateRequestSchema.parse(JSON.parse(String(init.body)));
      return Response.json({
        ...fixtureRecord,
        version: input.version + 1,
        data: input.data
      });
    }
    if (init?.method === 'POST')
      return Response.json({ ...fixtureRecord, id: 2 });
    if (url.endsWith('/' + kind + 's/1')) return Response.json(fixtureRecord);

    return Response.json({ rows: [fixtureRecord], count: 1, totals: [] });
  });
  const router = createRouter({
    history: createMemoryHistory(),
    routes: createCrmRoutes({ host })
  });
  await router.push('/crm/' + kind + 's?' + kind + '=1');
  await router.isReady();
  const wrapper = mount(RouterView, {
    attachTo: document.body,
    global: { plugins: [router] }
  });
  await flushPromises();

  return wrapper;
}

/** Проверяет штатное принудительное сохранение без кнопок внутри существующей сделки. */
async function flushRecord(wrapper: ReturnType<typeof mount>): Promise<void> {
  await wrapper
    .get('section.crm-editor')
    .trigger('keydown', { ctrlKey: true, code: 'KeyS' });
  await flushPromises();
}

let mounts = 0;

afterEach((): void => {
  vi.restoreAllMocks();
  mounts = 0;
  copiedLinks.length = 0;
  pickProduct.mockReset();
  pickCompany.mockReset();
});

describe('CRM uses the project detail window', () => {
  it('selects and clears the legal company through the ERP picker independently of the customer', async (): Promise<void> => {
    const wrapper = await workspace();
    const picker = wrapper.get(
      '[data-testid="CrmAttribute-legalCompanyId-Trigger"]'
    );
    await picker.trigger('click');
    await flushPromises();
    expect(pickCompany).toHaveBeenCalledTimes(1);
    expect(picker.text()).toContain('Не выбран');
    pickCompany.mockResolvedValue({ id: 400, label: 'Юрлицо Север' });
    await picker.trigger('click');
    await flushPromises();
    await flushRecord(wrapper);
    const updates = (): unknown[] =>
      vi
        .mocked(globalThis.fetch)
        .mock.calls.filter(([, init]) => init?.method === 'PUT')
        .map(([, init]) => JSON.parse(String(init?.body)));
    expect(updates().at(-1)).toMatchObject({
      data: { legalCompanyId: 400, companyId: '', spcompany: 'Default' }
    });
    expect(picker.text()).toContain('Юрлицо Север');
    const row = wrapper
      .findAllComponents(TaskAttributeRow)
      .find(item => item.props('label') === 'Юр. лицо');
    if (!row) throw new Error('Legal company attribute is missing');
    await row.get('.tags-select__clear').trigger('click');
    await flushRecord(wrapper);
    expect(updates().at(-1)).toMatchObject({
      data: { legalCompanyId: '', companyId: '' }
    });
  });

  it('opens a lead in the same task window, autosaves attributes, and copies its own link and draft', async (): Promise<void> => {
    const wrapper = await workspace(true, {}, 'lead');
    expect(wrapper.find('.crm-editor__header').exists()).toBe(false);
    expect(wrapper.find('.crm-form__actions').exists()).toBe(false);
    expect(wrapper.findAllComponents(TaskAttributeRow).length).toBeGreaterThan(
      10
    );
    expect(wrapper.getComponent(CrmDescription).props('placeholder')).toBe(
      'Описание обращения'
    );
    await wrapper
      .get('input[aria-label="Имя Отчество"]')
      .setValue('Пётр Иванов');
    await flushRecord(wrapper);
    const update = vi
      .mocked(globalThis.fetch)
      .mock.calls.find(([, init]) => init?.method === 'PUT');
    expect(String(update?.[0])).toContain('/leads/1');
    expect(JSON.parse(String(update?.[1]?.body))).toMatchObject({
      version: 7,
      data: { lastname: 'Пётр Иванов', company: 'Завод' }
    });
    const header = wrapper.getComponent(TaskDetailHeader);
    await header
      .get('[data-testid="CrmRecordEditor-LinkBtn"]')
      .trigger('click');
    await flushPromises();
    expect(new URL(copiedLinks[0]).searchParams.get('lead')).toBe('1');
    expect(new URL(copiedLinks[0]).searchParams.has('deal')).toBe(false);
    header.vm.$emit('duplicate');
    await flushPromises();
    expect(wrapper.getComponent(TaskDetailHeader).props('number')).toBe(
      'Копия обращения'
    );
    expect(
      wrapper
        .get('[data-testid="CrmRecordEditor-CreateBtn"]')
        .element.closest('.modal-right__bottom')
    ).not.toBeNull();
  });

  it('edits ERP products in the native attribute and preserves hidden document links on save', async (): Promise<void> => {
    const wrapper = await workspace();
    const row = wrapper.get('[data-testid="CrmRecordEditor-Products"]');
    expect(row.classes()).toContain('task-modal__attr-row');
    expect(row.element.closest('.crm-form__grid')).not.toBeNull();
    const tags = row.getComponent(TaskTagsSelect);
    expect(tags.text()).toContain('Корпус');
    expect(tags.text()).toContain('Крышка');
    expect(tags.props('modelValue')).toEqual(['4', '5']);
    expect(wrapper.findAll('h3').map(heading => heading.text())).not.toContain(
      'Изделия'
    );
    expect(wrapper.text()).not.toContain('Документы');
    expect(wrapper.find('[data-testid="CrmDocuments"]').exists()).toBe(false);

    // Отмена выбора сохраняет связи, повторный выбор изделия не дублирует его.
    await tags.get('button').trigger('click');
    await flushPromises();
    expect(tags.props('modelValue')).toEqual(['4', '5']);
    pickProduct.mockResolvedValue({ id: 6, label: 'Вал' });
    await tags.get('button').trigger('click');
    await flushPromises();
    await tags.get('button').trigger('click');
    await flushPromises();
    expect(tags.props('modelValue')).toEqual(['4', '5', '6']);
    await tags.findAll('.tags-select__mini-remove')[0].trigger('click');
    expect(tags.props('modelValue')).toEqual(['4', '6']);
    expect(wrapper.find('.crm-form__actions').exists()).toBe(false);
    await flushRecord(wrapper);
    const update = vi
      .mocked(globalThis.fetch)
      .mock.calls.filter(([, init]) => init?.method === 'PUT')
      .pop();
    expect(JSON.parse(String(update?.[1]?.body))).toMatchObject({
      data: { productIds: [4, 6], documentIds: [9] }
    });
    expect(record.data.productIds).toEqual([4, 5]);
  });

  it('allows adding products without offering removal when detach is forbidden', async (): Promise<void> => {
    const wrapper = await workspace(true, { detach: false });
    const tags = wrapper
      .get('[data-testid="CrmRecordEditor-Products"]')
      .getComponent(TaskTagsSelect);
    expect(tags.find('.tags-select__clear').exists()).toBe(false);
    expect(tags.find('.tags-select__mini-remove').exists()).toBe(false);
    tags.vm.$emit('update:modelValue', []);
    await flushPromises();
    expect(tags.props('modelValue')).toEqual(['4', '5']);
    pickProduct.mockResolvedValue({ id: 6, label: 'Вал' });
    await tags.get('button').trigger('click');
    await flushPromises();
    expect(tags.props('modelValue')).toEqual(['4', '5', '6']);
  });

  it('allows removal without opening the product picker when attach is forbidden', async (): Promise<void> => {
    const wrapper = await workspace(true, { attach: false });
    const tags = wrapper
      .get('[data-testid="CrmRecordEditor-Products"]')
      .getComponent(TaskTagsSelect);
    await tags.get('button').trigger('click');
    expect(pickProduct).not.toHaveBeenCalled();
    await tags.get('.tags-select__clear').trigger('click');
    expect(tags.props('modelValue')).toEqual([]);
  });

  it('keeps product links unchanged for a viewer even if a selection event is emitted', async (): Promise<void> => {
    const wrapper = await workspace(true, { update: false });
    const tags = wrapper
      .get('[data-testid="CrmRecordEditor-Products"]')
      .getComponent(TaskTagsSelect);
    expect(tags.get('button').attributes('disabled')).toBeDefined();
    tags.vm.$emit('pick');
    tags.vm.$emit('update:modelValue', []);
    await flushPromises();
    expect(pickProduct).not.toHaveBeenCalled();
    expect(tags.props('modelValue')).toEqual(['4', '5']);
  });

  it('keeps formatted description in the draft across expansion and saves it with the current CRM version', async (): Promise<void> => {
    const wrapper = await workspace();
    const description = wrapper.getComponent(CrmDescription);
    const editor = description.getComponent(EditorContent).props('editor');
    if (!editor) throw new Error('Description editor is missing');
    editor.commands.setContent(
      '<p><strong>Условия сделки</strong></p><ul><li><p>Доставка</p></li></ul>'
    );
    await flushPromises();
    const html = editor.getHTML();
    expect(wrapper.find('[data-testid="CrmField-description"]').exists()).toBe(
      false
    );
    expect(
      vi
        .mocked(globalThis.fetch)
        .mock.calls.some(([, init]) => init?.method === 'PUT')
    ).toBe(false);
    wrapper.getComponent(TaskDetailHeader).vm.$emit('toggle-expanded');
    await flushPromises();
    expect(description.getComponent(EditorContent).props('editor')).toBe(
      editor
    );
    expect(editor.getHTML()).toBe(html);
    await flushRecord(wrapper);
    const update = vi
      .mocked(globalThis.fetch)
      .mock.calls.find(([, init]) => init?.method === 'PUT');
    expect(JSON.parse(String(update?.[1]?.body))).toMatchObject({
      version: 7,
      data: { description: html, potentialname: record.data.potentialname }
    });
  });

  it('waits for description attachments before saving or closing the window', async (): Promise<void> => {
    const wrapper = await workspace();
    const description = wrapper.getComponent(CrmDescription);
    description.vm.$emit('uploading-change', true);
    await flushPromises();
    expect(wrapper.find('.crm-form__actions').exists()).toBe(false);
    await wrapper
      .get('input[aria-label="Сделка"]')
      .setValue('Сделка с вложением');
    await flushRecord(wrapper);
    wrapper.getComponent(TaskDetailLayout).vm.$emit('unmount-close');
    await flushPromises();
    expect(wrapper.findComponent(CrmDescription).exists()).toBe(true);
    expect(
      vi
        .mocked(globalThis.fetch)
        .mock.calls.some(([, init]) => init?.method === 'PUT')
    ).toBe(false);
    description.vm.$emit('uploading-change', false);
    await flushPromises();
    await flushRecord(wrapper);
    expect(
      vi
        .mocked(globalThis.fetch)
        .mock.calls.some(([, init]) => init?.method === 'PUT')
    ).toBe(true);
  });

  it('saves a native project stage selection through the existing versioned CRM update', async (): Promise<void> => {
    const wrapper = await workspace();
    await wrapper
      .get('[data-testid="CrmAttribute-sales_stage-Trigger"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="CrmAttribute-sales_stage-Option-Closed Won"]')
      .trigger('click');
    await flushRecord(wrapper);
    const update = vi
      .mocked(globalThis.fetch)
      .mock.calls.find(([, init]) => init?.method === 'PUT');
    expect(update).toBeDefined();
    const payload = JSON.parse(String(update?.[1]?.body));
    expect(payload).toMatchObject({
      version: 7,
      data: {
        sales_stage: 'Closed Won',
        assigned_user_id: 17,
        cf_935: '2026-10-08',
        cf_937: '2026-10-09'
      }
    });
    expect(record.data.sales_stage).toBe('Prospecting');
  });

  it('shows a required title error and sends no update when an attribute is invalid', async (): Promise<void> => {
    const wrapper = await workspace();
    await wrapper.get('input[aria-label="Сделка"]').setValue(' ');
    await flushRecord(wrapper);
    expect(
      wrapper.get('input[aria-label="Сделка"]').attributes('aria-invalid')
    ).toBe('true');
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(
      vi
        .mocked(globalThis.fetch)
        .mock.calls.some(([, init]) => init?.method === 'PUT')
    ).toBe(false);
  });

  it('opens a shared link, shows attributes and keeps the comment draft when expanded and collapsed', async (): Promise<void> => {
    const wrapper = await workspace();
    expect(wrapper.findAllComponents(TaskAttributeRow).length).toBeGreaterThan(
      10
    );
    expect(wrapper.getComponent(TaskDetailHeader).props('number')).toBe(
      'CRM-1'
    );
    expect(wrapper.find('.task-modal__subtasks').exists()).toBe(false);
    const input = wrapper.get('[data-testid="CommentDraft"]');
    await input.setValue('Черновик комментария');
    const header = wrapper.getComponent(TaskDetailHeader);
    await header
      .get('[data-testid="CrmRecordEditor-ExpandBtn"]')
      .trigger('click');
    expect(wrapper.getComponent(TaskDetailLayout).props('expanded')).toBe(true);
    expect(
      wrapper.get('.task-modal__right [data-testid="CommentDraft"]').element
    ).toBe(input.element);
    await header
      .get('[data-testid="CrmRecordEditor-ExpandBtn"]')
      .trigger('click');
    expect(wrapper.getComponent(TaskDetailLayout).props('expanded')).toBe(
      false
    );
    expect((input.element as HTMLInputElement).value).toBe(
      'Черновик комментария'
    );
    expect(mounts).toBe(1);
  });

  it('copies a usable deal link and prepares a duplicate without writing to the server', async (): Promise<void> => {
    const wrapper = await workspace();
    const header = wrapper.getComponent(TaskDetailHeader);
    await header
      .get('[data-testid="CrmRecordEditor-LinkBtn"]')
      .trigger('click');
    await flushPromises();
    expect(new URL(copiedLinks[0]).searchParams.get('deal')).toBe('1');
    await header
      .get('[data-testid="CrmRecordEditor-DuplicateBtn"]')
      .trigger('click');
    await flushPromises();
    expect(wrapper.getComponent(TaskDetailHeader).props('number')).toBe(
      'Копия сделки'
    );
    expect(
      (wrapper.get('input[aria-label="Сделка"]').element as HTMLInputElement)
        .value
    ).toBe('Поставка Север');
    expect(
      vi
        .mocked(globalThis.fetch)
        .mock.calls.some(
          ([, init]) => init?.method === 'POST' || init?.method === 'PUT'
        )
    ).toBe(false);
  });

  it('creates a new copy only from the fixed bottom panel and keeps actions out of the description', async (): Promise<void> => {
    const wrapper = await workspace();
    expect(wrapper.find('.crm-form__actions').exists()).toBe(false);
    expect(
      wrapper.find('[data-testid="CrmRecordEditor-CreateBtn"]').exists()
    ).toBe(false);
    wrapper.getComponent(TaskDetailHeader).vm.$emit('duplicate');
    await flushPromises();
    const create = wrapper.get('[data-testid="CrmRecordEditor-CreateBtn"]');
    expect(create.element.closest('.modal-right__bottom')).not.toBeNull();
    expect(create.element.closest('.crm-form')).toBeNull();
    expect(
      wrapper.get('[data-testid="CrmRecordEditor-CancelBtn"]').text()
    ).toBe('Отмена');
    expect(
      vi
        .mocked(globalThis.fetch)
        .mock.calls.some(([, init]) => init?.method === 'POST')
    ).toBe(false);
    await create.trigger('click');
    await flushPromises();
    const creation = vi
      .mocked(globalThis.fetch)
      .mock.calls.filter(([, init]) => init?.method === 'POST');
    expect(creation).toHaveLength(1);
    expect(JSON.parse(String(creation[0][1]?.body))).toMatchObject({
      data: { potentialname: record.data.potentialname, productIds: [4, 5] }
    });
  });

  it('keeps sharing available but hides duplication when creation is forbidden', async (): Promise<void> => {
    const wrapper = await workspace(false);
    expect(
      wrapper
        .getComponent(TaskDetailHeader)
        .find('[data-testid="CrmRecordEditor-LinkBtn"]')
        .exists()
    ).toBe(true);
    expect(
      wrapper
        .getComponent(TaskDetailHeader)
        .find('[data-testid="CrmRecordEditor-DuplicateBtn"]')
        .exists()
    ).toBe(false);
  });
});
