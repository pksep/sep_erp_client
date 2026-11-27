import type { RouteMeta, RouteRecordRaw } from 'vue-router';

export const appRouteNames = {
  mobile: {
    catalog: 'mobile-apps',
    photoSearch: 'mobile-photo-search',
    photoSearchNew: 'mobile-photo-search-new',
    photoSearchResult: 'mobile-photo-search-result',
    photoSearchObject: 'mobile-photo-search-object',
    history: 'mobile-revision',
    entry: 'mobile-revision-entry',
    print: 'mobile-revision-print'
  },
  settings: {
    catalog: 'settings-apps',
    photoSearch: 'settings-apps-photo-search',
    photoSearchNew: 'settings-apps-photo-search-new',
    photoSearchResult: 'settings-apps-photo-search-result',
    photoSearchObject: 'settings-apps-photo-search-object',
    history: 'settings-apps-revision',
    entry: 'settings-apps-revision-entry',
    print: 'settings-apps-revision-print'
  }
} as const;

/** Переходы между экранами сохраняют оболочку, в которой открыли приложение. */
export function getAppRouteNames(
  meta: RouteMeta
): (typeof appRouteNames)[keyof typeof appRouteNames] {
  return meta.appsInSettings ? appRouteNames.settings : appRouteNames.mobile;
}

/** Собирает одни и те же экраны приложений для прямых ссылок и для настроек. */
export function createAppRoutes(inSettings: boolean): RouteRecordRaw[] {
  const names = getAppRouteNames({ appsInSettings: inSettings });
  const view = { resource: 'apps.revision', action: 'view' } as const;
  const update = { resource: 'apps.revision', action: 'update' } as const;
  const settings = { resource: 'settings.overview', action: 'view' } as const;
  const photoSearch = {
    resource: 'apps.photo-search',
    action: 'view'
  } as const;
  const photoSearchRead = inSettings
    ? { allOf: [settings, photoSearch] }
    : photoSearch;
  const read = inSettings ? { allOf: [settings, view] } : view;
  const write = {
    allOf: inSettings ? [settings, view, update] : [view, update]
  };

  return [
    {
      path: '',
      name: names.catalog,
      component: () => import('@/views/MobileApps/AppCatalog.vue'),
      meta: inSettings ? {} : { title: 'Приложения' }
    },
    {
      path: 'photo-search',
      meta: { title: 'Поиск по фото', permission: photoSearchRead },
      children: [
        {
          path: '',
          name: names.photoSearch,
          component: () => import('@/views/MobileApps/PhotoSearchHistory.vue')
        },
        {
          path: 'new',
          name: names.photoSearchNew,
          meta: { title: 'Новый поиск' },
          component: () => import('@/views/MobileApps/PhotoSearch.vue')
        },
        {
          path: 'object/:entityType(material|detal|cbed|product)/:objectId(\\d+)',
          name: names.photoSearchObject,
          meta: { title: 'Карточка объекта' },
          component: () => import('@/views/MobileApps/PhotoSearchObject.vue')
        },
        {
          path: ':id(\\d+)',
          name: names.photoSearchResult,
          meta: { title: 'Результаты поиска' },
          component: () =>
            import('@/views/MobileApps/PhotoSearchHistoryDetail.vue')
        }
      ]
    },
    {
      path: 'revision',
      meta: { title: 'Ревизия' },
      children: [
        {
          path: '',
          name: names.history,
          component: () => import('@/views/MobileApps/RevisionHistory.vue'),
          meta: { permission: read }
        },
        {
          path: 'print/:materialId(\\d+)',
          name: names.print,
          component: () => import('@/views/MobileApps/RevisionEntry.vue'),
          meta: { title: 'Печать QR-кода', permission: write }
        },
        {
          path: 'new/:entityType(material|detal|cbed|product|instrument|equipment|inventary)?/:materialId(\\d+)?',
          name: names.entry,
          component: () => import('@/views/MobileApps/RevisionEntry.vue'),
          meta: { title: 'Новая операция', permission: write }
        }
      ]
    }
  ];
}
