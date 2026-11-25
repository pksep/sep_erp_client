<template>
  <main class="mobile-catalog">
    <header class="mobile-catalog__header">
      <BaseTitle>Приложения</BaseTitle>
      <YButton type="ghost" @click="logout">Выйти</YButton>
    </header>
    <div
      v-if="permissions.can('warehouse.revision', 'view')"
      class="mobile-catalog__grid"
    >
      <RouterLink
        v-slot="{ href, navigate }"
        custom
        :to="{ name: 'mobile-revision' }"
      >
        <YCard class="mobile-catalog__card">
          <a class="mobile-catalog__app-link" :href="href" @click="navigate">
            <img
              alt=""
              class="mobile-catalog__cover"
              height="640"
              width="640"
              :src="revisionCover"
            />
            <BaseTitle class="mobile-catalog__cover-title">Ревизия</BaseTitle>
          </a>
          <YButton
            aria-label="Перейти в ревизию"
            size="large"
            @click="navigate()"
          >
            Перейти
          </YButton>
        </YCard>
      </RouterLink>
    </div>
    <p v-else>Нет доступных приложений</p>
  </main>
</template>

<script setup lang="ts">
import revisionCover from '@/assets/img/material-revision-cover.webp';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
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

<style scoped>
.mobile-catalog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 15px;
}

.mobile-catalog__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 250px));
  gap: 15px;
}

.mobile-catalog__card {
  flex-direction: column;
  cursor: default;
}

.mobile-catalog__app-link {
  display: grid;
  width: 100%;
  border-radius: inherit;
  text-decoration: none;
}

.mobile-catalog__cover {
  grid-area: 1 / 1;
  display: block;
  width: 100%;
  height: auto;
  border-radius: inherit;
}

.mobile-catalog__cover-title {
  --text-primary: var(--text-black);
  grid-area: 1 / 1;
  place-self: end center;
  margin-bottom: 5%;
}

.mobile-catalog__card .button-yui-kit {
  align-self: stretch;
  justify-content: center;
}
</style>
