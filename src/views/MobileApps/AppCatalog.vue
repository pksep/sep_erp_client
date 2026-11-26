<template>
  <div class="mobile-catalog">
    <div
      v-if="permissions.can('apps.revision', 'view')"
      class="mobile-catalog__grid"
    >
      <RouterLink
        v-slot="{ href, navigate }"
        custom
        :to="{ name: routeNames.history }"
      >
        <YCard class="mobile-catalog__card">
          <a
            aria-label="Ревизия"
            class="mobile-catalog__app-link"
            :href="href"
            @click="navigate"
          >
            <img
              alt=""
              class="mobile-catalog__cover"
              height="640"
              width="640"
              :src="revisionCover"
            />
          </a>
          <YButton size="large" @click="navigate()">Ревизия</YButton>
        </YCard>
      </RouterLink>
    </div>
    <p v-else>Нет доступных приложений</p>
  </div>
</template>

<script setup lang="ts">
import revisionCover from '@/assets/img/material-revision-cover.webp';
import { useRoute } from 'vue-router';
import { getAppRouteNames } from '@/router/routes/apps';
import { usePermissionsStore } from '@/stores/permissions';

const permissions = usePermissionsStore();
const routeNames = getAppRouteNames(useRoute().meta);
</script>

<style scoped>
.mobile-catalog__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 15px;
}

.mobile-catalog__card {
  flex-direction: column;
  cursor: default;
}

.mobile-catalog__app-link {
  display: grid;
  justify-items: center;
  width: 100%;
  border-radius: inherit;
  text-decoration: none;
}

.mobile-catalog__cover {
  display: block;
  width: min(100%, 250px);
  height: auto;
  border-radius: inherit;
}

.mobile-catalog__card .button-yui-kit {
  align-self: stretch;
  justify-content: center;
}
</style>
