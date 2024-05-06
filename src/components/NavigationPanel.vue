<template>
  <div class="rout-nav">
    <span
      class="home-link tooltip"
      @dblclick="clearAllNav"
      @click="router.push('/')"
    >
      <span class="tooltiptext"
        >Кликните 2 раза чтобы очистить все вкладки</span
      >
      <unicon name="house-user" fill="black" icon-style="monochrome" />
    </span>

    <div
      v-for="(nav, inx) in state.getNav"
      :key="nav"
      :class="inx == 0 ? 'links link_gradient' : 'links'"
    >
      <span
        class="span_name active-span first_span"
        v-if="inx == 0"
        @click="e => pushNavigate(e.target, nav.path)"
      >
        {{ nav.name }}
      </span>
      <span
        class="span_name"
        v-if="inx != 0"
        @click="e => pushNavigate(e.target, nav.path)"
        >{{ nav.name }}</span
      >
      <span class="delit" @click="delPuth(nav)">
        <unicon name="minus-square-full" fill="red" width="16" />
      </span>
    </div>
  </div>
</template>
<script setup>
import { showMessage } from '@/js/';
import assetsFunction from '@/js/assets';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';

const store = useStore();
const router = useRouter();

const state = reactive({
  span: null,
  toClick: false,
  getRoleAccesses: computed(() => store.getters.getRoleAccesses),
  getNav: computed(() => store.getters.getNav)
});
const firstSpan = ref(null);
const pushNavigate = (span, path) => {
  if (state.span) state.span.parentElement.classList.remove('active-span');

  if (state.span && state.span.parentElement)
    span.parentElement.classList.remove('link_gradient');

  state.span = span;
  console.log(firstSpan.value, 'firstSpan');

  if (firstSpan.value) firstSpan.value.classList.remove('active-span');

  state.span.parentElement.classList.add('link_gradient');
  state.span.parentElement.classList.add('active-span');
  state.toClick = true;
  router.push(path);
};

const clearAllNav = () => {
  store.commit('deleteAllNav');
};

const unactiveClass = () => {
  if (state.span) state.span.classList.remove('active-span');

  if (state.span && state.span.parentElement)
    state.span.parentElement.classList.remove('link_gradient');

  if (firstSpan.value)
    firstSpan.value.parentElement.classList.add('link_gradient');
};

const delPuth = nav => {
  if (state.getNav.length < 2) router.push('/');

  store.commit('delitPathNavigate', nav.path);
  if (state.getNav.length < 0) router.push('/');
};

onMounted(async () => {
  router.beforeEach(async (to, from, next) => {
    if (state.getRoleAccesses) {
      const assets = await assetsFunction(
        to.path,
        state.getRoleAccesses.accesses
      );
      if (!assets) {
        next(false);
        return showMessage('', 'Недостаточно Прав!', 'w');
      } else next();
    } else next();

    if (!state.toClick) {
      store.commit('pushPathNavigate', to);
      unactiveClass();
    }
    state.toClick = false;
  });
  firstSpan.value = await document.querySelector('.first_span');
});
</script>
<style>
.active-span {
  border-bottom: 2px solid #141414;
}

.rout-nav {
  border-bottom: 1px solid #d3d3d3;
  height: 35px;
  display: flex;
  align-items: center;
  float: left;
  margin-top: 10px;
  margin-left: 200px;
  position: fixed;
  width: 100%;
  background: #515151;
  z-index: 5;
}
.rout-nav > span:hover {
  cursor: pointer;
  box-shadow: 11px 3px 10px 1px #e3e3e3;
  border-radius: 30px;
}

.links {
  height: 100%;
  display: flex;
  padding-left: 8px;
  padding-right: 8px;
  align-items: center;
  justify-content: center;
  border-left: 1px solid #d3d3d3;
  background-color: rgb(255, 255, 255);
  user-select: none;
  justify-content: space-between;
}

.links:hover {
  cursor: pointer;
  box-shadow: 11px 3px 10px 1px #e3e3e3;
}

.span_name {
  max-height: 18px;
  width: max-content;
}

.home-link .unicon {
  background-color: rgb(255, 255, 255);
}

.delit {
  font-size: small;
  font-weight: bold;
  margin-top: 3px;
  margin-left: 3px;
  color: #00000073;
}
</style>
