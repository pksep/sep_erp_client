import { vi } from 'vitest';
import { createPinia, setActivePinia, type Pinia } from 'pinia';
import { ContactSchema, CompanySchema } from '@pksep/zod-shared';
import { usePermissionsStore } from '@/stores/permissions';
import type { NativeFixture } from './interface/native-fixture';

export const companies = [400, 401].map(id =>
  CompanySchema.parse({ id, name: `Компания ${id}`, type: [] })
);

export const contacts = [100, 101].map(id =>
  ContactSchema.parse({ id, initial: `Контакт ${id}`, position: '' })
);

/** Искусственный ответ повторяет форму комментария действующего модуля ERP. */
export function comment(id: string, content: string): object {
  return {
    id,
    thread_id: `thread-${id}`,
    author_id: 17,
    content,
    created_at: '2026-10-07T08:00:00.000Z',
    updated_at: '2026-10-07T08:00:00.000Z',
    is_pinned: false,
    replies_count: 0,
    replies: [],
    documents: [],
    user: { id: 17, login: 'Тестовый сотрудник', image: '' }
  };
}

/** Создаёт новую локальную матрицу прав, не обращаясь к авторизации ERP. */
export function permissions(allowed: boolean = true): Pinia {
  const pinia = createPinia();
  setActivePinia(pinia);
  const store = usePermissionsStore();
  store.$patch({
    _available: true,
    _loaded: true,
    _permissionKeys: allowed
      ? [
          'files.library:view',
          'general.crm:view',
          'general.crm:attach',
          'general.crm:detach'
        ]
      : []
  });

  return pinia;
}

/** Подменяет только сеть: любые запросы вне искусственного API завершаются ошибкой. */
export function fixture(): NativeFixture {
  const state: NativeFixture = {
    requests: [],
    missingDocumentIds: new Set()
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async (
        input: RequestInfo | URL,
        options?: RequestInit
      ): Promise<Response> => {
        const url = new URL(
          typeof input === 'string'
            ? input
            : input instanceof URL
              ? input.href
              : input.url
        );
        if (url.origin !== 'http://127.0.0.1:54381')
          throw new Error('Unexpected network request in CRM test');
        const method = (options?.method || 'GET').toUpperCase();
        const body: unknown =
          typeof options?.body === 'string' ? JSON.parse(options.body) : null;
        state.requests.push({ path: url.pathname, method, body });
        if (url.pathname === '/api/companies/pagination')
          return Response.json({ rows: companies, count: companies.length });
        if (url.pathname === '/api/contacts/pagination')
          return Response.json({ rows: contacts, count: contacts.length });
        if (/^\/api\/contacts\/\d+$/.test(url.pathname))
          return Response.json(
            contacts.find(
              contact => contact.id === Number(url.pathname.split('/').at(-1))
            )
          );
        if (url.pathname === '/api/contacts/include') return Response.json([]);
        if (/^\/api\/documents\/\d+\/true$/.test(url.pathname)) {
          const id = Number(url.pathname.split('/')[3]);

          return Response.json(
            state.missingDocumentIds.has(id)
              ? null
              : {
                  id,
                  name: `Документ ${id}.pdf`,
                  ban: false,
                  type: 'pdf',
                  path: `fixture/${id}.pdf`
                }
          );
        }
        if (url.pathname.startsWith('/api/comments/by-entity/'))
          return Response.json({
            rows: [comment('existing', 'Существующий комментарий')],
            count: 1
          });
        if (url.pathname === '/api/comments/create') {
          const value =
            body && typeof body === 'object' && 'content' in body
              ? String(body.content)
              : '';

          return Response.json(comment('created', value));
        }

        throw new Error(
          `Unexpected fixture endpoint ${method} ${url.pathname}`
        );
      }
    )
  );

  return state;
}
