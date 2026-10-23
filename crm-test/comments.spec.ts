import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils';
import { ContentEditor } from '@pksep/yui';
import { ActionEntityTypes } from '@pksep/zod-shared';
import CrmComments from '@/views/CRM/CrmComments.vue';
import CommentsPanel from '@/components/Comments/CommentsPanel.vue';
import { fixture, permissions } from './native-fixture';
import type { NativeFixture } from './interface/native-fixture';

enableAutoUnmount(afterEach);

let api: NativeFixture;

beforeEach((): void => {
  api = fixture();
});

describe('Native ERP comment panel in CRM', () => {
  it.each(['deal', 'lead'] as const)(
    'loads %s comments and writes only to that entity',
    async (kind): Promise<void> => {
      const wrapper = mount(CrmComments, {
        props: { recordId: 4, editable: true, kind },
        global: { plugins: [permissions()], stubs: { teleport: true } }
      });
      await flushPromises();
      expect(wrapper.text()).toContain('Существующий комментарий');
      expect(api.requests).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: '/api/comments/by-entity/crm_' + kind + '/4',
            method: 'GET'
          })
        ])
      );
      wrapper.getComponent(ContentEditor).vm.$emit('unmount-send', {
        content: '<p>Новый комментарий</p>',
        files: [],
        mediaFiles: []
      });
      await flushPromises();
      expect(api.requests).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: '/api/comments/create',
            method: 'POST',
            body: expect.objectContaining({
              entityId: 4,
              entityType:
                kind === 'lead'
                  ? ActionEntityTypes.crm_lead
                  : ActionEntityTypes.crm_deal,
              content: '<p>Новый комментарий</p>'
            })
          })
        ])
      );
      expect(wrapper.text()).toContain('Новый комментарий');
    }
  );

  it('keeps existing comments readable while hiding all mutations in read-only CRM', async (): Promise<void> => {
    const wrapper = mount(CrmComments, {
      props: { recordId: 4, editable: false },
      global: { plugins: [permissions()], stubs: { teleport: true } }
    });
    await flushPromises();
    expect(wrapper.text()).toContain('Существующий комментарий');
    expect(wrapper.find('.modal-comment__input').exists()).toBe(false);
    expect(wrapper.find('.comment-item-reply').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Больше действий');
    expect(api.requests.every(request => request.method === 'GET')).toBe(true);
  });

  it('preserves the default editable panel for existing ERP sections', async (): Promise<void> => {
    const wrapper = mount(CommentsPanel, {
      props: { entityId: 200, entityType: ActionEntityTypes.product },
      global: { plugins: [permissions()], stubs: { teleport: true } }
    });
    await flushPromises();
    expect(wrapper.find('.modal-comment__input').exists()).toBe(true);
    expect(wrapper.find('.comment-item-reply').exists()).toBe(true);
  });
});
