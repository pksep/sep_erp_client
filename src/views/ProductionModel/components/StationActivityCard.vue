<template>
  <section
    aria-label="Текущая позиция оборудования"
    class="station-activity-card"
  >
    <div class="station-activity-card__equipment">{{ stationName }}</div>
    <div class="station-activity-card__status" :class="`is-${activity.status}`">
      {{ activity.label }}
    </div>
    <template v-if="activity.position">
      <div class="station-activity-card__caption">
        {{ activity.positionLabel }}
      </div>
      <div class="station-activity-card__entity">
        <BaseImage
          :key="activity.position.image"
          class="station-activity-card__image"
          :alt="activity.position.name"
          :src="activity.position.image"
        />
        <div>
          <div class="station-activity-card__designation">
            {{ activity.position.designation || 'Без обозначения' }}
          </div>
          <div>{{ activity.position.name }}</div>
        </div>
      </div>
      <dl>
        <dt>Начало работ по операции</dt>
        <dd>
          {{
            getLocalDateAndTime(activity.position.startTime || undefined, true)
          }}
        </dd>
        <dt>Расчётная дата изготовления на операцию</dt>
        <dd>
          {{
            getLocalDateAndTime(
              activity.position.calculatedCreateTime || undefined,
              true
            )
          }}
        </dd>
      </dl>
    </template>
    <p>{{ activity.description }}</p>
  </section>
</template>

<script setup lang="ts">
import BaseImage from '@/UI/Files/BaseImage.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import type { StationActivityCardProps } from '../interface';

defineProps<StationActivityCardProps>();
</script>

<style scoped>
.station-activity-card {
  padding: 14px;
  border: 1px solid var(--border-table);
  border-radius: 8px;
  background: var(--surface-overlay);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 14px;
  line-height: normal;
  overflow-wrap: anywhere;
}
.station-activity-card__equipment,
.station-activity-card__designation {
  font-weight: 600;
}
.station-activity-card__status {
  color: var(--text-secondary);
  margin-top: 4px;
}
.station-activity-card__status.is-busy {
  color: var(--status-success);
}
.station-activity-card__status.is-idle {
  color: var(--status-error);
}
.station-activity-card__caption,
dt,
p {
  color: var(--text-secondary);
}
.station-activity-card__caption {
  margin: 12px 0 6px;
}
.station-activity-card__entity {
  display: grid;
  grid-template-columns: 60px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
}
.station-activity-card__image {
  --width: 60px;
  --height: 60px;
  object-fit: contain;
  border-radius: 5px;
}
dl,
p {
  margin: 10px 0 0;
}
dd {
  margin: 2px 0 8px;
}
</style>
