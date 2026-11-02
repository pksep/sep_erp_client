<template>
  <button
    type="button"
    class="workload-hours-badge"
    :class="{
      'workload-hours-badge_full':
        totalMinutes === dayMinutes && dayMinutes > 0,
      'workload-hours-badge_overloaded': totalMinutes > dayMinutes
    }"
    :title="workloadTitle"
    :aria-label="workloadTitle"
    data-tour-id="WorkloadHoursBadge-Edit"
    @click.stop="openEditor"
  >
    {{ formatWorkloadHours(totalMinutes) }}
    <unicon
      v-if="canEdit"
      class="workload-hours-badge__edit"
      name="pen"
      width="12"
      height="12"
    />
  </button>

  <BaseModal
    v-if="isEditing"
    :open="isEditing"
    width="360px"
    @unmount-close="closeEditor"
  >
    <form class="workload-hours-badge__form" @submit.prevent="save">
      <strong>Время загрузки на {{ workDate }}</strong>
      <span>Начало рабочего дня: 08:00 МСК</span>
      <label class="workload-hours-badge__field">
        <span>Рабочих часов в день</span>
        <YInputNumber v-model="hours" input-message="" :min="0" :max="16" />
      </label>
      <span>От 0 до 16 часов. Обед 13:00–13:30 не входит в рабочее время.</span>
      <span v-if="error" role="alert" class="workload-hours-badge__error">{{
        error
      }}</span>
      <div class="workload-hours-badge__actions">
        <YButton
          :type="ButtonTypeEnum.outline"
          :disabled="isSaving"
          @click.prevent="closeEditor"
          >Отмена</YButton
        >
        <YButton
          :type="ButtonTypeEnum.primary"
          :disabled="isSaving"
          @click.prevent="save"
          >{{ isSaving ? 'Сохранение…' : 'Сохранить' }}</YButton
        >
      </div>
      <button type="button" class="link" @click="openWorkload">
        Открыть задания на этот день
      </button>
    </form>
  </BaseModal>
</template>

<script setup lang="ts">
import { IWorkloadHoursBadgeProps } from '@/components/ProductionTask/Workload/interface';
import { computed, ref, watch } from 'vue';
import { ButtonTypeEnum } from '@pksep/yui';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import useProductionTask from '@/api/production-task';
import { usePermissionsStore } from '@/stores/permissions';

defineOptions({ name: 'WorkloadHoursBadge' });

const props = withDefaults(defineProps<IWorkloadHoursBadgeProps>(), {
  minutes: 0,
  availableMinutes: 480
});
const emit = defineEmits<{ (event: 'open-workload'): void }>();
const permissions = usePermissionsStore();
const { setResourceWorkday } = useProductionTask();
const isEditing = ref(false);
const isSaving = ref(false);
const hours = ref(8);
const error = ref('');
const savedMinutes = ref<number | null>(null);
const totalMinutes = computed<number>(() => Math.round(props.minutes));
const dayMinutes = computed<number>(
  () => savedMinutes.value ?? props.availableMinutes
);
const canEdit = computed<boolean>(
  () =>
    Boolean(props.resourceId && props.workDate && props.type) &&
    permissions.canRequirement({
      resource: 'production.tasks',
      action: 'update'
    })
);
const workloadTitle = computed<string>(
  () =>
    `Назначено: ${formatWorkloadHours(totalMinutes.value)}. Норма: ${formatWorkloadHours(dayMinutes.value)}. ${canEdit.value ? 'Изменить время загрузки' : 'Открыть задания'}`
);

/** Сбрасывает локальное подтверждение при обновлении нормы с сервера. */
watch(
  () => [props.availableMinutes, props.resourceId, props.workDate],
  (): void => {
    savedMinutes.value = null;
  }
);

/** Открывает норму дня или прежний список заданий без права изменения. */
const openEditor = (): void => {
  if (!canEdit.value) return emit('open-workload');

  // Выходные сохраняют серверный ноль до явного назначения часов.
  hours.value = dayMinutes.value / 60;
  error.value = '';
  isEditing.value = true;
};

/** Не закрывает форму во время подтверждаемого сервером сохранения. */
const closeEditor = (): void => {
  if (!isSaving.value) isEditing.value = false;
};

/** Сохраняет доступ к фильтру назначений на выбранный день. */
const openWorkload = (): void => {
  closeEditor();
  emit('open-workload');
};

/** Проверяет границы и сохраняет норму без оптимистичного изменения расписания. */
const save = async (): Promise<void> => {
  if (
    !canEdit.value ||
    isSaving.value ||
    !props.type ||
    !props.resourceId ||
    !props.workDate
  )
    return;

  const minutes = Math.round(Number(hours.value) * 60);

  if (!Number.isFinite(minutes) || minutes < 0 || minutes > 960) {
    error.value = 'Укажите от 0 до 16 часов';
    return;
  }

  isSaving.value = true;
  error.value = '';

  try {
    // Сервер атомарно сохраняет норму и пересчитывает даты ресурса.
    const result = await setResourceWorkday({
      entityType: props.type,
      resourceId: props.resourceId,
      workDate: props.workDate,
      minutes
    });
    savedMinutes.value = result.minutes;
    isEditing.value = false;
    window.dispatchEvent(new Event('production-resource-workday-updated'));
  } catch {
    error.value = 'Не удалось сохранить время загрузки. Попробуйте ещё раз.';
  } finally {
    isSaving.value = false;
  }
};

/** Форматирует трудоёмкость без ограничения нормой смены. */
const formatWorkloadHours = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = String(minutes % 60).padStart(2, '0');

  return `${hours}:${remainingMinutes} ч`;
};
</script>

<style scoped>
.workload-hours-badge {
  position: relative;
  display: inline-block;
  padding: 5px;
  border: none;
  border-radius: 5px;
  background-color: var(--surface-main-modal);
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
}
.workload-hours-badge_full {
  color: var(--status-success);
}
.workload-hours-badge_overloaded,
.workload-hours-badge__error {
  color: var(--status-errorDark);
}
.workload-hours-badge__edit {
  display: none;
  position: absolute;
  right: -10px;
  top: -6px;
}
.workload-hours-badge:hover .workload-hours-badge__edit,
.workload-hours-badge:focus-visible .workload-hours-badge__edit {
  display: inline-flex;
}
.workload-hours-badge__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  white-space: normal;
  text-align: left;
}
.workload-hours-badge__actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
.workload-hours-badge__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
