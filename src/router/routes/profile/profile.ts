import { useAuthStore } from '@/stores/auth';
import { RouteRecordRaw } from 'vue-router';

const profileChildrens: RouteRecordRaw[] = [
  {
    path: ':id',
    name: 'profile',
    component: () => import('@/views/Profile/ProfilePage.vue'),
    meta: {
      permission: { resource: 'account.profile', action: 'view' }
    },

    props: true,
    beforeEnter: to => {
      const authStore = useAuthStore();
      const id = String(authStore.getAuth?.id);
      const roleId = authStore.getAuth?.role.id;

      if (id && (to.params.id === id || roleId === 1)) {
        return true;
      } else {
        return { name: 'profile', params: { id } };
      }
    }
  }
];

const profileRoute: RouteRecordRaw = {
  path: '/profile',
  children: profileChildrens,
  meta: {
    title: 'Мой профиль'
  }
};

export default profileRoute;
