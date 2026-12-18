<template>
  <BasePage
    class="user-feature-access-page"
    data-testid="UserFeatureAccessPage"
    data-tour-id="UserFeatureAccessPage-Main"
    @unmount-support="startThisTour"
  >
    <template #title>Роли чата</template>

    <template #default>
      <div class="user-feature-access-page__content">
        <div class="user-feature-access-page__list-wrapper">
          <YTable
            class="user-feature-access-page__table"
            data-testid="UserFeatureAccess-Table"
            is-show-vertical-scroll
          >
            <template #head>
              <YHeadTableRow>
                <YTableTh
                  class="user-feature-access-page__th user-feature-access-page__cell"
                  data-tour-id="UserFeatureAccessPage-Column-Tabel"
                >
                  Табельный номер
                </YTableTh>
                <YTableTh
                  class="user-feature-access-page__th user-feature-access-page__cell"
                  data-tour-id="UserFeatureAccessPage-Column-Employee"
                >
                  Сотрудник
                </YTableTh>
                <YTableTh
                  class="user-feature-access-page__th user-feature-access-page__cell"
                  data-tour-id="UserFeatureAccessPage-Column-Permission"
                >
                  Разрешение
                </YTableTh>
              </YHeadTableRow>
            </template>

            <template #search>
              <YSearch
                v-model="searchInput"
                class="user-feature-access-page__search"
                data-testid="UserFeatureAccess-Search"
                data-tour-id="UserFeatureAccessPage-Search"
                placeholder="Поиск по табельному номеру или ФИО"
                show-history
                @enter="handleSearch"
              />
            </template>

            <template #body>
              <YTableRow
                v-for="user in filteredUsers"
                :key="user.userId"
                :data-testid="`UserFeatureAccess-Row-${user.userId}`"
              >
                <YTableTd
                  class="user-feature-access-page__td user-feature-access-page__cell"
                >
                  {{ user.tabel }}
                </YTableTd>
                <YTableTd
                  class="user-feature-access-page__td user-feature-access-page__cell"
                >
                  {{ user.initial }}
                </YTableTd>
                <YTableTd
                  class="user-feature-access-page__td user-feature-access-page__cell"
                >
                  <YBaseFilter
                    default-option="Выберите разрешения"
                    title=""
                    is-posible-to-clear
                    is-show-mini-options
                    :data-testid="`UserFeatureAccess-Permissions-${user.userId}`"
                    :disabled="selectionDisabled"
                    :model-value="user.features"
                    :options="featureOptions"
                    @update:model-value="setUserFeatures(user.userId, $event)"
                  />
                </YTableTd>
              </YTableRow>

              <YTableRow v-if="!loading && filteredUsers.length === 0">
                <YTableTd class="user-feature-access-page__empty" :colspan="3">
                  Сотрудники не найдены.
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>

        <div class="user-feature-access-page__buttons">
          <YButton
            class="user-feature-access-page__button"
            data-testid="UserFeatureAccess-Save"
            data-tour-id="UserFeatureAccessPage-Save"
            size="small"
            :disabled="saveDisabled"
            @click="saveChanges"
          >
            Сохранить
          </YButton>
        </div>
      </div>

      <Loader v-if="loading || saving" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import useAuthorizationApi from '@/api/authorization';
import { usePermissionsStore } from '@/stores/permissions';
import type {
  IUserFeatureAccessChange,
  IUserFeatureAccessSnapshot,
  IUserFeatureAccessUser,
  TUserFeatureAccess
} from '@/stores/interfaces/permissions/interface';
import type { OptionsObject } from '@pksep/yui';
import { showMessage } from '@/utils';
import { useTour } from '@/extensions/use-tour';
import { userFeatureAccessPageTour } from './user-feature-access-page.tour';
import { computed, onMounted, ref } from 'vue';

defineOptions({ name: 'UserFeatureAccessPage' });

const authorizationApi = useAuthorizationApi();
const permissionsStore = usePermissionsStore();
const snapshot = ref<IUserFeatureAccessSnapshot>({ revision: 0, users: [] });
const initialFeatures = ref(new Map<number, Set<TUserFeatureAccess>>());
const searchInput = ref('');
const search = ref('');
const loading = ref(false);
const saving = ref(false);
/** Добавляет настройку телефонии, когда сервер Чата поддерживает это право. */
const featureOptions = computed(
  () =>
    [
      { key: 'chat.ai' as const, value: 'AI-ассистент' },
      { key: 'chat.clients' as const, value: 'Работа с клиентами' },
      ...(snapshot.value.callsAvailable
        ? [{ key: 'chat.calls' as const, value: 'Работа со звонками' }]
        : [])
    ] satisfies OptionsObject[]
);

const { startThisTour } = useTour(
  'user-feature-access-page-tour',
  userFeatureAccessPageTour
);

/** Разрешает редактирование только пользователю с отдельным правом update. */
const canEdit = computed<boolean>(() =>
  permissionsStore.can('settings.chat-access', 'update')
);

/** Блокирует выбор без права редактирования и во время серверного запроса. */
const selectionDisabled = computed<boolean>(
  () => !canEdit.value || loading.value || saving.value
);

/** Фильтрует сотрудников по ФИО и табельному номеру. */
const filteredUsers = computed<IUserFeatureAccessUser[]>(() => {
  const query = search.value.trim().toLocaleLowerCase('ru');

  if (!query) return snapshot.value.users;

  // Поиск одинаково работает для ФИО и табельного номера.
  return snapshot.value.users.filter(user =>
    `${user.initial} ${user.tabel}`.toLocaleLowerCase('ru').includes(query)
  );
});

/** Применяет поиск по Enter или выбору записи из стандартной истории поиска. */
const handleSearch = (value: string): void => {
  // Очистка штатного YSearch также передаёт сюда пустую строку.
  search.value = value;
};

/** Вычисляет минимальный набор изменений относительно серверного снимка. */
const pendingChanges = computed<IUserFeatureAccessChange[]>(() => {
  const changes: IUserFeatureAccessChange[] = [];

  for (const user of snapshot.value.users) {
    const previous = initialFeatures.value.get(user.userId) ?? new Set();

    for (const { key: feature } of featureOptions.value) {
      const allowed = user.features.includes(feature);

      if (previous.has(feature) !== allowed) {
        changes.push({ userId: user.userId, feature, allowed });
      }
    }
  }

  return changes;
});

/** Блокирует сохранение, пока фактических изменений нет. */
const saveDisabled = computed<boolean>(
  () => selectionDisabled.value || pendingChanges.value.length === 0
);

/** Запоминает серверный снимок как новую базовую версию формы. */
const applySnapshot = (next: IUserFeatureAccessSnapshot): void => {
  // Копии массивов сохраняют исходный ответ и базу для сравнения независимыми.
  snapshot.value = {
    revision: next.revision,
    callsAvailable: next.callsAvailable,
    users: next.users.map(user => ({ ...user, features: [...user.features] }))
  };
  initialFeatures.value = new Map(
    next.users.map(user => [user.userId, new Set(user.features)])
  );
};

/** Загружает актуальные персональные доступы из ERP. */
const loadAccess = async (): Promise<void> => {
  loading.value = true;

  try {
    applySnapshot(await authorizationApi.getUserFeatureAccess());
  } catch (error) {
    showMessage(
      '',
      error instanceof Error
        ? error.message
        : 'Не удалось загрузить персональные доступы',
      'e'
    );
  } finally {
    loading.value = false;
  }
};

/** Меняет набор разрешений одной строки, не отправляя его до сохранения. */
const setUserFeatures = (userId: number, values: string | string[]): void => {
  // Защита действует и при программном событии, а не только в disabled-контроле.
  if (selectionDisabled.value || !Array.isArray(values)) return;

  const user = snapshot.value.users.find(item => item.userId === userId);

  if (!user) return;

  // Сохраняем только разрешения, поддерживаемые текущим сервером.
  user.features = [...new Set(values)].filter(
    (value): value is TUserFeatureAccess =>
      featureOptions.value.some(option => option.key === value)
  );
};

/** Сохраняет только фактически изменённые флаги с проверкой версии. */
const saveChanges = async (): Promise<void> => {
  if (saveDisabled.value) return;

  saving.value = true;

  try {
    const next = await authorizationApi.updateUserFeatureAccess({
      revision: snapshot.value.revision,
      changes: pendingChanges.value
    });

    applySnapshot(next);
    showMessage('', 'Персональные доступы сохранены', 's');
  } catch (error) {
    showMessage(
      '',
      error instanceof Error ? error.message : 'Не удалось сохранить доступы',
      'e'
    );

    // При конфликте повторное чтение предотвращает перезапись чужих изменений.
    await loadAccess();
  } finally {
    saving.value = false;
  }
};

onMounted(loadAccess);
</script>

<style scoped>
.user-feature-access-page__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 1100px;
}

.user-feature-access-page__list-wrapper {
  padding: 15px 3px 12px 12px;
  border-radius: 5px;
  background-color: var(--surface-overlay);
}

.user-feature-access-page__table {
  height: calc(100vh - 245px);
  min-height: 260px;
}

.user-feature-access-page__th {
  word-wrap: break-word;
  hyphens: auto;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 2px;
}

.user-feature-access-page__cell:first-child {
  width: 140px;
}

.user-feature-access-page__cell:nth-child(2) {
  width: 350px;
}

.user-feature-access-page__cell:nth-child(3) {
  width: 400px;
}

.user-feature-access-page__td {
  height: 40px;
  hyphens: auto;
}

.user-feature-access-page__search {
  max-height: 40px;
}

:deep(.table__search-th) {
  --th-vertical-padding: 4.5px;
}

.user-feature-access-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  height: 40px;
}

.user-feature-access-page__button {
  padding: 10.5px 13px;
}

.user-feature-access-page__empty {
  height: 40px;
  text-align: center;
}
</style>
