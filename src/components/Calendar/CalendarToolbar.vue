<template>
  <header
    class="calendar-toolbar"
    :class="`calendar-toolbar--${currentViewMode}`"
  >
    <div
      v-if="currentViewMode !== 'year'"
      class="calendar-toolbar__period calendar-toolbar__period--month"
      data-tour-id="Calendar-CurrentPeriod"
    >
      <strong>{{ selectedMonthName }}</strong>
      <span>{{ selectedMonthYear }}</span>
    </div>
    <div
      v-else
      class="calendar-toolbar__period calendar-toolbar__period--year"
      data-tour-id="Calendar-CurrentPeriod"
    >
      {{ selectedMonthYear }}
    </div>

    <div class="calendar-toolbar__actions">
      <div class="calendar-create">
        <YButton
          class="calendar-create__button"
          data-tour-id="Calendar-Create"
          :size="SizesEnum.small"
          :type="ButtonTypeEnum.primary"
          @click="emit('create')"
        >
          <template #left-icon>
            <YIcon name="plus" :height="16" :width="16" />
          </template>
          Создать
        </YButton>
      </div>

      <YButton
        class="calendar-toolbar__today"
        data-tour-id="Calendar-Today"
        :size="SizesEnum.little"
        :type="ButtonTypeEnum.secondary"
        @click="emit('today')"
      >
        Сегодня
      </YButton>
      <YButton
        class="calendar-icon-button"
        data-tour-id="Calendar-PreviousPeriod"
        :size="SizesEnum.little"
        :type="ButtonTypeEnum.minor"
        @click="emit('shift', -1)"
      >
        <svg
          class="calendar-icon-button__svg"
          fill="none"
          height="16"
          viewBox="0 0 16 16"
          width="16"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12.6666 8H3.33331"
            stroke="#181818"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M7.99998 12.6667L3.33331 8.00001L7.99998 3.33334"
            stroke="#181818"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </YButton>
      <YButton
        class="calendar-icon-button"
        data-tour-id="Calendar-NextPeriod"
        :size="SizesEnum.little"
        :type="ButtonTypeEnum.minor"
        @click="emit('shift', 1)"
      >
        <svg
          class="calendar-icon-button__svg"
          fill="none"
          height="16"
          viewBox="0 0 16 16"
          width="16"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3.3334 8H12.6667"
            stroke="#181818"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M8.00002 12.6667L12.6667 8.00001L8.00002 3.33334"
            stroke="#181818"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </YButton>
      <YDropdown
        class="calendar-toolbar__select calendar-toolbar__select--view"
        data-tour-id="Calendar-ViewMode"
        :default-option="selectedViewModeLabel"
        :options="viewModeOptions"
        @change="emit('view-mode-change', $event)"
      />
      <YBaseFilter
        v-model="selectedProjectModel"
        class="calendar-toolbar__select calendar-toolbar__select--project"
        data-tour-id="Calendar-ProjectFilter"
        default-option="Все"
        title="Проект:"
        is-posible-to-clear
        is-search
        :class="{
          'calendar-toolbar__select--project-selected': selectedProjectKey
        }"
        :options="projectOptions"
        @change="emit('project-change')"
      />
      <YTooltip
        v-if="showUserFilter"
        class="calendar-toolbar__employee-tooltip"
        data-testid="CalendarPage-UserFilter-SelectedUsersTooltip"
        position="bottom-right"
        type="blue"
        :hint="selectedUsersTooltip"
        :is-can-show="selectedUserKeys.length > 0"
      >
        <YBaseFilter
          v-model="selectedUserModel"
          class="calendar-toolbar__select calendar-toolbar__select--employee"
          data-testid="CalendarPage-UserFilter"
          data-tour-id="Calendar-UserFilter"
          default-option="Не выбран"
          title="Сотрудник:"
          is-posible-to-clear
          is-search
          is-show-mini-options
          :options="userOptionsWithSelection"
          @change="emit('user-change')"
        />
      </YTooltip>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ButtonTypeEnum, SizesEnum } from '@pksep/yui';
import type {
  ICalendarToolbarEmits,
  ICalendarToolbarProps
} from '@/views/Calendar/interfaces/calendar';
import { withSelectedCalendarUsers } from '@/components/Calendar/utils/calendar-user-options';

const props = defineProps<ICalendarToolbarProps>();
const emit = defineEmits<ICalendarToolbarEmits>();

const selectedProjectModel = computed({
  get: () => props.selectedProjectKey,
  set: projectKey => emit('update:selectedProjectKey', projectKey)
});

const selectedUserModel = computed({
  get: () => props.selectedUserKeys,
  set: userKeys => emit('update:selectedUserKeys', userKeys)
});

const selectedUsersTooltip = computed(() =>
  props.selectedUserKeys
    .map(userKey => {
      const user = props.userOptions.find(option => option.key === userKey);
      return user?.hint || user?.value;
    })
    .filter(Boolean)
    .join('\n')
);

const userOptionsWithSelection = computed(() =>
  withSelectedCalendarUsers(props.userOptions, props.selectedUserKeys)
);
</script>

<style scoped>
.calendar-toolbar {
  display: flex;
  box-sizing: border-box;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 85px;
  min-height: 85px;
  margin-bottom: 0;
  padding: 30px 0 15px;
  background: var(--white);
  border-bottom: none;
}

.calendar-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  min-width: 0;
  margin-left: auto;
}

.calendar-toolbar__period {
  margin-left: 0;
  color: var(--text-black);
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
  white-space: nowrap;
}

.calendar-toolbar__period--month {
  display: flex;
  align-items: center;
  height: 29px;
  gap: 5px;
  font-family: 'Inter', sans-serif;
  font-size: 24px;
  font-weight: 700;
  line-height: 29px;
  letter-spacing: 0;
}

.calendar-toolbar__period--month strong {
  color: #181818;
  font-weight: 700;
}

.calendar-toolbar__period--month span {
  color: #b8b8b8;
  font-weight: 700;
}

.calendar-toolbar__period--year {
  height: 29px;
  color: #b8b8b8;
  font-family: 'Inter', sans-serif;
  font-size: 24px;
  font-weight: 700;
  line-height: 29px;
  letter-spacing: 0;
}

.calendar-toolbar--month,
.calendar-toolbar--year {
  width: 100%;
  max-width: none;
  margin: 0;
}

.calendar-toolbar--month {
  min-width: var(--calendar-month-content-width);
  padding-right: 0;
  padding-left: 0;
  border-bottom: none;
}

.calendar-toolbar--year {
  min-width: var(--calendar-year-content-width);
  height: 85px;
  min-height: 85px;
  padding: 30px 0 15px;
}

.calendar-toolbar--year .calendar-toolbar__actions {
  height: 40px;
}

.calendar-toolbar--year .calendar-toolbar__period--year {
  height: 40px;
  line-height: 40px;
}

.calendar-toolbar__select {
  --filter-padding: 0 12px;
  height: 40px;
}

.calendar-toolbar__select :deep(.filter__header) {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: none;
  height: 40px;
  min-height: 40px;
  color: #181818;
  background: var(--white);
  border: 1px solid #9cbeff;
  border-radius: 5px;
  box-shadow: 0 1px 2px #1018280a;
  gap: 6px;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.calendar-toolbar__select--view {
  --width: 111px;
  width: 111px;
}

.calendar-toolbar__select--view :deep(.filter__header) {
  justify-content: center;
}

.calendar-toolbar__select--view :deep(.filter__header-title:empty) {
  display: none;
}

.calendar-toolbar__select--view :deep(.filter__header-tooltip) {
  margin: 0 auto;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__current) {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 111px;
  height: 40px;
  min-height: 40px;
  padding: 0 14px 0 10px;
  gap: 5px;
  color: #181818;
  background: #ffffff;
  border: 1px solid #9cbeff;
  border-radius: 5px;
  box-shadow: none;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__current:hover),
.calendar-toolbar__select--view
  :deep(.select-list-yui-kit__current.active-yui-kit) {
  border-color: #9cbeff;
}

.calendar-toolbar__select--view :deep(.dropdown-yui-kit__text) {
  flex: 0 1 auto;
  width: auto;
  min-width: 0;
  height: 17px;
  padding: 0;
  color: #181818;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  letter-spacing: 0;
  white-space: nowrap;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__current svg) {
  width: 16px;
  height: 16px;
  color: #181818;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__list) {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 111px;
  max-height: none;
  margin-top: 5px;
  padding: 10px 5px;
  gap: 5px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #9cbeff;
  border-radius: 5px;
  box-shadow: none;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__item) {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 30px;
  margin: 0;
  padding: 3px 10px;
  color: #181818;
  background: transparent;
  border-radius: 5px;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__item:first-child) {
  margin-top: 0;
}

.calendar-toolbar__select--view :deep(.select-list-yui-kit__item:hover),
.calendar-toolbar__select--view :deep(.select-list-yui-kit__item.active),
.calendar-toolbar__select--view
  :deep(.select-list-yui-kit__item.active-yui-kit) {
  background: #edf3ff;
}

.calendar-toolbar__select--view :deep(.options__item) {
  width: 100%;
  color: inherit;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  letter-spacing: 0;
}

.calendar-toolbar__select--project {
  display: none;
  width: 112px;
  height: 40px;
  transition: width 0.15s ease;
}

.calendar-toolbar__select--project-selected {
  width: 160px;
}

.calendar-toolbar__select--employee {
  width: 178px;
  height: 40px;
}

.calendar-toolbar__employee-tooltip {
  width: 178px;
  height: 40px;
}

.calendar-toolbar__select :deep(.filter__header:hover) {
  border-color: #9cbeff;
}

.calendar-toolbar__select :deep(.filter__header-title) {
  color: #181818;
  font-size: 14px;
  font-weight: 500;
  line-height: 17px;
}

.calendar-toolbar__select :deep(.filter__header-title__active) {
  color: #181818;
}

.calendar-toolbar__select :deep(.filter__header-tooltip) {
  display: flex;
  align-items: center;
}

.calendar-toolbar__select :deep(.badges-text) {
  color: #181818;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
}

.calendar-toolbar__select :deep(.base-yui-kit) {
  max-width: none;
  border-radius: 5px;
}

.calendar-toolbar__select :deep(.base-yui-kit span) {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 26px;
  padding: 5px 9px;
  color: #181818;
  background: #f2f4f7;
  border-radius: 5px;
}

.calendar-toolbar__select--view :deep(.base-yui-kit span) {
  min-width: 70px;
  min-height: 30px;
  padding: 7px 12px;
}

.calendar-toolbar__select :deep(.blue-yui-kit span) {
  background: #f2f4f7;
}

.calendar-toolbar__select :deep(.blue-yui-kit span),
.calendar-toolbar__select :deep(.blue-yui-kit .badges-text) {
  color: #181818;
}

.calendar-toolbar__select--project :deep(.filter__header) {
  box-sizing: border-box;
  justify-content: flex-start;
  overflow: hidden;
  height: 40px;
  min-height: 40px;
  padding: 12px 10px;
  gap: 5px;
  background: #ffffff;
  border: 1px solid #e7e7e7;
  border-radius: 5px;
  box-shadow: none;
}

.calendar-toolbar__select--project :deep(.filter__header:hover) {
  border-color: #e7e7e7;
}

.calendar-toolbar__select--project :deep(.filter__header-title),
.calendar-toolbar__select--project :deep(.filter__header-title__active) {
  width: 54px;
  height: 17px;
  color: #757d8a;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-toolbar__select--project :deep(.filter__header-tooltip) {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
}

.calendar-toolbar__select--project :deep(.base-yui-kit) {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}

.calendar-toolbar__select--project :deep(.base-yui-kit span),
.calendar-toolbar__select--project :deep(.blue-yui-kit span) {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 20px;
  min-height: 20px;
  padding: 2px 5px;
  gap: 10px;
  background: #e7e7e7;
  border-radius: 5px;
}

.calendar-toolbar__select--project :deep(.badges-text),
.calendar-toolbar__select--project :deep(.blue-yui-kit .badges-text) {
  display: block;
  width: 100%;
  min-width: 0;
  height: 15px;
  overflow: hidden;
  color: #757d8a;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.calendar-toolbar__select--project :deep(.filter__cross) {
  --width: 16px;
  flex: 0 0 16px;
}

.calendar-toolbar__select--employee :deep(.filter__header) {
  box-sizing: border-box;
  justify-content: flex-start;
  overflow: hidden;
  width: 178px;
  height: 40px;
  min-height: 40px;
  padding: 10px;
  gap: 5px;
  background: #ffffff;
  border: 1px solid #e7e7e7;
  border-radius: 5px;
  box-shadow: none;
}

.calendar-toolbar__select--employee :deep(.filter__header:hover) {
  border-color: #e7e7e7;
}

.calendar-toolbar__select--employee :deep(.filter__header-title),
.calendar-toolbar__select--employee :deep(.filter__header-title__active) {
  flex: none;
  width: auto;
  height: 17px;
  color: #757d8a;
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
}

.calendar-toolbar__select--employee :deep(.filter__header-tooltip) {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
}

.calendar-toolbar__select--employee :deep(.base-yui-kit) {
  flex: 1 1 auto;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}

.calendar-toolbar__select--employee :deep(.base-yui-kit span),
.calendar-toolbar__select--employee :deep(.blue-yui-kit span) {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 20px;
  min-height: 20px;
  padding: 2px 5px;
  background: #e7e7e7;
  border-radius: 5px;
}

.calendar-toolbar__select--employee :deep(.badges-text),
.calendar-toolbar__select--employee :deep(.blue-yui-kit .badges-text) {
  display: block;
  width: 100%;
  min-width: 0;
  height: 15px;
  overflow: hidden;
  color: #757d8a;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.calendar-toolbar__select--employee
  :deep(.filter__header .base-yui-kit.blue-yui-kit span) {
  color: #407bff;
  background: #d6e4ff;
}

.calendar-toolbar__select--employee
  :deep(.filter__header .blue-yui-kit .badges-text) {
  color: #407bff;
}

.calendar-toolbar__select--project
  :deep(.filter__header .base-yui-kit.default-yui-kit span.badges-text),
.calendar-toolbar__select--employee
  :deep(.filter__header .base-yui-kit.default-yui-kit span.badges-text) {
  color: #757d8a !important;
}

.calendar-toolbar__select--employee :deep(.filter__count) {
  flex: none;
  color: #757d8a;
  font-size: 12px;
  font-weight: 700;
  line-height: 15px;
}

.calendar-toolbar__select--employee :deep(.filter__cross) {
  --width: 16px;
  flex: 0 0 16px;
}

.calendar-icon-button {
  justify-content: center;
  width: 42px;
  height: 40px;
  min-height: 40px;
  padding: 0;
  gap: 0;
  color: #181818;
  background: var(--white);
  border: 1px solid #9cbeff;
  border-radius: 5px;
  box-shadow: none;
}

.calendar-icon-button:hover {
  background: var(--white);
  border-color: #9cbeff;
}

.calendar-icon-button__svg {
  display: block;
  flex: none;
  width: 16px;
  height: 16px;
}

.calendar-toolbar__today {
  justify-content: center;
  width: 80px;
  height: 40px;
  min-height: 40px;
  padding: 0;
  color: #181818;
  background: var(--white);
  border: 1px solid #9cbeff;
  border-radius: 5px;
  box-shadow: none;
  font-size: 14px;
  font-weight: 500;
  line-height: 17px;
}

.calendar-toolbar__today:hover {
  color: #181818;
  background: var(--white);
  border-color: #9cbeff;
}

.calendar-create {
  position: relative;
}

.calendar-create,
.calendar-icon-button,
.calendar-toolbar__today,
.calendar-toolbar__select,
.calendar-toolbar__employee-tooltip {
  flex-shrink: 0;
}

.calendar-create__button {
  justify-content: center;
  width: 110px;
  height: 40px;
  min-height: 40px;
  padding: 0;
  gap: 8px;
  color: var(--white);
  background: #77a6ff;
  border: none;
  border-radius: 5px;
  box-shadow: none;
  font-size: 14px;
  font-weight: 700;
  line-height: 17px;
}

.calendar-create__button:hover {
  background: #5485f5;
}

.calendar-create__button :deep(span) {
  display: flex;
  align-items: center;
  color: var(--white);
}

.calendar-create__button :deep(.icon-yui-kit) {
  width: 16px;
  height: 16px;
  color: var(--white);
}

@media (max-width: 820px) {
  .calendar-toolbar {
    height: auto;
  }

  .calendar-toolbar__actions {
    justify-content: flex-start;
    flex-wrap: wrap;
    margin-left: 0;
  }
}

@container calendar-page (max-width: 820px) {
  .calendar-toolbar:not(.calendar-toolbar--month):not(.calendar-toolbar--year) {
    align-content: flex-start;
    height: auto;
  }

  .calendar-toolbar:not(.calendar-toolbar--month):not(.calendar-toolbar--year)
    .calendar-toolbar__period {
    flex: 1 0 100%;
  }

  .calendar-toolbar:not(.calendar-toolbar--month):not(.calendar-toolbar--year)
    .calendar-toolbar__actions {
    flex-wrap: wrap;
    width: 100%;
    margin-left: 0;
  }
}

@container calendar-page (max-width: 480px) {
  .calendar-toolbar:not(.calendar-toolbar--month):not(.calendar-toolbar--year)
    .calendar-toolbar__employee-tooltip,
  .calendar-toolbar:not(.calendar-toolbar--month):not(.calendar-toolbar--year)
    .calendar-toolbar__select--employee,
  .calendar-toolbar:not(.calendar-toolbar--month):not(.calendar-toolbar--year)
    .calendar-toolbar__select--employee
    :deep(.filter__header) {
    width: 100%;
  }
}
</style>
