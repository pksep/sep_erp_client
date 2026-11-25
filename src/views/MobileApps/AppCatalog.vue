<template>
  <main class="mobile-app">
    <header class="mobile-heading">
      <h1>Приложения</h1>
      <button class="mobile-link" type="button" @click="logout">Выйти</button>
    </header>
    <RouterLink
      v-if="permissions.can('warehouse.revision', 'view')"
      class="mobile-row catalog-tile"
      :to="{ name: 'mobile-revision' }"
    >
      <span aria-hidden="true" class="catalog-icon"
        ><YIcon name="warehouse"
      /></span>
      <strong>Ревизия</strong>
      <YIcon aria-hidden="true" name="chevron-right" />
    </RouterLink>
    <p v-else>Нет доступных приложений</p>
  </main>
</template>

<script setup lang="ts">
import { usePermissionsStore } from '@/stores/permissions';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const permissions = usePermissionsStore();
const auth = useAuthStore();
const router = useRouter();

/** Завершает сессию на общем телефоне штатным способом ERP. */
const logout = async (): Promise<void> => {
  await auth.logout();
  await router.replace({ name: 'mobile-login' });
};
</script>
