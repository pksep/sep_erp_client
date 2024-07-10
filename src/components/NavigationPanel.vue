<template>
  <div class="rout-nav">
    <YBreadCrumbs
      :items="crumbsItems"
      @click="breadCrumbsSelect"
      :key="crumbsItems.length"
    />
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, ref, Ref } from 'vue';
import { showMessage } from '@/js/';
import assetsFunction from '@/js/assets';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.ts';

const authStore = useAuthStore();

const router = useRouter();

interface ICrumbItem {
  path: string;
  title: string;
}
interface IBreadCrumbsEmit {
  path: string;
  title: string;
  inx: number;
}

const state = reactive({
  getRoleAccesses: computed(() => authStore.getRoleAccesses)
});

const crumbsItems: Ref<ICrumbItem[]> = ref([
  {
    path: '/assembly',
    title: 'Главная'
  },
  {
    path: '/assembly2',
    title: 'База деталей'
  },
  {
    path: '/assembly3',
    title: 'Редактор Детали '
  },
  {
    path: '/assembly4',
    title: 'База материалов'
  },
  {
    path: '/assembly6',
    title: 'База оборудования'
  },
  {
    path: '/assembly7',
    title: 'База инструментов'
  },
  {
    path: '/',
    title: 'База покупателей'
  },
  {
    path: '',
    title: 'Несуществующая База'
  },
  {
    path: '/resultwork',
    title: 'База продавцов'
  }
]);

const breadCrumbsSelect = (item: IBreadCrumbsEmit) => {
  crumbsItems.value = crumbsItems.value.slice(0, item.inx);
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
  });
});
</script>
<style lang="scss" scoped>
.rout-nav {
  min-height: 35px;
  display: flex;
  align-items: center;
  justify-content: left;
  width: 100%;
  position: fixed;
  background: $TRANSPARENT;
  z-index: 5;
  top: 68px;
  z-index: 7;
}
</style>
