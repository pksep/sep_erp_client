<template>
  <BasePage
    class="roli-user-page"
    data-tour-id="RoliUserPage-Main"
    @unmount-support="startThisTour"
  >
    <template #title>Роли пользователей</template>
    <template #default>
      <div class="roli-user-page__content">
        <div class="roli-user-page__header">
          <YBaseFilter
            v-model="state.selectModel"
            class="roli-user-page__filter"
            title="Роль:"
            is-search
            :options="state.roles"
            @change="changeRole"
            data-tour-id="RoliUserPage-Filter-Rol-1"
          />
          <YButton
            class="roli-user-page__button"
            size="small"
            :disabled="!hasAcess"
            @click="update"
            data-tour-id="RoliUserPage-Button-Sohranit-1"
          >
            Сохранить
          </YButton>
        </div>
        <div class="roli-user-page__accordions">
          <template v-for="(accesses, idx) in state.currentAccesses" :key="idx">
            <AbilityAccordion
              :access="state.currentAccesses[idx]"
              :first-open="idx === 'others'"
              :isChangeAll="idx !== 'others'"
              @unmount-change="value => handleChange(idx, value)"
            />
          </template>
        </div>
        <ModalConfirm
          cancel-label="Отмена"
          confirm-label="Сохранить"
          :open="state.showDisableRolesWarning"
          @unmount-close="closeDisableRolesWarning"
          @unmount-confirm="confirmDisableRolesWarning"
        >
          <template #title>Предупреждение</template>
          <template #default>
            После сохранения роль потеряет доступ к управлению настроек и больше
            не сможет включить его обратно. Продолжить?
          </template>
        </ModalConfirm>
      </div>
      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { roliUserPageTour } from './roli-user-page.tour';
import { showMessage } from '@/utils';
import {
  computed,
  defineAsyncComponent,
  watchEffect,
  reactive,
  toRaw,
  getCurrentInstance,
  ComponentInternalInstance
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRolesStore } from '@/stores/roles';
import BasePage from '@/components/BasePage/BasePage.vue';
import AbilityAccordion from '@/components/RoliUser/AbilityAccordion.vue';
import {
  IAccess,
  IRole,
  TAccess,
  TDefaultAccess
} from '@/stores/interfaces/roles/interface';
import { TRoleCategory } from '@/views/Settings/interface';
const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);
const authStore = useAuthStore();
const rolesStore = useRolesStore();
const instance = getCurrentInstance();
const $tt = instance.appContext.config.globalProperties.$tt;
const allRoles = computed(() => rolesStore.allRoles);
const hasAcess = computed(() =>
  authStore.hasRoleAccess('settings', 'changeEverything', 'roles', true)
);
const state = reactive<{
  selectModel: number | null;
  selectRole: IRole | null;
  loader: boolean;
  instance: ComponentInternalInstance;
  roles: { key: string; value: string }[];
  categories: TRoleCategory;
  currentAccesses: TAccess | undefined;
  showDisableRolesWarning: boolean;
  pendingAccesses: TDefaultAccess | null;
}>({
  selectModel: null,
  selectRole: null,
  loader: false,
  categories: {
    others: {
      title: $tt('roles.title.others'),
      values: [
        'issue',
        'issueShipments',
        'raport',
        'complaint',
        'writeOff',
        'brak',
        'archive',
        'trash'
      ]
    },
    base: {
      title: $tt('roles.title.base'),
      values: [
        'baseFile',
        'toolsAndAccessories',
        'baseProduct',
        'baseMaterial',
        'baseTech',
        'baseEquipment'
      ]
    },
    production: {
      title: 'Производство',
      values: ['assembly', 'metalloworking']
    },
    settings: {
      title: $tt('roles.title.settings'),
      values: [
        'employees',
        'operations',
        'toolsAndAccessories',
        'equipment',
        'nonProductionEquipmentAndInventory',
        'timeTracking',
        'roles',
        'notifications',
        'positionEmployees',
        'normHours'
      ]
    },
    sclad: {
      title: $tt('roles.title.storage'),
      values: [
        'deficitProduction',
        'deficitDetal',
        'revision',
        'movement',
        'deficitMaterial',
        'orderingSuppliers',
        'orderedWay',
        'ordersShipped',
        'stockOrderMetalworking',
        'stockOrderAssembly',
        'averageConsumption',
        'receiptsWarehouseForSuppliersAndProduction',
        'warehouseConsumption',
        'relocation',
        'wasteStorage',
        'shippingTasks',
        'materialDeficitOnPlanMO',
        'materialDeficitOnPlanAssembly',
        'circleProfileCutting',
        'sheetCutting',
        'metalworkingPackage',
        'completionCbedPlan',
        'completionProductPlan',
        'completeSets'
      ]
    }
  },
  currentAccesses: undefined,
  instance: getCurrentInstance(),
  roles: [],
  showDisableRolesWarning: false,
  pendingAccesses: null
});
const fetchRoles = async (): Promise<void> => {
  state.loader = true;
  await rolesStore.fetchRoles();
  state.roles = allRoles.value.map(role => ({
    key: String(role.id),
    value: role.name
  }));
  state.loader = false;
};
const changeRole = (): void => {
  if (state.selectModel) {
    const index = allRoles.value.findIndex(
      roles => Number(state.selectModel) === roles.id
    );
    setAccess(index);
  } else {
    state.selectModel = allRoles.value[0].id;
    setAccess(0);
  }
};
const setAccess = (idx: number = 0): void => {
  state.selectRole = allRoles.value[idx];
  const accesses = allRoles.value[idx].accesses;
  state.currentAccesses = adaptAccessMassive(accesses);
};
/** * Устанавливаем отображение элемента согласно шаблону * @param {TAccess} accesses Доступы для модифицирования по шаблону */ const adaptAccessMassive =
  (accesses: TAccess): TAccess => {
    const groups: TAccess = {};
    const cloned = structuredClone(toRaw(accesses));
    for (const [key, value] of Object.entries(state.categories)) {
      if (cloned[key]) {
        groups[key] = {
          changeEverything: cloned[key].changeEverything,
          read: cloned[key].read,
          changeYour: cloned[key].changeYour,
          title: cloned[key].title,
          childrens: cloned[key].childrens || {}
        };
        if (cloned[key].childrens) {
          for (const chilrenKey of Object.keys(value.values)) {
            if (cloned[key].childrens[chilrenKey]) {
              groups[key].childrens[chilrenKey] =
                cloned[key].childrens[chilrenKey];
            }
          }
        }
      } else {
        groups[key] = {
          changeEverything: false,
          changeYour: false,
          read: false,
          title: value.title,
          childrens: {}
        };
        for (const subKey of Object.values(value.values)) {
          if (cloned[subKey]) {
            groups[key].childrens[subKey] = cloned[subKey];
            if (!groups[key].changeEverything)
              groups[key].changeEverything = cloned[subKey].changeEverything;
            if (!groups[key].changeYour)
              groups[key].changeYour = cloned[subKey].changeYour;
            if (!groups[key].read) groups[key].read = cloned[subKey].read;
          }
        }
      }
    }
    return groups;
  };
/** * Получем все права для целевого объект из ресурсного объекта * @param setAccessess * @param valueAccessess */ const getAccessByAccessess =
  <T extends TAccess>(setAccessess: T, valueAccessess: TAccess): T => {
    const accessess: TAccess = {};
    const originGroupChilrensKey: string[] = [];
    for (const key of Object.keys(setAccessess)) {
      if (valueAccessess[key]) originGroupChilrensKey.push(key);
    }
    for (const [key, value] of Object.entries(setAccessess)) {
      if (valueAccessess[key]) {
        accessess[key] = {
          changeYour: valueAccessess[key].changeYour,
          changeEverything: valueAccessess[key].changeEverything,
          read: valueAccessess[key].read,
          title: value.title,
          childrens: setAccessess[key].childrens ? {} : undefined
        };
        if (setAccessess[key].childrens) {
          for (const [childrenKey, chilrenValue] of Object.entries(
            value.childrens
          )) {
            if (valueAccessess[key].childrens[childrenKey]) {
              accessess[key].childrens[childrenKey] = {
                changeEverything:
                  valueAccessess[key].childrens[childrenKey].changeEverything,
                changeYour:
                  valueAccessess[key].childrens[childrenKey].changeYour,
                read: valueAccessess[key].childrens[childrenKey].read,
                title: chilrenValue.title
              };
            } else {
              accessess[key].childrens[childrenKey] = value;
            }
          }
        }
      } else {
        for (const [resourceKey, resourceValue] of Object.entries(
          valueAccessess
        )) {
          if (
            !originGroupChilrensKey.includes(resourceKey) &&
            resourceValue.childrens[key]
          ) {
            accessess[key] = {
              read: resourceValue.childrens[key].read,
              changeEverything: resourceValue.childrens[key].changeEverything,
              changeYour: resourceValue.childrens[key].changeYour,
              title: setAccessess[key].title
            };
          } else {
            if (!accessess[key]) accessess[key] = setAccessess[key];
          }
        }
      }
    }
    return accessess as T;
  };
/** * Получаем объект доступов согласно стандарту */ const getRequestAccessess =
  (): TDefaultAccess => {
    const currentRoleAccessess = structuredClone(
      toRaw(state.selectRole.accesses)
    );
    return getAccessByAccessess(currentRoleAccessess, state.currentAccesses);
  };
const handleChange = (key: string, value: IAccess): void => {
  state.currentAccesses[key] = value;
};
const closeDisableRolesWarning = (): void => {
  state.showDisableRolesWarning = false;
  state.pendingAccesses = null;
};
const shouldShowDisableRolesWarning = (
  currentAccesses: TAccess,
  nextAccesses: TAccess
): boolean => {
  const currentSettings = currentAccesses.settings;
  const nextSettings = nextAccesses.settings;
  const currentRolesAccess =
    currentSettings?.childrens?.roles || currentAccesses.roles;
  const nextRolesAccess = nextSettings?.childrens?.roles || nextAccesses.roles;
  const isSettingsReadDisabled =
    !!currentSettings?.read && nextSettings?.read === false;
  const isRolesReadDisabled =
    !!currentRolesAccess?.read && nextRolesAccess?.read === false;
  const isRolesChangeEverythingDisabled =
    !!currentRolesAccess?.changeEverything &&
    nextRolesAccess?.changeEverything === false;
  return (
    isSettingsReadDisabled ||
    isRolesReadDisabled ||
    isRolesChangeEverythingDisabled
  );
};
const saveAccesses = async (accesses: TDefaultAccess): Promise<void> => {
  if (!state.selectRole) return;
  const payload = { id: state.selectRole.id, accesses };
  const result = await rolesStore.fetchUpdateAccessesRole(payload);
  if (!result.success) {
    return showMessage(
      '',
      result.message || 'Неудалось обновить доступы для роли.',
      'e'
    );
  }
  await authStore.loadRoleAccesses();
  showMessage('', 'Роль успешно обновлена.', 's');
};
const confirmDisableRolesWarning = async (): Promise<void> => {
  const accesses = state.pendingAccesses;
  closeDisableRolesWarning();
  if (!accesses) return;
  await saveAccesses(accesses);
};
const update = async (): Promise<void> => {
  if (!state.selectRole) return;
  const accesses = getRequestAccessess();
  if (shouldShowDisableRolesWarning(state.selectRole.accesses, accesses)) {
    state.pendingAccesses = accesses;
    state.showDisableRolesWarning = true;
    return;
  }
  await saveAccesses(accesses);
};
watchEffect(async () => {
  state.loader = true;
  await fetchRoles();
  changeRole();
  state.loader = false;
});
const { startThisTour } = useTour('roli-user-page-tour', roliUserPageTour);
</script>
<style scoped>
.roli-user-page {
  --base-page-font-size: 16px;
}
.roli-user-page__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
.roli-user-page__header {
  display: flex;
  gap: 10px;
}
.roli-user-page__filter {
  --filter-padding: 11px 10px;
  --width: max-content;
  max-width: 237px;
}
.roli-user-page__button.button-yui-kit {
  height: 44px;
  padding: 12.5px 13px;
  border-radius: 10px;
}
.roli-user-page__accordions {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
<template>
  <BasePage class="roli-user-page">
    <template #title>Роли пользователей</template>
    <template #default>
      <div class="roli-user-page__content">
        <div class="roli-user-page__header">
          <YBaseFilter
            v-model="state.selectedRoleId"
            class="roli-user-page__filter"
            title="Роль:"
            is-search
            :options="state.roles"
            @change="loadSelectedRole"
          />
          <YButton
            class="roli-user-page__button"
            size="small"
            :aria-disabled="saveDisabled"
            :disabled="saveDisabled"
            :title="saveDisabledReason"
            @click="savePermissions"
          >
            Сохранить
          </YButton>
        </div>
        <div
          v-if="editingDisabledReason"
          class="roli-user-page__notice"
          role="status"
        >
          {{ editingDisabledReason }}
        </div>
        <div class="roli-user-page__groups">
          <PermissionGroup
            v-for="(group, index) in catalogGroups"
            :key="group.id"
            :disabled="editingDisabled"
            :disabled-reason="editingDisabledReason"
            :first-open="index === 0"
            :resources="group.resources"
            :selected-permission-ids="state.selectedPermissionIds"
            :title="group.title"
            @toggle-action-permissions="toggleActionPermissions"
            @toggle-permission="togglePermission"
          />
        </div>
        <div
          v-if="!state.loader && catalogGroups.length === 0"
          class="roli-user-page__empty"
        >
          Каталог разрешений пока не содержит доступных разделов.
        </div>
      </div>
      <Loader v-if="state.loader || state.saving" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';import PermissionGroup from '@/components/RoliUser/PermissionGroup.vue';import { usePermissionsStore } from '@/stores/permissions';import { useRolePermissionsStore } from '@/stores/role-permissions';import { useRolesStore } from '@/stores/roles';import {  IPermissionCatalogItem,  IRolePermissionsResponse} from '@/stores/interfaces/permissions/interface';import { showMessage } from '@/utils';import { IFlatPermissionResource } from '@/components/RoliUser/interface/interface';import {  IPermissionCatalogGroup,  IRolePermissionPageState} from '@/views/Settings/interface';import { computed, onBeforeUnmount, onMounted, reactive } from 'vue';defineOptions({  name: 'RoliUserPage'});const rolesStore = useRolesStore();const permissionsStore = usePermissionsStore();const rolePermissionsStore = useRolePermissionsStore();const state = reactive<IRolePermissionPageState>({  selectedRoleId: null,  roles: [],  selectedPermissionIds: [],  originalPermissionIds: [],  loader: false,  saving: false});const selectedRole = computed(  () => rolePermissionsStore.selectedRolePermissions);const canManageRoles = computed(() =>  permissionsStore.can('settings.roles', 'update'));const editingDisabled = computed(  () =>    !canManageRoles.value ||    Boolean(selectedRole.value?.isSystem) ||    state.loader ||    state.saving);const editingDisabledReason = computed(() => {  if (selectedRole.value?.isSystem) {    return 'Системная роль всегда имеет полный набор разрешений и доступна только для просмотра.';  }  if (!canManageRoles.value) return 'Недостаточно прав для изменения роли.';  if (state.loader || state.saving) return 'Дождитесь завершения операции.';  return '';});const hasChanges = computed(  () =>    normalizePermissionIds(state.selectedPermissionIds).join(',') !==    normalizePermissionIds(state.originalPermissionIds).join(','));const saveDisabled = computed(  () => editingDisabled.value || !selectedRole.value || !hasChanges.value);const saveDisabledReason = computed(() => {  if (editingDisabledReason.value) return editingDisabledReason.value;  if (!selectedRole.value) return 'Сначала выберите роль.';  if (!hasChanges.value) return 'Нет несохранённых изменений.';  return '';});const catalogGroups = computed<IPermissionCatalogGroup[]>(() =>  rolePermissionsStore.catalog    .filter(resource => resource.parent_id === null)    .sort(compareResources)    .map(group => ({      id: group.id,      title: group.title,      resources: flattenResources(group.id)    })));/** Сортирует ресурсы по порядку каталога и стабильному идентификатору. */const compareResources = (  left: IPermissionCatalogItem,  right: IPermissionCatalogItem): number => {  // Одинаковый sort_order разрешается стабильным первичным ключом.  return left.sort_order - right.sort_order || left.id - right.id;};/** Разворачивает дочерние ресурсы группы с сохранением уровня вложенности. */const flattenResources = (  parentId: number,  depth = 0): IFlatPermissionResource[] => {  // Прямые потомки сортируются так же, как на сервере.  const children = rolePermissionsStore.catalog    .filter(resource => resource.parent_id === parentId)    .sort(compareResources);  // Каждый потомок добавляется перед своей вложенной веткой.  return children.flatMap(resource => [    { resource, depth },    ...flattenResources(resource.id, depth + 1)  ]);};/** Нормализует идентификаторы разрешений для сохранения и сравнения. */const normalizePermissionIds = (permissionIds: number[]): number[] => {  // Дубликаты удаляются, а порядок становится детерминированным.  return [...new Set(permissionIds)].sort((left, right) => left - right);};/** Применяет серверный снимок роли к локальному состоянию формы. */const applyRolePermissions = (role: IRolePermissionsResponse): void => {  // Исходный и редактируемый массивы не должны разделять одну ссылку.  const permissionIds = normalizePermissionIds(role.permissionIds);  // Текущий набор используется переключателями.  state.selectedPermissionIds = [...permissionIds];  // Исходный набор используется для определения несохранённых изменений.  state.originalPermissionIds = [...permissionIds];};/** Загружает роли, каталог и первый снимок разрешений страницы. */const fetchPage = async (): Promise<void> => {  // Loader блокирует повторное редактирование во время начальной загрузки.  state.loader = true;  try {    // Независимые справочники загружаются параллельно.    await Promise.all([      rolesStore.fetchRoles(),      rolePermissionsStore.fetchCatalog()    ]);    // Фильтр использует существующий список ролей проекта.    state.roles = rolesStore.allRoles.map(role => ({      key: String(role.id),      value: role.name    }));    // По умолчанию выбирается первая доступная роль.    if (!state.selectedRoleId && rolesStore.allRoles.length > 0) {      state.selectedRoleId = rolesStore.allRoles[0].id;    }    // Снимок разрешений загружается только при наличии роли.    if (state.selectedRoleId) {      const role = await rolePermissionsStore.fetchRolePermissions(        Number(state.selectedRoleId)      );      // Серверная версия становится основой формы.      applyRolePermissions(role);    }  } catch (error) {    // Ошибка не оставляет пользователю ложное состояние успешно загруженной формы.    showMessage('', getErrorMessage(error), 'e');  } finally {    // Loader снимается при любом результате запроса.    state.loader = false;  }};/** Загружает разрешения роли после изменения фильтра. */const loadSelectedRole = async (): Promise<void> => {  // Пустой выбор очищает прежний снимок роли.  if (!state.selectedRoleId) {    rolePermissionsStore.clearSelectedRole();    state.selectedPermissionIds = [];    state.originalPermissionIds = [];    return;  }  // Во время смены роли переключатели недоступны.  state.loader = true;  try {    // Всегда запрашивается свежая permissionsVersion выбранной роли.    const role = await rolePermissionsStore.fetchRolePermissions(      Number(state.selectedRoleId)    );    // Несохранённое состояние предыдущей роли заменяется серверным снимком.    applyRolePermissions(role);  } catch (error) {    // Пользователь получает понятную ошибку без отправки устаревших данных.    showMessage('', getErrorMessage(error), 'e');  } finally {    // Форма снова доступна после завершения запроса.    state.loader = false;  }};/** Изменяет один permissionId в локальном полном наборе роли. */const togglePermission = (permissionId: number, enabled: boolean): void => {  // Программный вызов не обходит disabled-состояние страницы.  if (editingDisabled.value) return;  // Set гарантирует отсутствие дублей при многократном переключении.  const permissionIds = new Set(state.selectedPermissionIds);  // Включённое действие добавляется, отключённое удаляется.  if (enabled) permissionIds.add(permissionId);  else permissionIds.delete(permissionId);  // Реактивный массив заменяется нормализованным значением.  state.selectedPermissionIds = normalizePermissionIds([...permissionIds]);};/** Массово изменяет разрешения одного действия в выбранной категории. */const toggleActionPermissions = (  actionPermissionIds: number[],  enabled: boolean): void => {  // Массовое действие подчиняется тем же ограничениям, что и одиночный toggle.  if (editingDisabled.value) return;  const permissionIds = new Set(state.selectedPermissionIds);  actionPermissionIds.forEach(permissionId => {    if (enabled) permissionIds.add(permissionId);    else permissionIds.delete(permissionId);  });  state.selectedPermissionIds = normalizePermissionIds([...permissionIds]);};/** Сохраняет полный набор разрешений выбранной роли. */const savePermissions = async (): Promise<void> => {  // Disabled-кнопка не должна инициировать API-запрос даже программно.  if (saveDisabled.value) return;  // Отдельный флаг сохраняет loader поверх уже загруженной страницы.  state.saving = true;  try {    // Store отправляет текущую optimistic version выбранной роли.    const role = await rolePermissionsStore.saveRolePermissions(      state.selectedPermissionIds    );    // Новый серверный снимок сбрасывает признак несохранённых изменений.    applyRolePermissions(role);    // Эффективные права текущего пользователя обновляются после любой правки роли.    await permissionsStore.loadPermissions(true);    // Подтверждение показывается только после обновления локальных прав.    showMessage('', 'Разрешения роли успешно обновлены.', 's');  } catch (error) {    // Конфликт версии и другие серверные ошибки отображаются одинаково понятно.    showMessage('', getErrorMessage(error), 'e');    // После ошибки загружается актуальный снимок, чтобы исключить повтор устаревшего запроса.    await loadSelectedRole();  } finally {    // Кнопка разблокируется после сохранения либо восстановления снимка.    state.saving = false;  }};/** Возвращает безопасный текст ошибки сетевого запроса. */const getErrorMessage = (error: unknown): string => {  // Ошибки Reqi наследуют стандартный Error и содержат серверное сообщение.  if (error instanceof Error) return error.message;  // Для неизвестного значения используется нейтральное описание.  return 'Не удалось загрузить или сохранить разрешения роли.';};onMounted(fetchPage);onBeforeUnmount(() => {  // При уходе со страницы выбранная роль не должна влиять на следующее открытие.  rolePermissionsStore.clearSelectedRole();});
</script>
<style scoped>
.roli-user-page {
  --base-page-font-size: 16px;
}
.roli-user-page__content,
.roli-user-page__groups {
  display: flex;
  flex-direction: column;
}
.roli-user-page__content {
  gap: 15px;
}
.roli-user-page__groups {
  gap: 20px;
}
.roli-user-page__header {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}
.roli-user-page__filter {
  --filter-padding: 11px 10px;
  --width: max-content;
  max-width: 320px;
}
.roli-user-page__button.button-yui-kit {
  height: 44px;
  padding: 12.5px 13px;
  border-radius: 10px;
}
.roli-user-page__notice,
.roli-user-page__empty {
  padding: 14px 18px;
  border-radius: 8px;
  color: var(--gray-500);
  background: var(--surface-overlay);
}
@media (max-width: 720px) {
  .roli-user-page__header {
    align-items: stretch;
    flex-direction: column;
  }
  .roli-user-page__filter {
    max-width: 100%;
  }
}
</style>
