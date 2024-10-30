<template>
  <div>
    <!--
    <InformFolder
      :title="state.getTitleInform"
      :message="state.getMessageInform"
      :type="state.getTypeInform"
      :key="state.getKeyInform"
    />
      -->

    <div id="nav" v-if="state.renderApplication">
      <HeadersNav @exit="unAuth" />
      <MenuItem />
      <UserActionNotificationsVue />
      <YPushNotification
        ref="pushNotification"
        :messageType="state.getTypeInform"
        :messageField="{
          title: state.getTitleInform,
          description: state.getMessageInform
        }"
      />

      <div class="container">
        <YBreadCrumbs
          :items="routes"
          :key="routes.length"
          @click="routesSelect"
        />
        <Suspense>
          <template #default>
            <router-view />
          </template>
          <template #fallback>
            <Loader />
          </template>
        </Suspense>
        <Chat />
      </div>
    </div>
    <div v-if="!state.renderApplication">
      <Authorization />
    </div>
    <div class="garland_image"></div>
  </div>
</template>
<script setup lang="ts">
import '@/assets/style/style.css';
import HeadersNav from '@/UI/HeaderNav';
import * as DarkReader from 'darkreader';
import Chat from '@/components/Chat/Chat';
import MenuItem from '@/components/MenuLeft';
import Authorization from '@/views/Authorization';
import { computed, reactive, ref, watch } from 'vue';
import UserActionNotificationsVue from '@/UI/UserActionNotifications';
import { useAuthStore } from '@/stores/auth';
import { useGlobalStore } from '@/stores/global';
import { useRoute, useRouter } from 'vue-router';

const globalStore = useGlobalStore();
const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const routes = ref([
  {
    title: 'Главная',
    path: '/'
  }
]);

watch(
  route,
  () =>
    route.path !== '/' &&
    routes.value.splice(1, 1, {
      title: route.name,
      path: route.path
    })
);

const routesSelect = item => {
  routes.value = routes.value.slice(0, item.inx);
  router.push(item);
};

const state = reactive({
  renderApplication: computed(
    () => authStore.getAuth && route.path !== '/oidc'
  ),
  getTitleInform: computed(() => globalStore.getTitleInform),
  getMessageInform: computed(() => globalStore.getMessageInform),
  getTypeInform: computed(() => globalStore.getTypeInform),
  getKeyInform: computed(() => globalStore.getKeyInform)
});

const unAuth = () => authStore.unAuth();

if (localStorage.getItem('dark-mode')) {
  if (!DarkReader.isEnabled()) {
    DarkReader.enable({
      brightness: 90,
      contrast: 90,
      sepia: 0
    });
  }
} else {
  if (DarkReader.isEnabled()) DarkReader.disable();
}
</script>

<style src="@vueform/multiselect/themes/default.css"></style>

<style>
#app {
  font-family: 'Inter Variable', Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: subpixel-antialiased;
  left: 0;
  top: 0;
}

.btn-sub-group {
  display: flex;
  gap: 10px;
}
body {
  margin: 0px;
  background-color: #f8f9fd;
}

h3 {
  font-weight: unset;
  font-size: 21px;
}

.operation-block {
  display: flex;
  flex-wrap: wrap;
}

table {
  border: 1px solid #d3d3d3;
  border-collapse: collapse;
  font-size: 16px;
}

th {
  border: 1px solid #d3d3d3;
  padding: 6px !important;
}

td {
  border: 1px solid #d3d3d3;
  padding: 5px;
  white-space: pre-wrap;
}

.result-work {
  margin: 10px;
  border: 1px solid #d3d3d3;
  border-radius: 5px;
  padding: 20px;
  display: flex;
  align-items: center;
}

.result-work * {
  margin-left: 10px;
}

button {
  cursor: pointer;
  height: 25px;
  padding: 5px;
  border-radius: 5px;
  border: 1px solid #d3d3d3;
}

.calendar-input {
  width: 100px;
  height: 22px;
}

.input-periud {
  width: 40px;
  height: 22px;
}

a {
  text-decoration: none;
  color: #000 !important;
}

.width-350 {
  width: 350px;
}

.scrolls-type-490 {
  height: 490px !important;
}

.cont {
  float: left;
}

.block {
  border: 1px solid #d3d3d3;
  border-radius: 4px;
  padding: 8px;
}

input {
  border-radius: 5px;
  border: 1px solid #d3d3d3;
  padding: 5px;
  width: max-content;
}

.fullName-yui-kit {
  z-index: 10 !important;
}
</style>
