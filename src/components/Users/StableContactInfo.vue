<template>
  <UserContactInfo
    class="stable-contact-info"
    :data-testid="`StableContactInfo-${state.id}`"
  >
    <UserRowInfo
      :data-testid="`StableContactInfo-${state.id}-RowInfo`"
      :can-edit="!isShow && hasAccess"
      :is-show-delete="false"
    >
      <template #title>Должность</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ currentRole?.value }}
        </template>

        <template v-else>
          <YDropdown
            class="minor stable-contact-info__row-dropdown"
            :options="optionsRole"
            :class="errorClass.rolesId"
            :default-option="currentRole?.value"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-dropdown`"
            @change="unmountsChangeRole"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :data-testid="`StableContactInfo-${state.id}-RowInfo-2`"
      :can-edit="!isShow && hasAccess"
      :is-show-delete="false"
    >
      <template #title>Табельный номер</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.tabel }}
        </template>

        <template v-else>
          <YInput
            class="stable-contact-info__row-input minor"
            :class="errorClass.tabel"
            v-model="user.tabel"
            placeholder="Введите ТН"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-2-Input`"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :data-testid="`StableContactInfo-${state.id}-RowInfo-3`"
      :can-edit="!isShow && hasAccess"
      :is-show-delete="false"
    >
      <template #title>Логин</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.login }}
        </template>

        <template v-else>
          <YInput
            class="stable-contact-info__row-input minor"
            :class="errorClass.login"
            v-model="user.login"
            placeholder="Введите логин"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-3-input`"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :data-testid="`StableContactInfo-${state.id}-RowInfo-4`"
      :can-edit="!isShow && hasAccess"
      :is-show-delete="false"
    >
      <template #title>Дата приема на работу</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.dateUnWork }}
        </template>

        <template v-else>
          <YCalendar
            :set-date="dateWorkUp"
            class="stable-contact-info__calendar stable-contact-info__calendar_small"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-4-Calendar`"
            @change="handleChangeDateWorkUp"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :data-testid="`StableContactInfo-${state.id}-RowInfo-5`"
      :can-edit="!isShow && hasAccess"
      :is-show-delete="false"
    >
      <template #title>День рождения</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.birthday }}
        </template>

        <template v-else>
          <YCalendar
            :set-date="birthday"
            class="stable-contact-info__calendar stable-contact-info__calendar_small"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-5-Calendar`"
            @change="handleChangeBirthday"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :data-testid="`StableContactInfo-${state.id}-RowInfo-6`"
      :can-edit="!isShow && hasAccess"
      :is-show-delete="false"
      v-if="!isShow"
    >
      <template #title>{{ passwordName }}</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.newPassword }}
        </template>

        <template v-else>
          <YInput
            class="stable-contact-info__row-input minor"
            :class="errorClass.newPassword"
            placeholder="Введите пароль"
            v-model="user.newPassword"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-6-input`"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :data-testid="`StableContactInfo-${state.id}-RowInfo`"
      :can-edit="!isShow && hasAccess"
      :is-show-delete="false"
    >
      <template #title>Подразделение</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ currentSubdivision?.value }}
        </template>

        <template v-else>
          <YDropdown
            class="minor stable-contact-info__row-dropdown"
            :options="optionsSubdivision"
            :class="errorClass.subdivisionId"
            :default-option="currentSubdivision?.value"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-dropdown`"
            @change="unmountsChangeSubdivision"
          />
        </template>
      </template>
    </UserRowInfo>
  </UserContactInfo>
</template>

<script setup lang="ts">
import {
  IStableContactInfoEmit,
  IStableContactInfoProps
} from '@/components/Users/interfaces/interfaces';
import UserContactInfo from '@/components/Users/UserContactInfo.vue';
import UserRowInfo from '@/components/Users/UserRowInfo.vue';
import { IRangeForDatePicker } from '@pksep/yui';
import { reactive, useId } from 'vue';

defineOptions({
  name: 'StableContactInfo'
});

withDefaults(defineProps<IStableContactInfoProps>(), {
  isShow: true,
  isCreated: false,
  isEdit: false,
  hasAccess: false
});

const emit = defineEmits<IStableContactInfoEmit>();

const state = reactive<{
  id: string;
}>({
  id: useId()
});

const handleChangeBirthday = (
  value: IRangeForDatePicker | Date | null
): void => {
  emit('unmount-change-birthday', value);
};

const handleChangeDateWorkUp = (
  value: IRangeForDatePicker | Date | null
): void => {
  emit('unmount-change-date-work-up', value);
};

const unmountsChangeRole = (id: string): void => {
  emit('unmount-change-role', id);
};

const unmountsChangeSubdivision = (subdivision: string): void => {
  emit('unmount-change-subdivision', subdivision);
};
</script>

<style scoped>
.stable-contact-info {
  color: #181818;
}
:deep(fieldset.input-yui-kit.stable-contact-info__row-input) {
  height: auto;
}

.stable-contact-info__row-dropdown {
  position: relative;
  --width: 13.90750499vw;
  color: #000000;
}

.stable-contact-info__row-dropdown :deep(.icon-yui-kit) {
  flex-shrink: 0;
}
.stable-contact-info__row-dropdown.stable-contact-info__row-dropdown_small {
  --width: 100%;
}

.stable-contact-info__row-dropdown.stable-contact-info__row-dropdown_small
  :deep(.select-list-yui-kit__list) {
  width: 100%;
  max-width: var(--dropdown-width, 100%);
}

.stable-contact-info__row-dropdown.stable-contact-info__row-dropdown_small
  :deep(.select-list-yui-kit__current) {
  padding: 0 5px;
}

@media (min-width: 1921px) {
  .stable-contact-info__row-dropdown {
    --width: 15.75750499vw;
  }
}

.stable-contact-info__row-dropdown :deep(.select-list-yui-kit__list) {
  max-height: 160px;
}
.stable-contact-info__row-dropdown :deep(.dropdown-yui-kit__text) {
  padding: 6.5px 0;
}

.stable-contact-info__row-dropdown.select-list-yui-kit.error
  :deep(.select-list-yui-kit__current) {
  border: 1px solid var(--red6);
}

:deep(.stable-contact-info__calendar_small .date-picker-yui-kit__header-btn) {
  padding: 3px 10px;
}

:deep(
    .stable-contact-info__calendar_small
      .date-picker-yui-kit__header-btn
      .button-yui-kit
  ) {
  min-height: auto;
  padding: 0;
}

:deep(
    .stable-contact-info__calendar_small
      .date-picker-yui-kit__header-btn
      .button-yui-kit
      > svg
  ) {
  width: 24px;
  height: 24px;
  color: var(--black);
}
</style>
