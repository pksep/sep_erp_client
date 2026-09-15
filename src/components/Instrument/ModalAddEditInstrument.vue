<template>
  <ModalRight
    class="modal-instrument"
    width="589px"
    :data-testid="dataTestid"
    :open
    @unmount-close="handleCancel"
    data-tour-id="ModalAddEditInstrument-Main"
    @unmount-support="startThisTour"
  >
    <template #title>
      {{ state.labelAction }} {{ state.labelType }} инструмента или оснастки
    </template>
    <template #default>
      <div
        class="modal-instrument__content"
        data-testid="ModalAddEditInstrument-Content"
      >
        <div
          v-if="props.parametrs.parent"
          class="modal-instrument__type"
          data-testid="ModalAddEditInstrument-Content-Type"
        >
          <span
            class="modal-instrument__span"
            data-testid="ModalAddEditInstrument-Content-Type-Span"
          >
            Тип:
          </span>
          {{ props.parametrs.parent.name }}
        </div>
        <div
          class="modal-instrument__label"
          data-testid="ModalAddEditInstrument-Content-Label"
        >
          <div
            class="modal-instrument__label-text"
            data-testid="ModalAddEditInstrument-Content-LabelText"
          >
            Наименование:
          </div>
          <YInput
            v-model="state.nameInstrument"
            class="minor"
            placeholder="Введите наименование"
            @change="checkNameExistingHandle"
            data-tour-id="ModalAddEditInstrument-Field-VvediteNaimenovanie-1"
          />
        </div>
        <div v-if="!props.parametrs.parent" class="modal-instrument__row">
          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Инструмент</div>
            <YRadio
              v-model="state.instanceType"
              class="modal-instrument__radio"
              name="instance"
              :value="InstansTypeInstrument.tools"
            />
          </div>
          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Оснастка</div>
            <YRadio
              v-model="state.instanceType"
              class="modal-instrument__radio"
              name="instance"
              :value="InstansTypeInstrument.accessories"
            />
          </div>
          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Мерительный инструмент</div>
            <YRadio
              v-model="state.instanceType"
              class="modal-instrument__radio"
              name="instance"
              :value="InstansTypeInstrument.measuringTools"
            />
          </div>
        </div>
      </div>
    </template>
    <template #bottom>
      <div
        v-if="state.hasAcess"
        class="modal-instrument__buttons"
        data-testid="ModalAddEditInstrument-Content-Buttons"
      >
        <YButton
          data-testid="ModalAddEditInstrument-Content-Buttons-Button-1"
          type="outline"
          autofocus
          @click="handleCancel"
          data-tour-id="ModalAddEditInstrument-Button-Otmenit-1"
          >Отменить</YButton
        >
        <YButton
          data-testid="ModalAddEditInstrument-Content-Buttons-Button-2"
          @click="handleSave"
          data-tour-id="ModalAddEditInstrument-Button-Sohranit-2"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { modalAddEditInstrumentTour } from './modal-add-edit-instrument.tour';import { useAuthStore } from '@/stores/auth';import { computed, ComputedRef, reactive, watch } from 'vue';import {  IModalAddEditInstrumentProps,  IModalTypeEmit} from '@/components/Instrument/interfaces/interfaces';import ModalRight from '@/UI/ModalRight.vue';import { InstansTypeInstrument } from '@pksep/zod-shared';import { checkNameExistingHandleUtilit, showMessage } from '@/utils';import { ActionsEnum } from '@/layouts/enums/enums';import { isClientError } from '@pksep/reqi';import useInstrument from '@/api/instrument';defineOptions({  name: 'ModalAddEditInstrument'});const authStore = useAuthStore();const { fetchCheckInstrumentNameExisting } = useInstrument();const props = defineProps<IModalAddEditInstrumentProps>();const emit = defineEmits<IModalTypeEmit>();const state = reactive<{  hashObjet: any;  nameInstrument: string;  instanceType: InstansTypeInstrument;  labelAction: ComputedRef<string>;  labelType: ComputedRef<string>;  hasAcess: ComputedRef<boolean>;}>({  hashObjet: {},  nameInstrument: '',  instanceType:    props.parametrs?.data?.instance_type || InstansTypeInstrument.tools,  hasAcess: authStore.hasRoleAccess('baseTools', 'changeEverything'),  labelAction: computed(() => {    let label: 'Создание' | 'Редактирование' = 'Создание';    if (props.parametrs?.type !== ActionsEnum.create) label = 'Редактирование';    return label;  }),  labelType: computed(() => {    let label: 'типа' | 'подтипа' = 'типа';    if (props.parametrs.parent) label = 'подтипа';    return label;  })});watch(  () => props.open,  () => {    if (props.open) {      state.nameInstrument = props.parametrs?.data?.name || '';    } else {      state.hashObjet = {};    }  });/** Проверяет уникальность введённого наименования инструмента. */const checkNameExistingHandle = async (): Promise<boolean> => {  // Передаём утилите прямой API-запрос и текущее состояние формы.  const result = await checkNameExistingHandleUtilit(    state.nameInstrument,    state.hashObjet,    () =>      fetchCheckInstrumentNameExisting({        name: state.nameInstrument,        type: props.parametrs.instrument      }),    props.parametrs?.data?.id  );  // Возвращаем результат проверки обработчику сохранения.  return result;};const handleCancel = (): void => {  emit('unmount-close');};const handleSave = async (): Promise<void> => {  if (state.nameInstrument.length < 3) {    showMessage('', 'Слишком короткое наименование', 'w');    return;  }  try {    const result = await checkNameExistingHandle();    if (result) {      emit('unmount-action', {        action: props.parametrs.type,        instance_type: state.instanceType,        name: state.nameInstrument,        type: props.parametrs.instrument      });      emit('unmount-close');    }  } catch (error) {    if (isClientError(error)) {      showMessage('', error.message, 'e');      return;    }    throw error;  }};const { startThisTour } = useTour(  'modal-add-edit-instrument-tour',  modalAddEditInstrumentTour);
</script>
<style scoped>
.modal-instrument__content,
.modal-instrument__label,
.modal-instrument__radios {
  display: flex;
  flex-direction: column;
}
.modal-instrument__content {
  gap: 20px;
}
.modal-instrument__label {
  gap: 10px;
}
.modal-instrument__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
.modal-instrument__type {
  font-size: 18px;
}
.modal-instrument__span {
  color: var(--text-brand);
}
.modal-instrument__row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
.modal-instrument__label-radio {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 16px;
}
</style>
<template>
  <ModalRight
    class="modal-instrument"
    width="589px"
    :data-testid="dataTestid"
    :open
    @unmount-close="handleCancel"
  >
    <template #title>
      {{ state.labelAction }} {{ state.labelType }} инструмента или оснастки
    </template>
    <template #default>
      <div
        class="modal-instrument__content"
        data-testid="ModalAddEditInstrument-Content"
      >
        <div
          v-if="props.parametrs.parent"
          class="modal-instrument__type"
          data-testid="ModalAddEditInstrument-Content-Type"
        >
          <span
            class="modal-instrument__span"
            data-testid="ModalAddEditInstrument-Content-Type-Span"
          >
            Тип:
          </span>
          {{ props.parametrs.parent.name }}
        </div>
        <div
          class="modal-instrument__label"
          data-testid="ModalAddEditInstrument-Content-Label"
        >
          <div
            class="modal-instrument__label-text"
            data-testid="ModalAddEditInstrument-Content-LabelText"
          >
            Наименование:
          </div>
          <YInput
            v-model="state.nameInstrument"
            class="minor"
            placeholder="Введите наименование"
            @change="checkNameExistingHandle"
          />
        </div>
        <div v-if="!props.parametrs.parent" class="modal-instrument__row">
          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Инструмент</div>
            <YRadio
              v-model="state.instanceType"
              class="modal-instrument__radio"
              name="instance"
              :value="InstansTypeInstrument.tools"
            />
          </div>
          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Оснастка</div>
            <YRadio
              v-model="state.instanceType"
              class="modal-instrument__radio"
              name="instance"
              :value="InstansTypeInstrument.accessories"
            />
          </div>
          <div class="modal-instrument__label-radio">
            <div class="modal-instrument__name">Мерительный инструмент</div>
            <YRadio
              v-model="state.instanceType"
              class="modal-instrument__radio"
              name="instance"
              :value="InstansTypeInstrument.measuringTools"
            />
          </div>
        </div>
      </div>
    </template>
    <template #bottom>
      <div
        class="modal-instrument__buttons"
        data-testid="ModalAddEditInstrument-Content-Buttons"
      >
        <YButton
          data-testid="ModalAddEditInstrument-Content-Buttons-Button-1"
          type="outline"
          autofocus
          @click="handleCancel"
          >Отменить</YButton
        >
        <YButton
          v-permission-disabled="savePermission"
          data-testid="ModalAddEditInstrument-Content-Buttons-Button-2"
          @click="handleSave"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { usePermissionsStore } from '@/stores/permissions';import { computed, ComputedRef, reactive, watch } from 'vue';import {  IModalAddEditInstrumentProps,  IModalTypeEmit} from '@/components/Instrument/interfaces/interfaces';import ModalRight from '@/UI/ModalRight.vue';import { InstansTypeInstrument } from '@pksep/zod-shared';import { checkNameExistingHandleUtilit, showMessage } from '@/utils';import { ActionsEnum } from '@/layouts/enums/enums';import { isClientError } from '@pksep/reqi';import useInstrument from '@/api/instrument';import { SETTINGS_TOOLS_PERMISSIONS } from '@/utils/permissions/permission-policies';defineOptions({  name: 'ModalAddEditInstrument'});const permissionsStore = usePermissionsStore();const { fetchCheckInstrumentNameExisting } = useInstrument();const props = defineProps<IModalAddEditInstrumentProps>();const emit = defineEmits<IModalTypeEmit>();const state = reactive<{  hashObjet: any;  nameInstrument: string;  instanceType: InstansTypeInstrument;  labelAction: ComputedRef<string>;  labelType: ComputedRef<string>;}>({  hashObjet: {},  nameInstrument: '',  instanceType:    props.parametrs?.data?.instance_type || InstansTypeInstrument.tools,  labelAction: computed(() => {    let label: 'Создание' | 'Редактирование' = 'Создание';    if (props.parametrs?.type !== ActionsEnum.create) label = 'Редактирование';    return label;  }),  labelType: computed(() => {    let label: 'типа' | 'подтипа' = 'типа';    if (props.parametrs.parent) label = 'подтипа';    return label;  })});/** Возвращает разрешение сохранения для текущего режима модального окна. */const savePermission = computed(() =>  props.parametrs?.type === ActionsEnum.update    ? SETTINGS_TOOLS_PERMISSIONS.update    : SETTINGS_TOOLS_PERMISSIONS.create);watch(  () => props.open,  () => {    if (props.open) {      state.nameInstrument = props.parametrs?.data?.name || '';    } else {      state.hashObjet = {};    }  });/** Проверяет уникальность введённого наименования инструмента. */const checkNameExistingHandle = async (): Promise<boolean> => {  // Передаём утилите прямой API-запрос и текущее состояние формы.  const result = await checkNameExistingHandleUtilit(    state.nameInstrument,    state.hashObjet,    () =>      fetchCheckInstrumentNameExisting({        name: state.nameInstrument,        type: props.parametrs.instrument      }),    props.parametrs?.data?.id  );  // Возвращаем результат проверки обработчику сохранения.  return result;};const handleCancel = (): void => {  emit('unmount-close');};const handleSave = async (): Promise<void> => {  // Программный вызов не должен отправлять данные без права текущей роли.  if (!permissionsStore.canRequirement(savePermission.value)) return;  if (state.nameInstrument.length < 3) {    showMessage('', 'Слишком короткое наименование', 'w');    return;  }  try {    const result = await checkNameExistingHandle();    if (result) {      emit('unmount-action', {        action: props.parametrs.type,        instance_type: state.instanceType,        name: state.nameInstrument,        type: props.parametrs.instrument      });      emit('unmount-close');    }  } catch (error) {    if (isClientError(error)) {      showMessage('', error.message, 'e');      return;    }    throw error;  }};
</script>
<style scoped>
.modal-instrument__content,
.modal-instrument__label,
.modal-instrument__radios {
  display: flex;
  flex-direction: column;
}
.modal-instrument__content {
  gap: 20px;
}
.modal-instrument__label {
  gap: 10px;
}
.modal-instrument__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
.modal-instrument__type {
  font-size: 18px;
}
.modal-instrument__span {
  color: var(--text-brand);
}
.modal-instrument__row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
.modal-instrument__label-radio {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 16px;
}
</style>
