<template>
  <div class="mobile-catalog">
    <div v-if="apps.length" class="mobile-catalog__grid">
      <RouterLink
        v-slot="{ href, navigate }"
        v-for="app in apps"
        :key="app.route"
        custom
        :to="{ name: app.route }"
      >
        <YCard class="mobile-catalog__card">
          <a
            class="mobile-catalog__app-link"
            :aria-label="app.title"
            :href="href"
            @click="navigate"
          >
            <img
              v-if="app.cover"
              alt=""
              class="mobile-catalog__cover"
              height="640"
              width="640"
              :src="app.cover"
            />
            <span v-else class="mobile-catalog__cover-icon">
              <YIcon
                aria-hidden="true"
                name="camera"
                :height="72"
                :width="72"
              />
            </span>
          </a>
          <YButton size="large" @click="navigate()">{{ app.title }}</YButton>
        </YCard>
      </RouterLink>
    </div>
    <p v-else>Нет доступных приложений</p>
  </div>
</template>

<script setup lang="ts">
import revisionCover from '@/assets/img/material-revision-cover.webp';
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { getAppRouteNames } from '@/router/routes/apps';
import { usePermissionsStore } from '@/stores/permissions';

const permissions = usePermissionsStore();
const routeNames = getAppRouteNames(useRoute().meta);
const apps = computed(() =>
  [
    {
      title: 'Ревизия',
      resource: 'apps.revision',
      route: routeNames.history,
      cover: revisionCover
    },
    {
      title: 'Поиск по фото',
      resource: 'apps.photo-search',
      route: routeNames.photoSearch
    }
  ].filter(app => permissions.can(app.resource, 'view'))
);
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

.mobile-catalog__cover-icon {
  display: grid;
  place-items: center;
  width: min(100%, 250px);
  aspect-ratio: 1;
  color: var(--text-brand);
}

.mobile-catalog__card .button-yui-kit {
  align-self: stretch;
  justify-content: center;
}
</style>
