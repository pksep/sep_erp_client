<template>
  <BasePage class="roli-user-page">
    <template #title>12. Роли пользователей</template>

    <template #default>
      <div class="roli-user-page__content">
        <div class="roli-user-page__header">input</div>
        <YButton :disabled="true">Обновить</YButton>
      </div>

      <div class="roli-user-page__accordions">
        <AbilityAccordion
          v-for="(accesses, idx) in currentAccesses"
          :key="idx"
          v-model="currentAccesses[idx]"
        />
      </div>
      <div class="header_block">
        <div>
          <span class="span-role">Роль: </span>

          <select
            name="sel"
            v-model="state.selectModel"
            @change="e => changeRole((e.target as HTMLInputElement).value)"
            class="role-select"
          >
            <option v-for="role in state.allRoles" :key="role" :value="role.id">
              {{ role.name }}
            </option>
          </select>
        </div>

        <div>
          <button
            class="btn-add btn"
            @click="update"
            v-if="state.hasAcess && state.selectRole"
          >
            Обновить
            <unicon name="history" fill="black" width="22" />
          </button>
        </div>
      </div>
      <div class="cont-role-user" v-if="state.selectRole">
        <div
          class="cont-role-user__item"
          v-for="(item, inx) of state.selectRole.accesses"
          :key="inx"
        >
          <h3 class="cont-role-user__item-title">
            {{ item?.title }}
          </h3>
          <div class="cont-role-user__item-block">
            <div class="cont-role-user__item-subblock">
              <p>Читать</p>
              <Checkbox
                @click="setAccessField('read')"
                :defaultValue="item.read"
                @unmount="unmountUpdateAccess"
                :item="item"
                :key="item.read"
              />
            </div>
            <div class="cont-role-user__item-subblock">
              <p>Изменять все</p>

              <Checkbox
                @click="setAccessField('changeEverything')"
                :defaultValue="item.changeEverything"
                @unmount="unmountUpdateAccess"
                :item="item"
                :key="item.changeEverything"
              />
            </div>
          </div>

          <div
            class="cont-role-user cont-role-user-child"
            v-if="item?.childrens"
          >
            <div
              class="cont-role-user__item-children"
              v-for="(childrenItem, inx) of item.childrens"
              :key="inx"
            >
              <h3 class="cont-role-user__item-title">
                {{ childrenItem.title }}
              </h3>
              <div class="cont-role-user__item-block">
                <div class="cont-role-user__item-subblock">
                  <p>Читать</p>
                  <Checkbox
                    @click="setAccessField('read')"
                    :defaultValue="childrenItem.read"
                    @unmount="unmountUpdateAccess"
                    :item="item"
                    :key="childrenItem.read"
                  />
                </div>
                <div class="cont-role-user__item-subblock">
                  <p>Изменять все</p>
                  <Checkbox
                    @click="setAccessField('changeEverything')"
                    :defaultValue="childrenItem.changeEverything"
                    @unmount="unmountUpdateAccess"
                    :item="item"
                    :key="childrenItem.changeEverything"
                  />
                </div>
              </div>
            </div>
          </div>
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

const fetchRoles = async () => {
  state.loader = true;
  await rolesStore.fetchRoles();
  changeRole(state.allRoles[0]?.id);
  state.loader = false;
};

const unmountUpdateAccess = ({ changes, item }) => {
  if (!Object.hasOwn(item, state.selectFieldItem)) return;

  item[state.selectFieldItem] = changes;

  for (const inx in item.childrens || []) {
    const child = item.childrens[inx];
    if (Object.hasOwn(child, state.selectFieldItem)) {
      child[state.selectFieldItem] = changes;
    }
  }
};

const setAccessField = field => {
  state.selectFieldItem = field;
};

const changeRole = roleId => {
  for (const role of state.allRoles) {
    if (role.id == roleId) {
      state.selectModel = role.id;
      const assets = role.accesses;
      state.selectRole = { ...role, assets };
      currentAccesses.value = adaptAccessMassive(role.accesses);

      console.log(adaptAccessMassive(role.accesses));
      break;
    }
  }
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
  const result = await await rolesStore.fetchUpdateAccessesRole(payload);

  if (!result) {
    return showMessage('', 'Неудалось обновить доступы для роли.', 'e');
  }

  showMessage('', 'Роль успешно обновлена.', 's');
  window.location.reload();
};

watchEffect(async () => {
  state.loader = true;
  await fetchRoles();
  state.loader = false;
});
</script>

<style scoped>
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
