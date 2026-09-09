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

/**
 * Устанавливаем отображение элемента согласно шаблону
 * @param {TAccess} accesses Доступы для модифицирования по шаблону
 */
const adaptAccessMassive = (accesses: TAccess): TAccess => {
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

/**
 * Получем все права для целевого объект из ресурсного объекта
 * @param setAccessess
 * @param valueAccessess
 */
const getAccessByAccessess = <T extends TAccess>(
  setAccessess: T,
  valueAccessess: TAccess
): T => {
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
              changeYour: valueAccessess[key].childrens[childrenKey].changeYour,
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

/**
 * Получаем объект доступов согласно стандарту
 */
const getRequestAccessess = (): TDefaultAccess => {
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

  const payload = {
    id: state.selectRole.id,
    accesses
  };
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
