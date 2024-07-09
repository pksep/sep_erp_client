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
    </span>
    <!-- <YBreadCrumbs :items="state.getNav" @click="obj => pushNavigate(obj)" /> -->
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
console.log(state.getNav, 'state.getNav');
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
.rout-nav {
  min-height: 35px;
  display: flex;
  align-items: center;
  justify-content: left;
  margin-left: 240px;
  position: fixed;
  width: 100%;
  background: $TRANSPARENT;
  z-index: 5;
  top: 68px;
  z-index: 7;
}
</style>
