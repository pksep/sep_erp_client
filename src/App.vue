<template>
  <div @click='alwas'>    
    <InformFolder  
      :title='getTitleInform'
      :message='getMessageInform'
      :type='getTypeInform'
      :key='getKeyInform' />
      
    <div id="nav" v-if="getAuth">
        <HeadersNav @exit='exit' />
        <MenuItem />
        <NavigationPanel />
      <div class="container">
        <router-view />
      </div>
    </div>
    <div v-if="!getAuth" >
      <Authorization  />
    </div>
    <div class="garland_image"></div>

  </div>
</template>
<script>
import '@/assets/style/style.css';
import { showMessage } from '@/js/';
import MenuItem from '@/components/MenuLeft';
import HeadersNav from '@/components/HeaderNav';
import Authorization from '@/views/Authorization';
import NavigationPanel from '@/components/NavigationPanel';
import { mapGetters, mapActions, mapMutations } from 'vuex';

export default {
  name: 'App',
  data() {
    return {
      avtorization: this.getAuth,
      inaction: 1,
      id_inaction_interval: null,
      io: null
    }
  },
  components: {
    MenuItem,
    HeadersNav,
    NavigationPanel,
    Authorization
  },
  computed: mapGetters([
    'getAuth',
    'getTitleInform',
    'getMessageInform',
    'getTypeInform',
    'getKeyInform'
  ]),
  sockets: {
    connect() {
      showMessage('', 'Соединение с сервером установлено!', 's');
      this.$socket.emit('npo_client', 'hello!');
    },
  }, 
  methods: {
    ...mapActions([
      'fetchInactionHors',
    ]),
    ...mapMutations([
      'setRoleAssets',
      'unAuth'
    ]),
    exit() {
      const user = this.getUserObject();
      if (user) this.$socket.emit('exit', user.session_id);
      this.unAuth();
      this.$router.push('/');
    },
    alwas() {
      if (this.id_inaction_interval)
        clearInterval(this.id_inaction_interval);

      this.id_inaction_interval = setInterval((id) => {
        if (this.id_inaction_interval && this.id_inaction_interval == id) {
          showMessage('', 'Время ожидания истекло!', 'i');
          return this.exit();
        }
      }, 60000 * this.inaction);
    },
    getUserObject() {
      if (localStorage.getItem('auth'))
        return JSON.parse(localStorage.getItem('auth'));
      return false;
    }
  },
  async mounted() {
    const inaction = await this.fetchInactionHors();
    if (inaction && inaction.inaction)
      this.inaction = inaction.inaction;
    
    const user = this.getUserObject();
    if (user) {
      if (!user?.token) return this.exit();
      this.$socket.on(user.session_id, (data) => {
        console.log(data);
        return this.exit();
      });
    } else return this.exit();
  }
}
</script>

<style src="@vueform/multiselect/themes/default.css"></style>
<style>
/* .garland_image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 30px;
  overflow: hidden;
  z-index: 999999999999999999999999999999999999999999999999999999999999999;
  background: url(https://www.expertplus.ru/UserFiles/Image/content/new_year/02.gif) repeat-x 100%;
  pointer-events: none;
} */

#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: subpixel-antialiased; 
  left: 0;
  top: 0;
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
.scrolls-type-490{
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
