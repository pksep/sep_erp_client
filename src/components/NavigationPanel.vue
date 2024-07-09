<template>
  <div class="rout-nav">
    <!-- <YBreadCrumbs :items="state.getNav" @click="obj => pushNavigate(obj)" /> -->
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/js/';
import assetsFunction from '@/js/assets';
import { computed, onMounted, reactive } from 'vue';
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

// const pushNavigate = (obj: { path: string; inx: number }) => {
//   navigationStore.changeActivePath(obj.inx);
//   state.toClick = true;
//   router.push(obj.path);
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
