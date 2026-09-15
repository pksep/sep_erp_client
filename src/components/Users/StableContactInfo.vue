<template>
  <UserContactInfo
    class="stable-contact-info"
    :data-testid="`StableContactInfo-${state.id}`"
    :data-tour-id="props.dataTourId"
  >
    <UserRowInfo
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo`"
      :data-tour-id="props.dataTourId ? `${props.dataTourId}-Role` : undefined"
      :is-show-delete="false"
    >
      <template #title>Должность</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ currentRole?.value }}
        </template>

        <template v-else>
          <YDropdown
            v-permission-disabled="rolePermission"
            class="minor stable-contact-info__row-dropdown"
            :class="errorClass.rolesId"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-dropdown`"
            :default-option="currentRole?.value"
            :options="optionsRole"
            @change="unmountsChangeRole"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo-2`"
      :data-tour-id="props.dataTourId ? `${props.dataTourId}-Tabel` : undefined"
      :is-show-delete="false"
    >
      <template #title>Табельный номер</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.tabel }}
        </template>

        <template v-else>
          <YInput
            v-model="user.tabel"
            class="stable-contact-info__row-input minor"
            placeholder="Введите ТН"
            :class="errorClass.tabel"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-2-Input`"
            data-tour-id="StableContactInfo-Field-VvediteTn-1"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo-3`"
      :data-tour-id="props.dataTourId ? `${props.dataTourId}-Login` : undefined"
      :is-show-delete="false"
    >
      <template #title>Логин</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.login }}
        </template>

        <template v-else>
          <YInput
            v-model="user.login"
            class="stable-contact-info__row-input minor"
            placeholder="Введите логин"
            :class="errorClass.login"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-3-input`"
            data-tour-id="StableContactInfo-Field-VvediteLogin-2"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo-4`"
      :data-tour-id="
        props.dataTourId ? `${props.dataTourId}-DateWork` : undefined
      "
      :is-show-delete="false"
    >
      <template #title>Дата приема на работу</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.dateUnWork }}
        </template>

        <template v-else>
          <YCalendar
            class="stable-contact-info__calendar stable-contact-info__calendar_small"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-4-Calendar`"
            :set-date="dateWorkUp"
            @change="handleChangeDateWorkUp"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo-5`"
      :data-tour-id="
        props.dataTourId ? `${props.dataTourId}-Birthday` : undefined
      "
      :is-show-delete="false"
    >
      <template #title>День рождения</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.birthday }}
        </template>

        <template v-else>
          <YCalendar
            class="stable-contact-info__calendar stable-contact-info__calendar_small"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-5-Calendar`"
            :set-date="birthday"
            @change="handleChangeBirthday"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      v-if="!isShow"
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo-6`"
      :data-tour-id="
        props.dataTourId ? `${props.dataTourId}-Password` : undefined
      "
      :is-show-delete="false"
    >
      <template #title>{{ passwordName }}</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user.newPassword }}
        </template>

        <template v-else>
          <YInput
            v-model="user.newPassword"
            class="stable-contact-info__row-input minor"
            placeholder="Введите пароль"
            :class="errorClass.newPassword"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-6-input`"
            data-tour-id="StableContactInfo-Field-VvediteParol-3"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      :can-edit="!isShow && hasAccess"
      :data-testid="`StableContactInfo-${state.id}-RowInfo`"
      :data-tour-id="
        props.dataTourId ? `${props.dataTourId}-Subdivision` : undefined
      "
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
            :class="errorClass.subdivisionId"
            :data-testid="`StableContactInfo-${state.id}-RowInfo-dropdown`"
            :default-option="currentSubdivision?.value"
            :options="optionsSubdivision"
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

const props = withDefaults(defineProps<IStableContactInfoProps>(), {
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
}
:deep(fieldset.input-yui-kit.stable-contact-info__row-input) {
  height: auto;
}

.stable-contact-info__row-dropdown {
  position: relative;
  --width: 13.90750499vw;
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
  border: 1px solid var(--status-errorDark);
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
  color: var(--text-primary);
}
</style>
