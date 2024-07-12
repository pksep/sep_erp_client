<template>
  <div>
    <img
      v-if="!state.is_prod"
      src="@/assets/img/test_server.png"
      alt="TEST SERVER!!!"
      class="test_server_logo"
    />
    <InformFolder
      :title="state.getTitleInform"
      :message="state.getMessageInform"
      :type="state.getTypeInform"
      :key="state.getKeyInform"
    />

    <div id="nav" v-if="state.renderApplication">
      <HeadersNav @exit="unAuth" />
      <MenuItem />

      <UserActionNotificationsVue />

      <div class="container base-color">
        <NavigationPanel />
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
<script setup>
import '@/assets/style/style.css';
import PATH_TO_SERVER from '@/js/path';
import HeadersNav from '@/UI/HeaderNav';
import * as DarkReader from 'darkreader';
import Chat from '@/components/Chat/Chat';
import MenuItem from '@/components/MenuLeft';
import Authorization from '@/views/Authorization';
import { computed, reactive } from 'vue';
import NavigationPanel from '@/components/NavigationPanel';
import UserActionNotificationsVue from './UI/UserActionNotifications';
import { useAuthStore } from '@/stores/auth.ts';
import { useGlobalStore } from '@/stores/global.ts';
import { useRoute } from 'vue-router';

const globalStore = useGlobalStore();
const authStore = useAuthStore();
const route = useRoute();

const state = reactive({
  renderApplication: computed(
    () => authStore.getAuth && route.path !== '/oidc'
  ),
  getTitleInform: computed(() => globalStore.getTitleInform),
  getMessageInform: computed(() => globalStore.getMessageInform),
  getTypeInform: computed(() => globalStore.getTypeInform),
  getKeyInform: computed(() => globalStore.getKeyInform),

  is_prod: PATH_TO_SERVER === 'http://server.npoamotiv.ru/'
});

const unAuth = () => authStore.unAuth();

if (localStorage.getItem('dark-mode') == 'true') {
  if (!DarkReader.isEnabled()) {
    DarkReader.setFetchMethod(window.fetch);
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
<style lang="scss">
.base-color {
  position: relative;

  &:before {
    width: 100%;
    height: 4px;
    background-color: rgba(0, 0, 0, 0.5);
    filter: blur(10px);
    content: '';
    position: fixed;
    top: 60px;
    left: 0;
    display: block;
  }

  &.container {
    margin-top: 67px;
    padding-left: 20px;
  }
}

#app {
  font-family: $PRIMARY-FONT, 'Arial', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: subpixel-antialiased;
  left: 0;
  top: 0;
  max-width: $desktop-fullHD;
  margin: 0 auto;
}

#nav {
  display: flex;
}

.btn-sub-group {
  display: flex;
  gap: 10px;
}

body {
  margin: 0;
  font-family: $PRIMARY-FONT;
  font-weight: 400;
  color: $GREY-1D2433;
  font-size: 14px;
  line-height: 17px;
}

h3 {
  font-size: 18px;
  line-height: 21px;
  font-weight: 400;
  margin: 0;
}

.operation-block {
  display: flex;
  flex-wrap: wrap;
}

table {
  border: 1px solid #d3d3d3;
  border-collapse: collapse;
  margin-top: 10px;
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
</style>
