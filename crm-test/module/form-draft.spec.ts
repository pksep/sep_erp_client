import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { crmCatalog } from '@pksep/crm-contracts';
import {
  createFormDraft,
  checkRequiredFields
} from '@/views/CRM/form/form-draft';

describe('CRM draft isolation and observed requirements', () => {
  const deals = crmCatalog.modules.find(module => module.id === 'Potentials')!;
  const catalogs = crmCatalog.modules.find(
    module => module.id === 'PriceBooks'
  )!;

  it('assigns the ERP owner and keeps changes out of other drafts and metadata', () => {
    const first = createFormDraft(deals, 'erp-user-a');
    const second = createFormDraft(deals, 'erp-user-b');
    first.potentialname = 'Synthetic deal';

    assert.equal(first.assigned_user_id, 'erp-user-a');
    assert.equal(second.assigned_user_id, 'erp-user-b');
    assert.equal(second.potentialname, '');
    assert.equal(
      deals.fields.find(field => field.name === 'potentialname')?.defaultValue,
      ''
    );
    assert.equal(
      deals.fields.find(field => field.type === 'owner')?.defaultValue,
      '$currentUser'
    );
  });

  it('keeps a saved false value instead of replacing it with a true default', () => {
    const values = { active: false, bookname: 'Synthetic catalog' };
    const draft = createFormDraft(catalogs, 'erp-user', values);
    draft.bookname = 'Changed only in draft';

    assert.equal(draft.active, false);
    assert.equal(values.bookname, 'Synthetic catalog');
    assert.equal(createFormDraft(catalogs, 'erp-user').active, true);
  });

  it('requires both observed deal dates and its ERP relation', () => {
    const draft = createFormDraft(deals, 'erp-user', {
      potentialname: 'Synthetic deal',
      sales_stage: 'Prospecting'
    });

    assert.deepEqual(Object.keys(checkRequiredFields(deals, draft)).sort(), [
      'cf_935',
      'cf_937',
      'related_to'
    ]);
    draft.cf_935 = '06-10-2026';
    draft.cf_937 = '07-10-2026';
    draft.related_to = 'synthetic-erp-company';

    assert.deepEqual(checkRequiredFields(deals, draft), {});
  });

  it('rejects a blank required title without inventing optional amount rules', () => {
    const draft = createFormDraft(deals, 'erp-user', {
      potentialname: '   ',
      sales_stage: 'Prospecting',
      related_to: 'synthetic-company',
      cf_935: '06-10-2026',
      cf_937: '07-10-2026'
    });

    assert.deepEqual(Object.keys(checkRequiredFields(deals, draft)), [
      'potentialname'
    ]);
  });
});
