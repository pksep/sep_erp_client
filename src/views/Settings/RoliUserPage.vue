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
import { computed, watchEffect, reactive, ref, toRaw } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRolesStore } from '@/stores/roles';
import BasePage from '@/components/BasePage/BasePage.vue';
import AbilityAccordion from '@/components/RoliUser/AbilityAccordion.vue';
import { IAccess, IGroupAccess } from '@/stores/interfaces/roles/interface';

const authStore = useAuthStore();
const rolesStore = useRolesStore();
const state = reactive({
  selectModel: null,
  selectRole: null,
  loader: false,
  selectFieldItem: null,

  allRoles: computed(() => rolesStore.allRoles),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'roles', true)
  )
});
const currentAccesses = ref<Record<string, IGroupAccess>>();
const roles = ref<{ key: string; value: string }[]>([]);

const fetchRoles = async () => {
  state.loader = true;
  await rolesStore.fetchRoles();
  roles.value = state.allRoles.map(role => ({
    key: String(role.id),
    value: role.name
  }));
  state.loader = false;
};
const changeRole = () => {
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

const setAccess = (idx: number = 0) => {
  const assets = state.allRoles[idx].accesses;

  state.selectRole = { ...state.allRoles[idx], assets };
  currentAccesses.value = adaptAccessMassive(state.allRoles[idx].accesses);
};

const adaptAccessMassive = (
  accesses: Record<string, IGroupAccess>
): Record<string, IGroupAccess> => {
  const singles: Record<string, IAccess> = {};
  const groups: Record<string, IGroupAccess> = {};

  const clonesAccess = structuredClone(toRaw(accesses));

  for (const [key, value] of Object.entries(clonesAccess)) {
    const isHaveChildren = Object.keys(value.childrens ?? {}).length;

    if (!isHaveChildren) {
      singles[key] = value;
    } else {
      groups[key] = value;
    }
  }

  const others: IGroupAccess = {
    read: true,
    title: 'Остальное',
    changeYour: true,
    changeEverything: true,
    childrens: singles
  };

  return { others, ...groups };
};

const handleChange = (key: string, value: IGroupAccess) => {
  currentAccesses.value[key] = value;
};

const update = async () => {
  if (!state.selectRole) return 0;

  const payload = {
    id: state.selectRole.id,
    accesses: currentAccesses.value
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
