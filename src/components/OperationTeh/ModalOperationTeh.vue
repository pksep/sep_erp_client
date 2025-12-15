<template>
  <ModalRight
    class="modal-operation-teh"
    data-testid="ModalOperationTeh"
    width="587px"
    :open
    @unmount-close="handleCancel"
  >
    <template #title><slot /></template>

    <template #default>
      <div
        class="modal-operation-teh__content"
        data-testid="ModalOperationTeh-Content"
      >
        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-1"
        >
          <div
            class="modal-operation-teh__input-title"
            data-testid="ModalOperationTeh-Content-Block-1-Title"
          >
            Наименование:
          </div>
          <YInput
            v-model="state.form.name"
            class="minor modal-operation-teh__input"
            data-testid="ModalOperationTeh-Content-Block-1-Input"
            placeholder="Введите наименование"
            @change="checkNameExistingHandle"
            hide-clear-button
          />
        </div>

        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-2"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testid="ModalOperationTeh-Content-Block-2-Title"
          >
            Учёт выработки сотрудником в нормо-часах
          </div>

          <div
            class="modal-operation-teh__box"
            data-testid="ModalOperationTeh-Content-Block-2-box"
          >
            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-2-box-Label-1"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-2-box-Lable-1-text"
              >
                Подготовительное
              </div>

              <YCheckbox
                v-model="state.form.preparatory"
                class="modal-operation-teh__checkbox"
                data-testid="ModalOperationTeh-Content-Block-2-box-Label-1-checkbox"
              />
            </label>

            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-2-box-Label-2"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-2-box-Label-2-text"
              >
                Вспомогательное
              </div>

              <YCheckbox
                v-model="state.form.auxiliary"
                class="modal-operation-teh__checkbox"
                data-testid="ModalOperationTeh-Content-Block-2-box-Label-2-checkbox"
              />
            </label>

            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-2-box-Label-3"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-2-box-Label-3-text"
              >
                Основное
              </div>

              <YCheckbox
                v-model="state.form.main"
                class="modal-operation-teh__checkbox"
                data-testid="ModalOperationTeh-Content-Block-2-box-Label-3-checkbox"
              />
            </label>
          </div>
        </div>

        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-3"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testid="ModalOperationTeh-Content-Block-3-Title"
          >
            Прочие параметры
          </div>

          <div
            class="modal-operation-teh__box"
            data-testid="ModalOperationTeh-Content-Block-3-Box"
          >
            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-3-Box-Lable-1"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-3-Box-Lable-text"
              >
                С ЧПУ
              </div>

              <YCheckbox
                v-model="state.form.CNC"
                class="modal-operation-teh__checkbox"
                data-testid="ModalOperationTeh-Content-Block-3-Box-Lable-checkbox"
              />
            </label>

            <div
              class="modal-operation-teh__row"
              data-testid="ModalOperationTeh-Content-Block-3-Box-row"
            >
              <label
                class="modal-operation-teh__label"
                data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-1"
              >
                <div
                  class="modal-operation-teh__label-text"
                  data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-1-text"
                >
                  Резка круга/профиля
                </div>

                <YRadio
                  v-model="state.form.cut"
                  class="modal-operation-teh__radio"
                  data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-1-radio"
                  name="cat"
                  :value="OperationTehCutType.square"
                  @click="handleClickRadio(OperationTehCutType.square)"
                />
              </label>

              <label
                class="modal-operation-teh__label"
                data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-2"
              >
                <div
                  class="modal-operation-teh__label-text"
                  data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-2-text"
                >
                  Листовая резка
                </div>

                <YRadio
                  v-model="state.form.cut"
                  class="modal-operation-teh__radio"
                  data-testid="ModalOperationTeh-Content-Block-3-Box-row-label-2-radio"
                  name="cat"
                  :value="OperationTehCutType.list"
                  @click="handleClickRadio(OperationTehCutType.list)"
                />
              </label>
            </div>

            <YBaseFilter
              v-model="state.form.usersId"
              class="modal-operation-teh__filter"
              data-testid="ModalOperationTeh-Content-Block-3-Filter"
              default-option="Не выбран"
              title="Ответственные:"
              is-posible-to-clear
              is-search
              :options="usersOptions"
            />
          </div>
        </div>

        <div
          class="modal-operation-teh__block"
          data-testid="ModalOperationTeh-Content-Block-UseSection"
        >
          <div
            class="modal-operation-teh__block-title"
            data-testid="ModalOperationTeh-Content-Block-UseSection-Title"
          >
            Распределение времени
          </div>

          <div
            class="modal-operation-teh__box"
            data-testid="ModalOperationTeh-Content-Block-UseSection-box"
          >
            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-2"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-2-text"
              >
                Подготовительное время (мин)
              </div>

              <YInputNumber
                v-model="state.form.preTimeMinute"
                class="modal-operation-teh__checkbox"
                data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-2-input"
                style="width: 100px"
              />
            </label>

            <label
              class="modal-operation-teh__label"
              data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-3"
            >
              <div
                class="modal-operation-teh__label-text"
                data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-3-text"
              >
                Вспомогательное время (мин)
              </div>

              <YInputNumber
                v-model="state.form.helperTimeMinute"
                data-testid="ModalOperationTeh-Content-Block-UseSection-box-Label-3-input"
                style="width: 100px"
              />
            </label>
          </div>
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-operation-teh__buttons"
        data-testid="ModalOperationTeh-BOttom"
      >
        <YButton
          class="modal-operation-teh__button"
          data-testid="ModalOperationTeh-BOttom-Button-Cancle"
          type="outline"
          autofocus
          @click="handleCancel"
        >
          Отменить
        </YButton>

        <YButton
          class="modal-operation-teh__button"
          data-testid="ModalOperationTeh-BOttom-Confirm"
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
import { computed, reactive, watch } from 'vue';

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
    sclad: false,
    preTimeMinute: 0,
    helperTimeMinute: 0
  }
});

watch(
  () => props.open,
  () => {
    if (props.open) setForm();
    else {
      state.hashObjet = {};
      state.form.name = '';
    }
  }
);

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
    emit('unmount-save', state.form);
  }
};

const handleClickRadio = (value: OperationTehCutType): void => {
  if (state.form.cut === value) state.form.cut = null;
};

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
    sclad: Boolean(props.typeOperation?.sclad),
    preTimeMinute: Number(props.typeOperation?.preTimeMinute || 0),
    helperTimeMinute: Number(props.typeOperation?.helperTimeMinute || 0)
  };
};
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
  background-color: var(--background-light-color);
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
