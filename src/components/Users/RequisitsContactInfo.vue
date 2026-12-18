<template>
  <UserContactInfo
    class="requisits-contact-info"
    data-testid="UsersBlock-Block-2-ContactInfo-2"
    :can-create="(isEdit || isCreated) && hasAccess"
    :data-tour-id="props.dataTourId"
    @unmount-create="unmountsCreateAdditionalInfo"
  >
    <UserRowInfo
      data-testid="UsersBlock-Block-2-ContactInfo-2-RowInfo-1"
      :can-edit="!isShow && hasAccess"
      :data-tour-id="props.dataTourId ? `${props.dataTourId}-Phone` : undefined"
    >
      <template #title>{{
        $tt(`staff.requisites`, user?.requisites?.[0]?.title.type)
      }}</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user?.requisites?.[0]?.value }}
        </template>

        <template v-else>
          <YInput
            v-model="user.requisites[0].value"
            class="requisits-contact-info__row-input secondary"
            data-testid="UsersBlock-Block-2-ContactInfo-2-RowInfo-1-Input"
            data-tour-id="RequisitsContactInfo-Field-VvediteNomer-1"
            placeholder="Введите номер"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      data-testid="UsersBlock-WorkPhone"
      :can-edit="!isShow && hasAccess"
    >
      <template #title>{{ $tt('staff.requisites', WORK_PHONE_KEY) }}</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ formatWorkPhone(workPhone) ?? workPhone }}
        </template>
        <YInput
          v-else
          v-model="workPhone"
          class="requisits-contact-info__row-input secondary"
          data-testid="UsersBlock-WorkPhone-Input"
          :aria-label="$tt('staff.requisites', WORK_PHONE_KEY)"
          :type="TextFieldEnum.tel"
          placeholder="Введите номер"
          @input.capture="maskWorkPhoneInput($event, workPhone)"
        />
      </template>
    </UserRowInfo>

    <UserRowInfo
      data-testid="UsersBlock-Block-2-ContactInfo-2-RowInfo-5"
      :can-edit="!isShow && hasAccess"
      :data-tour-id="
        props.dataTourId ? `${props.dataTourId}-AddressProps` : undefined
      "
    >
      <template #title>{{
        $tt(`staff.requisites`, user?.requisites?.[4]?.title.type)
      }}</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user?.requisites?.[4]?.value }}
        </template>

        <template v-else>
          <YInput
            v-model="user.requisites[4].value"
            class="requisits-contact-info__row-input secondary"
            data-testid="UsersBlock-Block-2-ContactInfo-2-RowInfo-5-Input"
            data-tour-id="RequisitsContactInfo-Field-VvediteAdres-2"
            placeholder="Введите адрес"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      data-testid="UsersBlock-Block-2-ContactInfo-2-RowInfo-4"
      :can-edit="!isShow && hasAccess"
      :data-tour-id="
        props.dataTourId ? `${props.dataTourId}-Address` : undefined
      "
    >
      <template #title>{{
        $tt(`staff.requisites`, user?.requisites?.[3]?.title.type)
      }}</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user?.requisites?.[3]?.value }}
        </template>

        <template v-else>
          <YInput
            v-model="user.requisites[3].value"
            class="requisits-contact-info__row-input secondary"
            data-testid="UsersBlock-Block-2-ContactInfo-2-RowInfo-4-Input"
            data-tour-id="RequisitsContactInfo-Field-VvediteAdres-3"
            placeholder="Введите адрес"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      data-testid="UsersBlock-Block-2-ContactInfo-2-RowInfo-2"
      :can-edit="!isShow && hasAccess"
      :data-tour-id="props.dataTourId ? `${props.dataTourId}-Email` : undefined"
    >
      <template #title>{{
        $tt(`staff.requisites`, user?.requisites?.[1]?.title.type)
      }}</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user?.requisites?.[1]?.value }}
        </template>

        <template v-else>
          <YInput
            v-model="user.requisites[1].value"
            class="requisits-contact-info__row-input secondary"
            data-testid="UsersBlock-Block-2-ContactInfo-2-RowInfo-2-Input"
            data-tour-id="RequisitsContactInfo-Field-VveditePochtu-4"
            placeholder="Введите почту"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      ref="userRowInfoRef"
      data-testid="UsersBlock-Block-2-ContactInfo-2-RowInfo-3"
      :can-edit="!isShow && hasAccess"
      :data-tour-id="
        props.dataTourId ? `${props.dataTourId}-Telegram` : undefined
      "
    >
      <template #title>{{
        $tt(`staff.requisites`, user?.requisites?.[2]?.title.type)
      }}</template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ user?.requisites?.[2]?.value }}
        </template>

        <template v-else>
          <YInput
            v-model="user.requisites[2].value"
            class="requisits-contact-info__row-input secondary"
            data-testid="UsersBlock-Block-2-ContactInfo-2-RowInfo-3-Input"
            data-tour-id="RequisitsContactInfo-Field-VvediteNik-5"
            placeholder="Введите ник"
          />
        </template>
      </template>
    </UserRowInfo>

    <UserRowInfo
      v-for="(info, idx) in optionalRequisited"
      :key="idx"
      type="additional"
      can-delete
      :can-edit="!isShow && hasAccess"
      :data-testid="`UsersBlock-Block-2-ContactInfo-2-RowInfo-${idx + 5}`"
      :data-tour-id="
        props.dataTourId ? `${props.dataTourId}-Additional` : undefined
      "
      @unmount-delete="unmountsDeleteAdditionalInfo(info)"
    >
      <template #title>
        <template v-if="isShow || !hasAccess">
          {{ $tt('staff.requisites', info.title.type) }}
        </template>

        <template v-else>
          <YDropdown
            class="requisits-contact-info__row-dropdown requisits-contact-info__row-dropdown_default requisits-contact-info__row-dropdown_small"
            :data-testid="`UsersBlock-Block-2-ContactInfo-2-RowInfo-${idx + 5}-dropdown`"
            :default-option="$tt('staff.requisites', info.title.type)"
            :options="optionsRequisits"
            @change="type => unmountsChangeRequisitType(info, type)"
          />
        </template>
      </template>

      <template #default>
        <template v-if="isShow || !hasAccess">
          {{ info.value }}
        </template>

        <template v-else>
          <YInput
            v-model="info.value"
            class="requisits-contact-info__row-input secondary"
            data-tour-id="RequisitsContactInfo-Field-Pole6-6"
            :data-testid="`UsersBlock-Block-2-ContactInfo-2-RowInfo-${idx + 5}-Input`"
            :placeholder="getPlaceholderType(info.title.type)"
          />
        </template>
      </template>
    </UserRowInfo>
  </UserContactInfo>
</template>

<script setup lang="ts">
import {
  IRequisitsContactInfoEmit,
  IRequisitsContactInfoProps
} from '@/components/Users/interfaces/interfaces';
import UserContactInfo from '@/components/Users/UserContactInfo.vue';
import UserRowInfo from '@/components/Users/UserRowInfo.vue';
import {
  findWorkPhone,
  formatWorkPhone,
  maskWorkPhoneInput,
  WORK_PHONE_KEY
} from './work-phone';
import changeStyleProperties from '@/utils/changeStyleProperties';
import {
  EnumRequisitesUserType,
  RequisiteUserZodType
} from '@pksep/zod-shared';
import { TextFieldEnum, type OptionsObject } from '@pksep/yui';
import {
  ComponentInternalInstance,
  computed,
  getCurrentInstance,
  onMounted,
  reactive,
  useId,
  useTemplateRef
} from 'vue';

defineOptions({
  name: 'RequisitsContactInfo'
});

const props = withDefaults(defineProps<IRequisitsContactInfoProps>(), {
  isShow: true,
  isCreated: false,
  isEdit: false
});

const emit = defineEmits<IRequisitsContactInfoEmit>();

const workPhoneRequisite = computed(() => findWorkPhone(props.user.requisites));

const workPhone = computed<string>({
  /** Возвращает текущее значение поля в форме. */
  get: (): string => {
    const saved = workPhoneRequisite.value?.value ?? '';
    return formatWorkPhone(saved) ?? saved;
  },

  /** Сохраняет поле в составе контактов и удаляет пустую запись. */
  set: (value: string): void => {
    const requisites = props.user.requisites;
    const existing = workPhoneRequisite.value;
    if (existing) {
      if (value.trim()) existing.value = value;
      else requisites.splice(requisites.indexOf(existing), 1);
      return;
    }

    if (value.trim()) {
      requisites.push({
        title: { type: EnumRequisitesUserType.phone, value: WORK_PHONE_KEY },
        value
      });
    }
  }
});

/** Показывает дополнительные контакты ниже основных полей. */
const optionalRequisited = computed<RequisiteUserZodType[]>(() =>
  (props.user.requisites ?? [])
    .slice(5)
    .filter(info => info !== workPhoneRequisite.value)
);

const optionsRequisits = computed<OptionsObject[]>(() => {
  const result: OptionsObject[] = [];
  for (const [key, value] of Object.entries(EnumRequisitesUserType)) {
    if (key === 'other') continue;

    result.push({
      key,
      value: $tt('staff.requisites', value)
    });
  }

  const sortOrder: string[] = [
    EnumRequisitesUserType.phone,
    EnumRequisitesUserType.email,
    EnumRequisitesUserType.addres,
    EnumRequisitesUserType.adressProps,
    EnumRequisitesUserType.telegram,
    EnumRequisitesUserType.other
  ];

  result.sort(
    (a, b) =>
      sortOrder.indexOf(EnumRequisitesUserType[a.key]) -
      sortOrder.indexOf(EnumRequisitesUserType[b.key])
  );
  return result;
});

const state = reactive<{
  id: string;
  instance: ComponentInternalInstance;
}>({
  id: useId(),
  instance: getCurrentInstance()
});

const userRowInfoRef =
  useTemplateRef<InstanceType<typeof UserRowInfo>>('userRowInfoRef');

const unmountsCreateAdditionalInfo = (): void => {
  emit('unmount-create-additional-info');
};

const unmountsDeleteAdditionalInfo = (info: RequisiteUserZodType): void => {
  emit('unmount-delete-additional-info', info);
};

const unmountsChangeRequisitType = (
  requisiteObj: RequisiteUserZodType,
  type: EnumRequisitesUserType
): void => {
  emit('unmount-change-requisit-type', requisiteObj, type);
};

const $tt = state.instance.appContext.config.globalProperties.$tt;

const getPlaceholderType = (type: EnumRequisitesUserType): string => {
  switch (type) {
    case EnumRequisitesUserType.phone:
      return 'Введите телефон';

    case EnumRequisitesUserType.addres:
      return 'Введите адрес';

    case EnumRequisitesUserType.adressProps:
      return 'Введите адрес';

    case EnumRequisitesUserType.email:
      return 'Введите почту';

    case EnumRequisitesUserType.telegram:
      return 'Введите ник';

    default:
      return 'Введите наименование';
  }
};

const setDropDownWidth = (): void => {
  if (userRowInfoRef.value && userRowInfoRef.value.titleRef) {
    const widthTitle = userRowInfoRef.value.titleRef.clientWidth;

    changeStyleProperties({
      '--dropdown-width': widthTitle - 10.5 + 'px'
    });
  }
};

const resize = new ResizeObserver(() => {
  setDropDownWidth();
});

onMounted(() => {
  setDropDownWidth();

  if (userRowInfoRef.value?.titleRef) {
    resize.observe(userRowInfoRef.value.titleRef);
  }
});
</script>

<style scoped>
:deep(fieldset.input-yui-kit.requisits-contact-info__row-input) {
  height: auto;
}

.requisits-contact-info__row-dropdown {
  position: relative;
  --width: 13.90750499vw;
}

.requisits-contact-info__row-dropdown :deep(.icon-yui-kit) {
  flex-shrink: 0;
}
.requisits-contact-info__row-dropdown.requisits-contact-info__row-dropdown_small {
  --width: 100%;
}

.requisits-contact-info__row-dropdown.requisits-contact-info__row-dropdown_small
  :deep(.select-list-yui-kit__list) {
  width: 100%;
  max-width: var(--dropdown-width, 100%);
}

.requisits-contact-info__row-dropdown.requisits-contact-info__row-dropdown_small
  :deep(.select-list-yui-kit__current) {
  padding: 0 5px;
}

@media (min-width: 1921px) {
  .requisits-contact-info__row-dropdown {
    --width: 15.75750499vw;
  }
}

.requisits-contact-info__row-dropdown_default {
  font-weight: 400;
}

.requisits-contact-info__row-dropdown :deep(.select-list-yui-kit__list) {
  max-height: 160px;
}
.requisits-contact-info__row-dropdown :deep(.dropdown-yui-kit__text) {
  padding: 6.5px 0;
}

.requisits-contact-info__row-dropdown.select-list-yui-kit.error
  :deep(.select-list-yui-kit__current) {
  border: 1px solid var(--status-errorDark);
}

:deep(
    .requisits-contact-info__calendar_small .date-picker-yui-kit__header-btn
  ) {
  padding: 3px 10px;
}

:deep(
    .requisits-contact-info__calendar_small
      .date-picker-yui-kit__header-btn
      .button-yui-kit
  ) {
  min-height: auto;
  padding: 0;
}

:deep(
    .requisits-contact-info__calendar_small
      .date-picker-yui-kit__header-btn
      .button-yui-kit
      > svg
  ) {
  width: 24px;
  height: 24px;
  color: var(--text-primary);
}
</style>
