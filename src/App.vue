<template>
  <div>
    <img
      v-if="!is_prod"
      src="@/assets/img/test_server.png"
      alt="TEST SERVER!!!"
      class="test_server_logo"
    />
    <InformFolder
      :title="getTitleInform"
      :message="getMessageInform"
      :type="getTypeInform"
      :key="getKeyInform"
    />

    <div id="nav" v-if="getAuth">
      <HeadersNav @exit="unAuth" />
      <MenuItem />
      <NavigationPanel />

      <UserActionNotificationsVue />

      <div class="container">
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
    <div v-if="!getAuth">
      <Authorization />
    </div>
    <div class="garland_image"></div>
  </div>
</template>
<script>
import '@/assets/style/style.css';
import PATH_TO_SERVER from '@/js/path';
import HeadersNav from '@/UI/HeaderNav';
import * as DarkReader from 'darkreader';
import Chat from '@/components/Chat/Index';
import MenuItem from '@/components/MenuLeft';
import { mapGetters, mapMutations } from 'vuex';
import Authorization from '@/views/Authorization';
import NavigationPanel from '@/components/NavigationPanel';
import UserActionNotificationsVue from './UI/UserActionNotifications';

export default {
  name: 'App',
  data() {
    return {
      avtorization: this.getAuth,
      inaction: 1,
      id_inaction_interval: null,
      io: null,

      is_prod: false
    };
  },
  components: {
    MenuItem,
    HeadersNav,
    NavigationPanel,
    Authorization,
    UserActionNotificationsVue,
    Chat
  },
  computed: mapGetters([
    'getAuth',
    'getTitleInform',
    'getMessageInform',
    'getTypeInform',
    'getKeyInform'
  ]),
  methods: {
    ...mapMutations(['unAuth'])
  },
  async created() {
    this.is_prod = PATH_TO_SERVER === 'http://server.npoamotiv.ru/';
  },
  async mounted() {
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
  }
};
</script>

<style src="@vueform/multiselect/themes/default.css"></style>
<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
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
