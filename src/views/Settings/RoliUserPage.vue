<template>
  <div data-testid="RoliUserPage-MainContainer">
    <h3 data-testid="RoliUserPage-title">12. Роли пользователей</h3>
    <div class="header_block" data-testid="RoliUser-HeaderBlock">
      <div data-testid="RoliUser-Header-RoleTitle">
        <span class="span-role" data-testid="RoliUser-Title">Роль: </span>

        <select
          name="sel"
          data-testid="RoliUserPage-RoleSelect"
          v-model="state.selectModel"
          @change="e => changeRole((e.target as HTMLInputElement).value)"
          class="role-select"
        >
          <option
            v-for="role in state.allRoles"
            :key="role"
            :value="role.id"
            :data-testid="`RoliUserPage-RoleSelect-Option${role.id}`"
          >
            {{ role.name }}
          </option>
        </select>
      </div>

      <div data-testid="RoliUserPage-UpdateButton-Root">
        <button
          class="btn-add btn"
          data-testid="RoliUserPage-Update-Button"
          @click="update"
          v-if="state.hasAcess && state.selectRole"
        >
          Обновить
          <unicon
            name="history"
            fill="black"
            width="22"
            data-testid="RoliUserPage-UpdateButton-Icon"
          />
        </button>
      </div>
    </div>
    <div
      class="cont-role-user"
      v-if="state.selectRole"
      data-testid="RoliUserPage-RoleUser-Root"
    >
      <div
        class="cont-role-user__item"
        v-for="(item, inx) of state.selectRole.accesses"
        :key="inx"
        :data-testid="`RoliUserPage-Access-Item${item.id}`"
      >
        <h3
          class="cont-role-user__item-title"
          data-testid="RoliUserPage-AccessItem-Title"
        >
          {{ item?.title }}
        </h3>
        <div
          class="cont-role-user__item-block"
          data-testid="RoliUserPage-RoleUser-Block"
        >
          <div
            class="cont-role-user__item-subblock"
            data-testid="RoliUserPage-SubBlock-Read"
          >
            <p data-testid="RoliUserPage-SubBlock-ReadTitle">Читать</p>
            <Checkbox
              data-testid="RoliUserPage-Checkbox-Read"
              @click="setAccessField('read')"
              :defaultValue="item.read"
              @unmount="unmountUpdateAccess"
              :item="item"
              :key="item.read"
            />
          </div>
          <div
            class="cont-role-user__item-subblock"
            data-testid="RoliUserPage-Checkbox-ReadChangeAll"
          >
            <p data-testid="RoliUserPage-ReadChangeAll-Paragraph">
              Изменять все
            </p>

            <Checkbox
              data-testid="RoliUserPage-Checkbox-changeEverything"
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
          data-testid="RoliUserPage-Checkbox-UserChild"
        >
          <div
            class="cont-role-user__item-children"
            v-for="(childrenItem, inx) of item.childrens"
            :key="inx"
            :data-testid="`RoliUserPage-UserTime-Children${childrenItem.id}`"
          >
            >
            <h3
              class="cont-role-user__item-title"
              data-testid="RoliUserPage-ChildrenItem-Title"
            >
              {{ childrenItem.title }}
            </h3>
            <div
              class="cont-role-user__item-block"
              data-testid="RoliUserPage-ChildrenItemBlock-Block"
            >
              <div
                class="cont-role-user__item-subblock"
                data-testid="RoliUserPage-ChildrenItemBlock-SubBlock"
              >
                <p data-testid="RoliUserPage-ChildrenItemBlock-Read">Читать</p>
                <Checkbox
                  @click="setAccessField('read')"
                  :defaultValue="childrenItem.read"
                  @unmount="unmountUpdateAccess"
                  :item="item"
                  :key="childrenItem.read"
                />
              </div>
              <div
                class="cont-role-user__item-subblock"
                data-testid="RoliUserPage-ChildrenItemBlock-ReadSubBlock"
              >
                <p data-testid="RoliUserPage-ReadSubBlock-Paragraph">
                  Изменять все
                </p>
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

    <Loader v-if="state.loader" data-testid="RoliUserPage-Loader" />
  </div>
</template>

<script setup lang="ts">
import { showMessage } from '@/utils';
import Checkbox from '@/UI/Checkbox';
import { computed, watchEffect, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRolesStore } from '@/stores/roles';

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
      break;
    }
  }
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
