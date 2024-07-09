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
    <!-- <YBreadCrumbs :items="state.getNav" @click="obj => pushNavigate(obj)" /> -->

    <!-- <div
      v-for="(nav, inx) in state.getNav"
      :key="nav"
      :class="inx == 0 ? 'links link_gradient' : 'links'"
    >
      <span
        class="span_name active-span first_span"
        v-if="inx == 0"
        ref="firstSpan"
        @click="e => pushNavigate(nav.path, inx)"
      >
        {{ nav.name }}
      </span>
      <span
        class="span_name"
        v-if="inx != 0"
        @click="e => pushNavigate(nav.path, inx)"
        >{{ nav.name }}</span
      >
      <span class="delit" @click="delPuth(nav)">
        <unicon name="minus-square-full" fill="red" width="16" />
      </span>
    </div> -->
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/js/';
import assetsFunction from '@/js/assets';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.ts';
import { useNavigationStore } from '@/stores/navigation';

const authStore = useAuthStore();

const navigationStore = useNavigationStore();

const router = useRouter();

const state = reactive({
  span: null,
  toClick: false,
  getRoleAccesses: computed(() => authStore.getRoleAccesses),
  getNav: computed(() => navigationStore.getNav)
});

const firstSpan = ref(null);

// const pushNavigate = (obj: { path: string; inx: number }) => {
//   navigationStore.changeActivePath(obj.inx);
//   state.toClick = true;
//   router.push(obj.path);
// };

const clearAllNav = (): void => {
  navigationStore.deleteAllNav();
};

const unactiveClass = (): void => {
  if (state.span) state.span.classList.remove('active-span');

  if (state.span && state.span.parentElement)
    state.span.parentElement.classList.remove('link_gradient');

  if (firstSpan.value)
    firstSpan.value.parentElement.classList.add('link_gradient');
};

// const delPuth = (nav: { path: string; name: string }) => {
//   if (state.getNav.length < 2) router.push('/');

//   navigationStore.delitPathNavigate(nav.path);
//   if (state.getNav.length < 0) router.push('/');
// };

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
      navigationStore.pushPathNavigate(to);
      unactiveClass();
    }
    state.toClick = false;
  });
});
</script>
<style lang="scss" scoped>
.active-span {
  border-bottom: 2px solid $GREY-141414;
}

.rout-nav {
  border-bottom: 1px solid $GREY-D3D3D3;
  height: 35px;
  display: flex;
  align-items: center;
  float: left;
  margin-top: 27px;
  margin-left: 230px;
  position: fixed;
  width: 100%;
  background: $WHITE;
  z-index: 5;
}
.rout-nav > span:hover {
  cursor: pointer;
  box-shadow: 11px 3px 10px 1px $GREY-E3E3E3;
  border-radius: 30px;
}

.links {
  height: 100%;
  display: flex;
  padding-left: 8px;
  padding-right: 8px;
  align-items: center;
  justify-content: center;
  border-left: 1px solid $GREY-D3D3D3;
  background-color: $WHITE;
  user-select: none;
  justify-content: space-between;
}

.links:hover {
  cursor: pointer;
  box-shadow: 11px 3px 10px 1px $GREY-E3E3E3;
}

.span_name {
  max-height: 18px;
  width: max-content;
}

.home-link .unicon {
  background-color: $WHITE;
}

.delit {
  font-size: small;
  font-weight: bold;
  margin-top: 3px;
  margin-left: 3px;
  color: $BLACK;
}
</style>
