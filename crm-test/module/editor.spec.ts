import { describe, expect, it, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { CrmApiError, crmApi } from '@/views/CRM/api/crm-api';
import {
  CRM_WORKSPACE_HOST,
  type CrmWorkspaceHost
} from '@/views/CRM/interface/crm-workspace';
import type { CrmAccess, CrmDraft, CrmRecord } from '@pksep/crm-contracts';
import CrmRecordEditor from '@/views/CRM/components/CrmRecordEditor.vue';
import CrmRecordForm from '@/views/CRM/components/CrmRecordForm.vue';
import { createFormDraft } from '@/views/CRM/form/form-draft';
import { recordFormDefinition } from '@/views/CRM/form/record-data';

vi.mock('@/views/CRM/api/crm-api', async importOriginal => {
  const actual =
    await importOriginal<typeof import('@/views/CRM/api/crm-api')>();

  return {
    ...actual,
    crmApi: { ...actual.crmApi, create: vi.fn(), update: vi.fn() }
  };
});

const access: CrmAccess = {
  view: true,
  create: true,
  update: true,
  attach: true,
  detach: true,
  scope: 'all'
};

const host: CrmWorkspaceHost = {
  currentUserId: (): number => 17,
  selectContact: async (): Promise<null> => null,
  selectCompany: async (): Promise<null> => null,
  selectProduct: async (): Promise<null> => null
};

/** Ввод повторяет реальные поля формы, включая отдельный номер счёта. */
function draft(): CrmDraft {
  return createFormDraft(recordFormDefinition('deal'), '17', {
    potentialname: 'Тестовая сделка',
    related_to: '100',
    sales_stage: 'Prospecting',
    cf_935: '06-10-2026',
    cf_937: '07-10-2026',
    amount: '100,25',
    invoiceNumber: '0007'
  });
}

/** Сохранённая версия служит ответом API без обращения к рабочим системам. */
function record(): CrmRecord {
  return {
    id: 1,
    kind: 'deal',
    version: 1,
    data: { potentialname: 'Тестовая сделка' },
    createdAt: '2026-10-06T00:00:00.000Z',
    updatedAt: '2026-10-06T00:00:00.000Z'
  };
}

/** Открывает настоящую форму CRM с ERP-хостом и реальными компонентами YUI. */
function editor(
  value: CrmRecord | null = null,
  rights: CrmAccess = access,
  sourceRecord: CrmRecord | null = null
): ReturnType<typeof mount> {
  return mount(CrmRecordEditor, {
    props: {
      kind: 'deal',
      record: value,
      sourceRecord,
      access: rights,
      users: [{ id: 17, label: 'Тестовый сотрудник' }]
    },
    global: {
      stubs: { teleport: true, CrmComments: true },
      provide: { [CRM_WORKSPACE_HOST as symbol]: host }
    }
  });
}

beforeEach((): void => {
  vi.resetAllMocks();
});

describe('CRM modal saving behavior', () => {
  it('keeps a duplicate as a draft until save and creates it through the existing operation', async (): Promise<void> => {
    const source = {
      ...record(),
      data: draft(),
      products: [{ id: 4, label: 'Изделие' }],
      contact: { id: 100, label: 'Контакт' }
    };
    const wrapper = editor(null, access, source);
    const form = wrapper.getComponent(CrmRecordForm);
    expect(form.props('values')).toMatchObject({
      potentialname: 'Тестовая сделка',
      invoiceNumber: '0007'
    });
    expect(crmApi.create).not.toHaveBeenCalled();
    expect(crmApi.update).not.toHaveBeenCalled();

    vi.mocked(crmApi.create).mockResolvedValue(record());
    form.vm.$emit('submit', draft());
    await flushPromises();
    expect(crmApi.create).toHaveBeenCalledWith(
      'deal',
      expect.objectContaining({ productIds: [4] }),
      expect.any(String)
    );
    expect(crmApi.update).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('applies own-scope and attachment restrictions to the copy without changing its source', async (): Promise<void> => {
    const source = {
      ...record(),
      data: { ...draft(), assigned_user_id: '19', documentIds: [5] },
      products: [{ id: 4, label: 'Изделие' }]
    };
    const wrapper = editor(
      null,
      { ...access, scope: 'own', attach: false },
      source
    );
    const form = wrapper.getComponent(CrmRecordForm);
    expect(form.props('values')?.assigned_user_id).toBe('17');
    vi.mocked(crmApi.create).mockResolvedValue(record());
    form.vm.$emit('submit', draft());
    await flushPromises();
    expect(crmApi.create).toHaveBeenCalledWith(
      'deal',
      expect.objectContaining({ productIds: [], documentIds: [] }),
      expect.any(String)
    );
    expect(source.data.assigned_user_id).toBe('19');
    expect(source.data.documentIds).toEqual([5]);
    wrapper.unmount();
  });

  it('normalizes dates and amount and saves a separate invoice number', async (): Promise<void> => {
    vi.mocked(crmApi.create).mockResolvedValue(record());
    const wrapper = editor();
    wrapper.findComponent(CrmRecordForm).vm.$emit('submit', draft());
    await flushPromises();
    expect(crmApi.create).toHaveBeenCalledWith(
      'deal',
      expect.objectContaining({
        amount: '100.25',
        cf_935: '2026-10-06',
        invoiceNumber: '0007'
      }),
      expect.any(String)
    );
    expect(wrapper.emitted('saved')).toHaveLength(1);
    wrapper.unmount();
  });

  it('retries identical input with the same operation ID after a lost response', async (): Promise<void> => {
    vi.mocked(crmApi.create)
      .mockRejectedValueOnce(new CrmApiError('Соединение потеряно', 0))
      .mockResolvedValueOnce(record());
    const wrapper = editor();
    wrapper.findComponent(CrmRecordForm).vm.$emit('submit', draft());
    await flushPromises();
    expect(wrapper.text()).toContain('Соединение потеряно');
    wrapper.findComponent(CrmRecordForm).vm.$emit('submit', draft());
    await flushPromises();
    expect(vi.mocked(crmApi.create).mock.calls[0][2]).toBe(
      vi.mocked(crmApi.create).mock.calls[1][2]
    );
    wrapper.unmount();
  });

  it('uses a new operation ID when the failed input has changed', async (): Promise<void> => {
    vi.mocked(crmApi.create).mockRejectedValue(new CrmApiError('Ошибка', 0));
    const wrapper = editor();
    wrapper.findComponent(CrmRecordForm).vm.$emit('submit', draft());
    await flushPromises();
    wrapper
      .findComponent(CrmRecordForm)
      .vm.$emit('submit', { ...draft(), potentialname: 'Другой ввод' });
    await flushPromises();
    expect(vi.mocked(crmApi.create).mock.calls[0][2]).not.toBe(
      vi.mocked(crmApi.create).mock.calls[1][2]
    );
    wrapper.unmount();
  });

  it('refuses invalid fields without sending a write request', async (): Promise<void> => {
    const wrapper = editor();
    wrapper
      .findComponent(CrmRecordForm)
      .vm.$emit('submit', { ...draft(), cf_935: '31-02-2026' });
    await flushPromises();
    expect(crmApi.create).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('Проверьте поля формы');
    wrapper.unmount();
  });

  it('blocks repeated submit while the first request is pending', async (): Promise<void> => {
    let finish: ((value: CrmRecord) => void) | undefined;
    vi.mocked(crmApi.create).mockImplementation(
      (): Promise<CrmRecord> =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const wrapper = editor();
    const form = wrapper.findComponent(CrmRecordForm);
    form.vm.$emit('submit', draft());
    form.vm.$emit('submit', draft());
    expect(crmApi.create).toHaveBeenCalledTimes(1);
    finish?.(record());
    await flushPromises();
    wrapper.unmount();
  });

  it('keeps a conflicting editor open and disables overwrite', async (): Promise<void> => {
    vi.mocked(crmApi.update).mockRejectedValue(
      new CrmApiError('Запись изменена', 409)
    );
    const wrapper = editor(record());
    wrapper.findComponent(CrmRecordForm).vm.$emit('submit', draft());
    await flushPromises();
    expect(wrapper.text()).toContain('Ваш ввод остаётся в форме');
    expect(wrapper.findComponent(CrmRecordForm).props('canSubmit')).toBe(false);
    expect(wrapper.emitted('saved')).toBeUndefined();
    expect(wrapper.emitted('close')).toBeUndefined();
    wrapper.unmount();
  });

  it('cancel closes the editor without creating a record', async (): Promise<void> => {
    const wrapper = editor();
    wrapper.findComponent(CrmRecordForm).vm.$emit('cancel');
    await flushPromises();
    expect(wrapper.emitted('close')).toHaveLength(1);
    expect(crmApi.create).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('a viewer cannot submit an update', async (): Promise<void> => {
    const wrapper = editor(record(), { ...access, update: false });
    wrapper.findComponent(CrmRecordForm).vm.$emit('submit', draft());
    await flushPromises();
    expect(crmApi.update).not.toHaveBeenCalled();
    expect(wrapper.findComponent(CrmRecordForm).props('readOnly')).toBe(true);
    wrapper.unmount();
  });
});
