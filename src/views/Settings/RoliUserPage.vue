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
              v-model="currentAccesses[idx]"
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
import { computed, watchEffect, reactive, ref } from 'vue';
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

  for (const [key, value] of Object.entries(accesses)) {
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

const update = async () => {
  if (!state.selectRole) return 0;

  const payload = {
    id: state.selectRole.id,
    accesses: state.selectRole.accesses
  };
  const result = await rolesStore.fetchUpdateAccessesRole(payload);

  if (!result) {
    return showMessage('', 'Неудалось обновить доступы для роли.', 'e');
  }

  showMessage('', 'Роль успешно обновлена.', 's');
  fetchRoles();
};

watchEffect(async () => {
  state.loader = true;
  await fetchRoles();
  changeRole();
  state.loader = false;
});
</script>

<style scoped>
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
/* ////////////////////////////////// */
.cont-role-user__item-title {
  width: 300px;
}

.cont-role-user-child {
  margin: 15px 10px;
  border-radius: 4px;
  border: 1px solid #4e4e4e;
}

.cont-role-user__item-block {
  display: flex;
  align-items: flex-end;
  gap: 15px;
}

.cont-role-user__item-subblock {
  position: relative;
}

.span-role {
  font-size: 17px;
  font-weight: bold;
}

.role-select {
  text-align: center;
  padding: 5px;
  width: auto;
  border-radius: 5px;
  border: 1px solid #d3d3d3;
}

.cont-role-user__item {
  margin: 10px;
}

.cont-role-user {
  width: 90%;
  display: flex;
  flex-wrap: wrap;
  padding: 20px;
  justify-content: space-between;
}

.btn-add {
  margin-left: 100px;
  display: flex;
  justify-content: center;
  align-content: center;
  align-items: center;
  width: fit-content;
  padding-left: 20px;
  padding-right: 20px;
  margin-top: 0px;
}

.btn-add * {
  margin-left: 10px;
}

.header_block {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 700px;
}
</style>
