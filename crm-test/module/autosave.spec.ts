import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent } from 'vue';
import type { CrmAccess, CrmDraft, CrmRecord } from '@pksep/crm-contracts';
import { crmDealInputSchema } from '@pksep/crm-contracts';
import {
  CRM_WORKSPACE_HOST,
  type CrmWorkspaceHost
} from '@/views/CRM/interface/crm-workspace';
import { crmApi, CrmApiError } from '@/views/CRM/api/crm-api';
import CrmRecordEditor from '@/views/CRM/components/CrmRecordEditor.vue';
import CrmRecordForm from '@/views/CRM/components/CrmRecordForm.vue';
import { createFormDraft } from '@/views/CRM/form/form-draft';
import {
  recordFormDefinition,
  recordDraft
} from '@/views/CRM/form/record-data';

vi.mock('@/views/CRM/api/crm-api', async importOriginal => {
  const actual =
    await importOriginal<typeof import('@/views/CRM/api/crm-api')>();
  return {
    ...actual,
    crmApi: { ...actual.crmApi, update: vi.fn(), create: vi.fn() }
  };
});

const Layout = defineComponent({
  template: '<div><slot name="header"/><slot/><slot name="bottom"/></div>',
  emits: ['unmount-close']
});
const Header = defineComponent({ template: '<div/>', emits: ['duplicate'] });
const rights: CrmAccess = {
  view: true,
  create: true,
  update: true,
  attach: true,
  detach: true,
  scope: 'all'
};
const record: CrmRecord = {
  id: 1,
  kind: 'deal',
  version: 7,
  data: {
    potentialname: 'Исходная сделка',
    related_to: 100,
    assigned_user_id: 17,
    sales_stage: 'Prospecting',
    cf_935: '2026-10-08',
    cf_937: '2026-10-09',
    productIds: [4],
    documentIds: [9]
  },
  products: [{ id: 4, label: 'Корпус' }],
  createdAt: '2026-10-08T00:00:00Z',
  updatedAt: '2026-10-08T00:00:00Z'
};
const host: CrmWorkspaceHost = {
  currentUserId: (): number => 17,
  selectContact: async (): Promise<null> => null,
  selectCompany: async (): Promise<null> => null,
  selectProduct: async (): Promise<null> => null
};

/** Изолирует сетевые ответы, сохраняя настоящую форму и очередь редактора CRM. */
function editor(access: CrmAccess = rights): ReturnType<typeof mount> {
  return mount(CrmRecordEditor, {
    props: { kind: 'deal', record, access, users: [{ id: 17, label: 'Анна' }] },
    global: {
      provide: { [CRM_WORKSPACE_HOST as symbol]: host },
      stubs: {
        TaskDetailLayout: Layout,
        TaskDetailHeader: Header,
        CrmComments: true
      }
    }
  });
}

/** Создаёт тот же полный снимок формы, который испускается при вводе заголовка. */
function changed(title: string): CrmDraft {
  return createFormDraft(recordFormDefinition('deal'), '17', {
    ...recordDraft(record),
    potentialname: title
  });
}

/** Повторное сохранение выполняется штатной клавишей, без скрытой кнопки. */
async function flush(wrapper: ReturnType<typeof mount>): Promise<void> {
  await wrapper
    .get('section.crm-editor')
    .trigger('keydown', { ctrlKey: true, code: 'KeyS' });
  await flushPromises();
}

enableAutoUnmount(afterEach);
beforeEach((): void => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.mocked(crmApi.update).mockImplementation(
    async (_kind, _id, version, data): Promise<CrmRecord> => ({
      ...record,
      version: version + 1,
      data: crmDealInputSchema.parse(data)
    })
  );
});
afterEach((): void => {
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe('Existing deals save like project tasks', () => {
  it('does not save on open and debounces text without closing the window or rendering action buttons', async (): Promise<void> => {
    const wrapper = editor();
    expect(wrapper.find('.crm-form__actions').exists()).toBe(false);
    await vi.advanceTimersByTimeAsync(1000);
    expect(crmApi.update).not.toHaveBeenCalled();
    wrapper
      .getComponent(CrmRecordForm)
      .vm.$emit('change', changed('Новая сделка'), 'potentialname');
    await vi.advanceTimersByTimeAsync(599);
    expect(crmApi.update).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(crmApi.update).toHaveBeenCalledWith(
      'deal',
      1,
      7,
      expect.objectContaining({
        potentialname: 'Новая сделка',
        productIds: [4],
        documentIds: [9]
      }),
      expect.any(String)
    );
    expect(wrapper.emitted('updated')).toHaveLength(1);
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(wrapper.emitted('saved')).toBeUndefined();
  });

  it('queues typing during a request and closes only after the latest version is confirmed', async (): Promise<void> => {
    let complete: ((value: CrmRecord) => void) | undefined;
    vi.mocked(crmApi.update).mockImplementationOnce(
      (): Promise<CrmRecord> =>
        new Promise(resolve => {
          complete = resolve;
        })
    );
    const wrapper = editor();
    const form = wrapper.getComponent(CrmRecordForm);
    form.vm.$emit('change', changed('Первая'), 'potentialname');
    await flush(wrapper);
    expect(form.props('busy')).toBe(false);
    form.vm.$emit('change', changed('Последняя'), 'potentialname');
    wrapper.getComponent(Layout).vm.$emit('unmount-close');
    await flushPromises();
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(crmApi.update).toHaveBeenCalledTimes(1);
    complete?.({ ...record, version: 8 });
    await flushPromises();
    expect(crmApi.update).toHaveBeenCalledTimes(2);
    expect(vi.mocked(crmApi.update).mock.calls[1][2]).toBe(8);
    expect(vi.mocked(crmApi.update).mock.calls[1][3]).toMatchObject({
      potentialname: 'Последняя'
    });
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('replays an uncertain response with the same operation before sending newer edits', async (): Promise<void> => {
    vi.mocked(crmApi.update).mockRejectedValueOnce(
      new CrmApiError('Нет связи', 0)
    );
    const wrapper = editor();
    wrapper
      .getComponent(CrmRecordForm)
      .vm.$emit('change', changed('Первая'), 'potentialname');
    await flush(wrapper);
    expect(wrapper.text()).toContain('Нет связи');
    wrapper
      .getComponent(CrmRecordForm)
      .vm.$emit('change', changed('Вторая'), 'potentialname');
    await flush(wrapper);
    const calls = vi.mocked(crmApi.update).mock.calls;
    expect(calls).toHaveLength(3);
    expect(calls[1]).toEqual(calls[0]);
    expect(calls[2][2]).toBe(8);
    expect(calls[2][3]).toMatchObject({ potentialname: 'Вторая' });
    expect(calls[2][4]).not.toBe(calls[1][4]);
  });

  it('retains invalid and conflicting drafts without closing or overwriting another version', async (): Promise<void> => {
    const wrapper = editor();
    const form = wrapper.getComponent(CrmRecordForm);
    form.vm.$emit('change', changed(' '), 'potentialname');
    wrapper.getComponent(Layout).vm.$emit('unmount-close');
    await flushPromises();
    expect(crmApi.update).not.toHaveBeenCalled();
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    vi.mocked(crmApi.update).mockRejectedValueOnce(
      new CrmApiError('Запись изменена', 409)
    );
    form.vm.$emit('change', changed('Верное название'), 'potentialname');
    await flush(wrapper);
    wrapper.getComponent(Layout).vm.$emit('unmount-close');
    await flushPromises();
    expect(crmApi.update).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(wrapper.text()).toContain('Ваш ввод остаётся');
  });

  it('waits for attachments and composition, and ignores writes for a viewer', async (): Promise<void> => {
    const wrapper = editor();
    const form = wrapper.getComponent(CrmRecordForm);
    form.vm.$emit('uploading-change', true);
    form.vm.$emit('change', changed('С файлом'), 'potentialname');
    await flush(wrapper);
    expect(crmApi.update).not.toHaveBeenCalled();
    form.vm.$emit('uploading-change', false);
    await form.trigger('compositionstart');
    await vi.advanceTimersByTimeAsync(1000);
    expect(crmApi.update).not.toHaveBeenCalled();
    await form.trigger('compositionend');
    await vi.advanceTimersByTimeAsync(600);
    expect(crmApi.update).toHaveBeenCalledTimes(1);
    const viewer = editor({ ...rights, update: false });
    viewer
      .getComponent(CrmRecordForm)
      .vm.$emit('change', changed('Запрещено'), 'potentialname');
    await flush(viewer);
    expect(crmApi.update).toHaveBeenCalledTimes(1);
  });
});
