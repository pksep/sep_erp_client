<template>
  <div>
    <h3>12. Роли пользователей</h3>
    <div class="header_block">
      <div>
        <span class="span-role">Роль: </span>

        <select
          name="sel"
          v-model="selectModel"
          @change="e => changeRole(e.target.value)"
          class="role-select"
        >
          <option v-for="role in allRoles" :key="role" :value="role.id">
            {{ role.description }}
          </option>
        </select>
      </div>

      <div>
        <button
          class="btn-add btn"
          @click="update"
          v-if="hasAcess && selectRole"
        >
          Обновить
          <unicon name="history" fill="black" width="22" />
        </button>
      </div>
    </div>
    <div class="cont-role-user" v-if="selectRole">
      <div
        class="cont-role-user__item"
        v-for="(item, inx) of selectRole.accesses"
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

        <div class="cont-role-user cont-role-user-child" v-if="item?.childrens">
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

    <Loader v-if="loader" />
  </div>
</template>

<script setup>
import { showMessage } from '@/js/';
import { ref, computed, watchEffect } from 'vue';
import Checkbox from '@/UI/Checkbox.vue';
import { random } from 'lodash';
import { useStore } from 'vuex';

const store = useStore();
const selectModel = ref(null);
const selectRole = ref(null);
const loader = ref(false);
const assetsList = ref([]);
const selectFieldItem = ref(null);

const allRoles = computed(() => store.getters['allRoles']);
const hasAcess = computed(() =>
  store.getters['hasRoleAcess']('settings', 'changeEverything', 'roles', true)
);

const fetchRoles = async () => {
  loader.value = true;
  await store.dispatch('fetchRoles');
  changeRole(allRoles.value[0]?.id);
  loader.value = false;
};

const fetchUpdateAccessesRole = async payload => {
  return await store.dispatch('fetchUpdateAccessesRole', payload);
};

const unmountUpdateAccess = ({ changes, item }) => {
  if (!Object.hasOwn(item, selectFieldItem.value)) return;

  item[selectFieldItem.value] = changes;

  for (const inx in item.childrens || []) {
    const child = item.childrens[inx];
    if (Object.hasOwn(child, selectFieldItem.value)) {
      child[selectFieldItem.value] = changes;
    }
  }
};

const setAccessField = field => {
  selectFieldItem.value = field;
};

const changeRole = roleId => {
  for (const role of allRoles.value) {
    if (role.id == roleId) {
      selectModel.value = role.id;
      const assets = role.accesses;
      selectRole.value = { ...role, assets };
      break;
    }
  }
};

const update = async () => {
  if (!selectRole.value) return 0;

  const result = await fetchUpdateAccessesRole({
    id: selectRole.value.id,
    accesses: selectRole.value.accesses
  });

  if (!result) {
    return showMessage('', 'Неудалось обновить доступы для роли.', 'e');
  }

  window.location.reload();
  showMessage('', 'Роль успешно обновлена.', 's');
};

watchEffect(async () => {
  loader.value = true;
  await fetchRoles();
  loader.value = false;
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
