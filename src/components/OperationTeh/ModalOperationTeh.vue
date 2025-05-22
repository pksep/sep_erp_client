<template>
  <ModalRight
    class="modal-operation-teh"
    width="587px"
    :open
    data-testId="ModalOperationTeh"
    @unmount-close="handleCancel"
  >
    <template #title><slot /></template>

    <template #default>
      <div
        class="modal-operation-teh__content"
        data-testId="ModalOperationTeh-Content"
      >
        <div
          class="modal-operation-teh__block"
          data-testId="ModalOperationTeh-Content-Block-1"
        >
          <div
            class="modal-operation-teh__input-title"
            data-testId="ModalOperationTeh-Content-Block-1-Title"
          >
            Наименование:
          </div>
          <YInput
            class="minor modal-operation-teh__input"
            data-testId="ModalOperationTeh-Content-Block-1-Input"
            @change="checkNameExistingHandle"
            v-model="state.form.name"
            hide-clear-button
          />
        </div>

        <div
          class="modal-operation-teh__block"
          data-testId="ModalOperationTeh-Content-Block-2"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testId="ModalOperationTeh-Content-Block-2-Title"
          >
            Учёт выработки сотрудником в нормо-часах
          </div>

          <div
            class="modal-operation-teh__box"
            data-testId="ModalOperationTeh-Content-Block-2-box"
          >
            <label
              class="modal-operation-teh__label"
              data-testId="ModalOperationTeh-Content-Block-2-box-Label-1"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testId="ModalOperationTeh-Content-Block-2-box-Lable-1-text"
              >
                Подготовительное
              </div>

              <YCheckbox
                v-model="state.form.preparatory"
                data-testId="ModalOperationTeh-Content-Block-2-box-Label-1-checkbox"
                class="modal-operation-teh__checkbox"
              />
            </label>

            <label
              class="modal-operation-teh__label"
              data-testId="ModalOperationTeh-Content-Block-2-box-Label-2"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testId="ModalOperationTeh-Content-Block-2-box-Label-2-text"
              >
                Вспомогательное
              </div>

              <YCheckbox
                v-model="state.form.auxiliary"
                class="modal-operation-teh__checkbox"
                data-testId="ModalOperationTeh-Content-Block-2-box-Label-2-checkbox"
              />
            </label>

            <label
              class="modal-operation-teh__label"
              data-testId="ModalOperationTeh-Content-Block-2-box-Label-3"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testId="ModalOperationTeh-Content-Block-2-box-Label-3-text"
              >
                Основное
              </div>

              <YCheckbox
                v-model="state.form.main"
                data-testId="ModalOperationTeh-Content-Block-2-box-Label-3-checkbox"
                class="modal-operation-teh__checkbox"
              />
            </label>
          </div>
        </div>

        <div
          class="modal-operation-teh__block"
          data-testId="ModalOperationTeh-Content-Block-UseSection"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testId="ModalOperationTeh-Content-Block-UseSection-Title"
          >
            Используется в секциях
          </div>

          <div
            class="modal-operation-teh__box"
            data-testId="ModalOperationTeh-Content-Block-UseSection-box"
          >
            <label
              class="modal-operation-teh__label"
              data-testId="ModalOperationTeh-Content-Block-UseSection-box-Label-1"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testId="ModalOperationTeh-Content-Block-UseSection-box-Lable-1-text"
              >
                Металлообработка
              </div>

              <YCheckbox
                v-model="state.form.metaloworking"
                data-testId="ModalOperationTeh-Content-Block-UseSection-box-Label-1-checkbox"
                class="modal-operation-teh__checkbox"
              />
            </label>

            <label
              class="modal-operation-teh__label"
              data-testId="ModalOperationTeh-Content-Block-UseSection-box-Label-2"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testId="ModalOperationTeh-Content-Block-UseSection-box-Label-2-text"
              >
                Сборка
              </div>

              <YCheckbox
                v-model="state.form.assembly"
                class="modal-operation-teh__checkbox"
                data-testId="ModalOperationTeh-Content-Block-UseSection-box-Label-2-checkbox"
              />
            </label>

            <label
              class="modal-operation-teh__label"
              data-testId="ModalOperationTeh-Content-Block-UseSection-box-Label-3"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testId="ModalOperationTeh-Content-Block-UseSection-box-Label-3-text"
              >
                Склад
              </div>

              <YCheckbox
                v-model="state.form.sclad"
                data-testId="ModalOperationTeh-Content-Block-UseSection-box-Label-3-checkbox"
                class="modal-operation-teh__checkbox"
              />
            </label>
          </div>
        </div>

        <div
          class="modal-operation-teh__block"
          data-testId="ModalOperationTeh-Content-Block-3"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testId="ModalOperationTeh-Content-Block-3-Title"
          >
            Прочие параметры
          </div>

          <div
            class="modal-operation-teh__box"
            data-testId="ModalOperationTeh-Content-Block-3-Box"
          >
            <label
              class="modal-operation-teh__label"
              data-testId="ModalOperationTeh-Content-Block-3-Box-Lable-1"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testId="ModalOperationTeh-Content-Block-3-Box-Lable-text"
              >
                С ЧПУ
              </div>

              <YCheckbox
                v-model="state.form.CNC"
                class="modal-operation-teh__checkbox"
                data-testId="ModalOperationTeh-Content-Block-3-Box-Lable-checkbox"
              />
            </label>

            <div
              class="modal-operation-teh__row"
              data-testId="ModalOperationTeh-Content-Block-3-Box-row"
            >
              <label
                class="modal-operation-teh__label"
                data-testId="ModalOperationTeh-Content-Block-3-Box-row-label-1"
              >
                <div
                  class="modal-operation-teh__label-text"
                  data-testId="ModalOperationTeh-Content-Block-3-Box-row-label-1-text"
                >
                  Резка круга/профиля
                </div>

                <YRadio
                  v-model="state.form.cut"
                  name="cat"
                  class="modal-operation-teh__radio"
                  data-testId="ModalOperationTeh-Content-Block-3-Box-row-label-1-radio"
                  :value="OperationTehCutType.square"
                  @click="handleClickRadio(OperationTehCutType.square)"
                />
              </label>

              <label
                class="modal-operation-teh__label"
                data-testId="ModalOperationTeh-Content-Block-3-Box-row-label-2"
              >
                <div
                  class="modal-operation-teh__label-text"
                  data-testId="ModalOperationTeh-Content-Block-3-Box-row-label-2-text"
                >
                  Листовая резка
                </div>

                <YRadio
                  v-model="state.form.cut"
                  name="cat"
                  class="modal-operation-teh__radio"
                  data-testId="ModalOperationTeh-Content-Block-3-Box-row-label-2-radio"
                  :value="OperationTehCutType.list"
                  @click="handleClickRadio(OperationTehCutType.list)"
                />
              </label>
            </div>

            <YBaseFilter
              v-model="state.form.usersId"
              default-option="Не выбран"
              title="Ответственные:"
              :options="usersOptions"
              is-search
              is-posible-to-clear
              data-testId="ModalOperationTeh-Content-Block-3-Filter"
              class="modal-operation-teh__filter"
            />
          </div>
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-operation-teh__buttons"
        data-testId="ModalOperationTeh-BOttom"
      >
        <YButton
          class="modal-operation-teh__button"
          autofocus
          type="outline"
          data-testId="ModalOperationTeh-BOttom-Button-Cancle"
          @click="handleCancel"
        >
          Отменить
        </YButton>

        <YButton
          class="modal-operation-teh__button"
          data-testId="ModalOperationTeh-BOttom-Confirm"
          @click="handleSave"
        >
          Сохранить
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { IOptionWithHint } from '@/components/interface';
import {
  IModalOperationTehEmit,
  IModalOperationTehProps,
  IModalOperationTehForm
} from '@/components/OperationTeh/interface';
import { useOperationStore } from '@/stores/operation';
import ModalRight from '@/UI/ModalRight.vue';
import { checkNameExistingHandleUtilit, showMessage } from '@/utils';
import { OperationTehCutType } from '@/views/Settings/enum';
import { computed, onUnmounted, reactive, watch } from 'vue';

defineOptions({
  name: 'ModalOperationTeh'
});
const operationStore = useOperationStore();

const props = defineProps<IModalOperationTehProps>();
const emit = defineEmits<IModalOperationTehEmit>();

const users = computed(() => props.users);
const usersOptions = computed<IOptionWithHint[]>(() =>
  users.value.map(user => ({
    hint: user.initial,
    key: String(user.id),
    value: user.login
  }))
);

const state = reactive<{
  hashObjet: any;
  form: IModalOperationTehForm;
}>({
  hashObjet: {},
  form: {
    auxiliary: false,
    CNC: false,
    main: false,
    name: '',
    preparatory: false,
    cut: null,
    usersId: [],
    metaloworking: false,
    assembly: false,
    sclad: false
  }
});

const checkNameExistingHandle = async (): Promise<boolean> => {
  const result = await checkNameExistingHandleUtilit(
    state.form.name,
    state.hashObjet,
    () =>
      operationStore.checkNameExisting({
        name: state.form.name
      }),
    props.typeOperation?.id
  );

  return result;
};

const handleCancel = (): void => {
  emit('unmount-close');
};

const handleSave = async (): Promise<void> => {
  if (state.form.name.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'i');
    return;
  }
  const result = await checkNameExistingHandle();
  if (result) {
    state.hashObjet = {};
    emit('unmount-save', state.form);
  }
};

const handleClickRadio = (value: OperationTehCutType): void => {
  if (state.form.cut === value) state.form.cut = null;
};

onUnmounted(() => {
  state.hashObjet = {};
});

const setForm = (): void => {
  state.form = {
    auxiliary: Boolean(props.typeOperation?.helperTime),
    CNC: Boolean(props.typeOperation?.cpu),
    main: Boolean(props.typeOperation?.mainTime),
    name: props.typeOperation?.name || '',
    preparatory: Boolean(props.typeOperation?.preTime),
    cut: props.typeOperation?.list
      ? OperationTehCutType.list
      : props.typeOperation?.square
        ? OperationTehCutType.square
        : null,
    usersId: props.typeOperation?.users.map(user => String(user.id)) || [],
    metaloworking: Boolean(props.typeOperation?.metaloworking),
    assembly: Boolean(props.typeOperation?.assembly),
    sclad: Boolean(props.typeOperation?.sclad)
  };
};

watch(
  () => props.open,
  () => {
    if (props.open) setForm();
  }
);
</script>

<style scoped>
.modal-operation-teh__content,
.modal-operation-teh__block,
.modal-operation-teh__box {
  display: flex;
  flex-direction: column;
}

.modal-operation-teh__content {
  gap: 20px;
}

.modal-operation-teh__block {
  gap: 10px;
}

.modal-operation-teh__block-title {
  font-size: 18px;
}

.modal-operation-teh__box {
  padding: 20px;
  background-color: var(--blue15);
  border-radius: 10px;

  gap: 15px;
}

.modal-operation-teh__label {
  display: flex;
  align-items: center;
  gap: 10px;

  cursor: pointer;
}

.modal-operation-teh__label-text {
  font-size: 16px;
  line-height: 18px;
}

.modal-operation-teh__checkbox {
  margin: 0;
}

.modal-operation-teh__row {
  display: flex;
  gap: 20px;
}

.modal-operation-teh__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}
.modal-operation-teh__filter {
  --options-max-height: 280px;
}

:deep(fieldset.input-yui-kit input.input-yui-kit__input) {
  font-size: 14px;
  line-height: 21px;
}
</style>
