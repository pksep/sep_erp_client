<template>
  <BasePage class="roli-user-page">
    <template #title>Роли пользователей</template>

    <template #default>
      <div class="roli-user-page__content">
        <div class="roli-user-page__header">
          <YBaseFilter
            class="roli-user-page__filter"
            title="Роль:"
            :options="roles"
            v-model="state.selectModel"
            @change="changeRole"
          />
          <YButton
            :disabled="!state.hasAcess"
            class="roli-user-page__button small"
            @click="update"
          >
            Обновить
          </YButton>
        </div>

        <div class="roli-user-page__accordions">
          <template v-for="(accesses, idx) in currentAccesses" :key="idx">
            <AbilityAccordion
              :first-open="idx === 'others'"
              :isChangeAll="idx !== 'others'"
              :access="currentAccesses[idx]"
              @unmount-change="value => handleChange(idx, value)"
            />
          </template>
        </div>
      </div>

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { showMessage } from '@/utils';
import {
  computed,
  watchEffect,
  reactive,
  ref,
  toRaw,
  ComputedRef,
  getCurrentInstance
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRolesStore } from '@/stores/roles';
import BasePage from '@/components/BasePage/BasePage.vue';
import AbilityAccordion from '@/components/RoliUser/AbilityAccordion.vue';
import {
  IAccess,
  IRole,
  TAccess,
  TAccesseWithOutChildrens,
  TDefaultAccess
} from '@/stores/interfaces/roles/interface';
import { TRoleCategory } from '@/views/Settings/interface';

const authStore = useAuthStore();
const rolesStore = useRolesStore();
const state = reactive<{
  selectModel: number | null;
  selectRole: IRole | null;
  loader: boolean;
  allRoles: ComputedRef<IRole[]>;
  hasAcess: ComputedRef<boolean>;
}>({
  selectModel: null,
  selectRole: null,
  loader: false,

  allRoles: computed(() => rolesStore.allRoles),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'roles', true)
  )
});
const instance = getCurrentInstance();
const $tt = instance.appContext.config.globalProperties.$tt;
const currentAccesses = ref<TAccess>();
const roles = ref<{ key: string; value: string }[]>([]);
const categories: TRoleCategory = {
  others: {
    title: $tt('roles.title.others'),
    values: [
      'issue',
      'issueShipments',
      'raport',
      'Рекламация',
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
      'baseDetal',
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
};

const fetchRoles = async (): Promise<void> => {
  state.loader = true;
  await rolesStore.fetchRoles();
  roles.value = state.allRoles.map(role => ({
    key: String(role.id),
    value: role.name
  }));
  state.loader = false;
};
const changeRole = (): void => {
  if (state.selectModel) {
    const index = state.allRoles.findIndex(
      roles => Number(state.selectModel) === roles.id
    );

    setAccess(index);
  } else {
    state.selectModel = state.allRoles[0].id;
    setAccess(0);
  }
};

const setAccess = (idx: number = 0): void => {
  state.selectRole = state.allRoles[idx];

  const accesses = state.allRoles[idx].accesses;

  currentAccesses.value = adaptAccessMassive(accesses);
};

/**
 * Устанавливаем отображение элемента согласно шаблону
 * @param {TAccess} accesses Доступы для модифицирования по шаблону
 */
const adaptAccessMassive = (accesses: TAccess): TAccess => {
  const groups: TAccess = {};

  const cloned = structuredClone(toRaw(accesses));
  const flatAccessess = getFlatAccess(cloned);

  for (const [key, value] of Object.entries(categories)) {
    if (flatAccessess[key]) {
      groups[key] = {
        read: flatAccessess[key].read,
        title: value.title,
        changeEverything: flatAccessess[key].changeEverything,
        changeYour: flatAccessess[key].changeYour,
        childrens: {}
      };
    } else {
      groups[key] = {
        title: value.title,
        read: false,
        changeYour: false,
        changeEverything: false,
        childrens: {}
      };
    }

    for (const subKey of value.values) {
      if (flatAccessess[subKey]) {
        groups[key].childrens[subKey] = flatAccessess[subKey];
        if (!groups[key].read) groups[key].read = flatAccessess[subKey].read;
        if (!groups[key].changeEverything)
          groups[key].changeEverything = flatAccessess[subKey].changeEverything;
        if (!groups[key].changeYour)
          groups[key].changeYour = flatAccessess[subKey].changeYour;
      }
    }
  }

  return groups;
};

/**
 * Получаем все доступы в виде плоского объекта (без вложенностей)
 * @param {TAccess} accesses
 * @returns {TAccesseWithOutChildrens}
 */
const getFlatAccess = (accesses: TAccess): TAccesseWithOutChildrens => {
  let result: TAccesseWithOutChildrens = {};

  for (const [key, value] of Object.entries(accesses)) {
    result[key] = {
      changeEverything: value.changeEverything,
      changeYour: value.changeYour,
      read: value.read,
      title: value.title
    };

    if (value.childrens && Object.keys(value.childrens).length) {
      result = { ...result, ...getFlatAccess(value.childrens) };
    }
  }

  return result;
};

/**
 * Получем все права для целевого объект из ресурсного объекта
 * @param setAccessess
 * @param valueAccessess
 */
const getAccessByAccessess = <T extends TAccess>(
  setAccessess: T,
  valueAccessess: TAccesseWithOutChildrens
): T => {
  const accessess: TAccess = {};

  for (const [key, value] of Object.entries(setAccessess)) {
    if (valueAccessess[key]) {
      accessess[key] = valueAccessess[key];
    } else {
      accessess[key] = value;
    }

    if (value.childrens && Object.keys(value.childrens).length) {
      accessess[key].childrens = getAccessByAccessess(
        value.childrens,
        valueAccessess
      );
    }
  }

  return accessess as T;
};

/**
 * Получаем объект доступов согласно стандарту
 */
const getRequestAccessess = (): TDefaultAccess => {
  const flatAccessess = getFlatAccess(currentAccesses.value);

  const currentRoleAccessess = structuredClone(
    toRaw(state.selectRole.accesses)
  );

  return getAccessByAccessess(currentRoleAccessess, flatAccessess);
};

const handleChange = (key: string, value: IAccess) => {
  currentAccesses.value[key] = value;
};

const update = async (): Promise<void> => {
  if (!state.selectRole) return;

  const payload = {
    id: state.selectRole.id,
    accesses: getRequestAccessess()
  };
  const result = await rolesStore.fetchUpdateAccessesRole(payload);

  if (!result) {
    return showMessage('', 'Неудалось обновить доступы для роли.', 'e');
  }

  showMessage('', 'Роль успешно обновлена.', 's');
  await fetchRoles();
};

watchEffect(async () => {
  state.loader = true;
  await fetchRoles();
  changeRole();
  state.loader = false;
});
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
  padding: 12.5px 13px;
  border-radius: 10px;
}

.roli-user-page__accordions {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
