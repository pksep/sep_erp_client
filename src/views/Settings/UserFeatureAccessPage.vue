<template>
  <BasePage class="user-feature-access-page">
    <template #title>Доступ к Чату и AI</template>

    <template #default>
      <div class="user-feature-access-page__content">
        <p class="user-feature-access-page__description">
          Разрешения назначаются конкретным сотрудникам и не зависят от их роли.
          Доступ к AI не открывает чужие проекты на доске.
        </p>

        <div class="user-feature-access-page__toolbar">
          <input
            v-model="search"
            class="user-feature-access-page__search"
            data-testid="UserFeatureAccess-Search"
            placeholder="Поиск по ФИО или табельному номеру"
            type="search"
          />

          <div class="user-feature-access-page__bulk-actions">
            <YButton
              size="small"
              :disabled="bulkActionsDisabled"
              @click="applyFeatureToSelected('chat.ai', true)"
            >
              Разрешить AI
            </YButton>
            <YButton
              size="small"
              type="secondary"
              :disabled="bulkActionsDisabled"
              @click="applyFeatureToSelected('chat.ai', false)"
            >
              Запретить AI
            </YButton>
            <YButton
              size="small"
              :disabled="bulkActionsDisabled"
              @click="applyFeatureToSelected('chat.clients', true)"
            >
              Разрешить клиентов
            </YButton>
            <YButton
              size="small"
              type="secondary"
              :disabled="bulkActionsDisabled"
              @click="applyFeatureToSelected('chat.clients', false)"
            >
              Запретить клиентов
            </YButton>
          </div>

          <YButton size="small" :disabled="saveDisabled" @click="saveChanges">
            Сохранить
          </YButton>
        </div>

        <div
          v-if="!canEdit"
          class="user-feature-access-page__notice"
          role="status"
        >
          У вас есть право просмотра, но нет права изменять доступы.
        </div>

        <YTable class="user-feature-access-page__table table-yui-kit">
          <template #colspan>
            <col style="width: 56px" />
            <col style="width: 160px" />
            <col />
            <col style="width: 180px" />
            <col style="width: 220px" />
          </template>

          <template #head>
            <YHeadTableRow class="table-yui-kit__tr">
              <YTableTh class="table-yui-kit__th colored">
                <YCheckbox
                  size="small"
                  :disabled="!canEdit || filteredUsers.length === 0"
                  :model-value="allFilteredSelected"
                  @update:model-value="toggleAllFiltered"
                />
              </YTableTh>
              <YTableTh class="table-yui-kit__th colored">
                Табельный номер
              </YTableTh>
              <YTableTh class="table-yui-kit__th colored">Сотрудник</YTableTh>
              <YTableTh class="table-yui-kit__th colored">
                AI-ассистент
              </YTableTh>
              <YTableTh class="table-yui-kit__th colored">
                Работа с клиентами
              </YTableTh>
            </YHeadTableRow>
          </template>

          <template #body>
            <YTableRow
              v-for="user in filteredUsers"
              :key="user.userId"
              class="table-yui-kit__tr"
            >
              <YTableTd class="table-yui-kit__td">
                <YCheckbox
                  size="small"
                  :disabled="!canEdit"
                  :model-value="selectedUserIds.has(user.userId)"
                  @update:model-value="toggleUserSelection(user.userId)"
                />
              </YTableTd>
              <YTableTd class="table-yui-kit__td">{{ user.tabel }}</YTableTd>
              <YTableTd class="table-yui-kit__td">{{ user.initial }}</YTableTd>
              <YTableTd class="table-yui-kit__td">
                <YCheckbox
                  size="small"
                  :disabled="!canEdit"
                  :model-value="hasFeature(user, 'chat.ai')"
                  @update:model-value="toggleFeature(user.userId, 'chat.ai')"
                />
              </YTableTd>
              <YTableTd class="table-yui-kit__td">
                <YCheckbox
                  size="small"
                  :disabled="!canEdit"
                  :model-value="hasFeature(user, 'chat.clients')"
                  @update:model-value="
                    toggleFeature(user.userId, 'chat.clients')
                  "
                />
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>

        <p
          v-if="!loading && filteredUsers.length === 0"
          class="user-feature-access-page__empty"
        >
          Сотрудники не найдены.
        </p>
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
import { showMessage } from '@/utils';
import { computed, onMounted, ref } from 'vue';

defineOptions({ name: 'UserFeatureAccessPage' });

const authorizationApi = useAuthorizationApi();
const permissionsStore = usePermissionsStore();
const snapshot = ref<IUserFeatureAccessSnapshot>({ revision: 0, users: [] });
const initialFeatures = ref(new Map<number, Set<TUserFeatureAccess>>());
const selectedUserIds = ref(new Set<number>());
const search = ref('');
const loading = ref(false);
const saving = ref(false);

/** Разрешает редактирование только пользователю с отдельным правом update. */
const canEdit = computed<boolean>(() =>
  permissionsStore.can('settings.chat-access', 'update')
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

/** Определяет состояние общего флажка для видимых строк. */
const allFilteredSelected = computed<boolean>(() =>
  Boolean(
    filteredUsers.value.length &&
      filteredUsers.value.every(user => selectedUserIds.value.has(user.userId))
  )
);

/** Вычисляет минимальный набор изменений относительно серверного снимка. */
const pendingChanges = computed<IUserFeatureAccessChange[]>(() => {
  const changes: IUserFeatureAccessChange[] = [];

  for (const user of snapshot.value.users) {
    const previous = initialFeatures.value.get(user.userId) ?? new Set();

    for (const feature of ['chat.ai', 'chat.clients'] as const) {
      const allowed = user.features.includes(feature);
      if (previous.has(feature) !== allowed) {
        changes.push({ userId: user.userId, feature, allowed });
      }
    }
  }

  return changes;
});

/** Блокирует массовые действия без выбранных строк или права update. */
const bulkActionsDisabled = computed<boolean>(
  () => !canEdit.value || selectedUserIds.value.size === 0 || saving.value
);

/** Блокирует сохранение, пока фактических изменений нет. */
const saveDisabled = computed<boolean>(
  () =>
    !canEdit.value ||
    pendingChanges.value.length === 0 ||
    loading.value ||
    saving.value
);

/** Запоминает серверный снимок как новую базовую версию формы. */
const applySnapshot = (next: IUserFeatureAccessSnapshot): void => {
  snapshot.value = {
    revision: next.revision,
    users: next.users.map(user => ({ ...user, features: [...user.features] }))
  };
  initialFeatures.value = new Map(
    next.users.map(user => [user.userId, new Set(user.features)])
  );
  selectedUserIds.value = new Set();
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

/** Проверяет выбранный флаг у строки сотрудника. */
const hasFeature = (
  user: IUserFeatureAccessUser,
  feature: TUserFeatureAccess
): boolean => user.features.includes(feature);

/** Меняет один флаг без сохранения на сервер до нажатия общей кнопки. */
const setFeature = (
  userId: number,
  feature: TUserFeatureAccess,
  allowed: boolean
): void => {
  const user = snapshot.value.users.find(item => item.userId === userId);
  if (!user) return;

  // В строке хранится только два разрешённых стабильных кода разделов.
  const features = new Set(user.features);
  if (allowed) features.add(feature);
  else features.delete(feature);
  user.features = [...features];
};

/** Переключает персональный флаг одной строки. */
const toggleFeature = (userId: number, feature: TUserFeatureAccess): void => {
  const user = snapshot.value.users.find(item => item.userId === userId);
  if (!user) return;

  setFeature(userId, feature, !hasFeature(user, feature));
};

/** Добавляет или удаляет сотрудника из набора массовой операции. */
const toggleUserSelection = (userId: number): void => {
  const next = new Set(selectedUserIds.value);
  if (next.has(userId)) next.delete(userId);
  else next.add(userId);
  selectedUserIds.value = next;
};

/** Выбирает или снимает все строки, которые видны после поиска. */
const toggleAllFiltered = (selected: boolean): void => {
  const next = new Set(selectedUserIds.value);

  for (const user of filteredUsers.value) {
    if (selected) next.add(user.userId);
    else next.delete(user.userId);
  }

  selectedUserIds.value = next;
};

/** Применяет один флаг ко всем явно выбранным сотрудникам. */
const applyFeatureToSelected = (
  feature: TUserFeatureAccess,
  allowed: boolean
): void => {
  for (const userId of selectedUserIds.value) {
    setFeature(userId, feature, allowed);
  }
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
  gap: 16px;
  padding-right: 70px;
}

.user-feature-access-page__description {
  margin: 0;
  color: var(--text-secondary, #667085);
}

.user-feature-access-page__toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.user-feature-access-page__search {
  min-width: 320px;
  min-height: 36px;
  padding: 8px 12px;
  border: 1px solid var(--border-color, #d0d5dd);
  border-radius: 8px;
  font: inherit;
}

.user-feature-access-page__bulk-actions {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 8px;
}

.user-feature-access-page__notice {
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--background-warning, #fff7e6);
}

.user-feature-access-page__table {
  min-width: 760px;
}

.user-feature-access-page__empty {
  margin: 24px 0;
  text-align: center;
}

@media (max-width: 900px) {
  .user-feature-access-page__content {
    padding-right: 0;
    overflow-x: auto;
  }

  .user-feature-access-page__search {
    min-width: 100%;
  }
}
</style>
