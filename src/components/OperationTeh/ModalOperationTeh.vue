<template>
  <ModalRight
    class="modal-operation-teh"
    width="587px"
    @unmount-close="handleCancel"
  >
    <template #title><slot /></template>

    <template #default>
      <div class="modal-operation-teh__content">
        <div class="modal-operation-teh__block">
          <div class="modal-operation-teh__input-title">Наименование:</div>
          <YInput class="minor" v-model="form.name" />
        </div>

        <div class="modal-operation-teh__block">
          <div class="modal-operation-teh__block-title">
            Учёт выработки сотрудником в нормо-часах
          </div>

          <div class="modal-operation-teh__box">
            <label class="modal-operation-teh__label">
              <div class="modal-operation-teh__label-text">
                Подготовительное
              </div>

              <YCheckbox
                v-model="form.preparatory"
                class="modal-operation-teh__checkbox"
              />
            </label>

            <label class="modal-operation-teh__label">
              <div class="modal-operation-teh__label-text">Вспомогательное</div>

              <YCheckbox
                v-model="form.auxiliary"
                class="modal-operation-teh__checkbox"
              />
            </label>

            <label class="modal-operation-teh__label">
              <div class="modal-operation-teh__label-text">Основное</div>

              <YCheckbox
                v-model="form.main"
                class="modal-operation-teh__checkbox"
              />
            </label>
          </div>
        </div>

        <div class="modal-operation-teh__block">
          <div class="modal-operation-teh__block-title">Прочие параметры</div>

          <div class="modal-operation-teh__box">
            <label class="modal-operation-teh__label">
              <div class="modal-operation-teh__label-text">С ЧПУ</div>

              <YCheckbox
                v-model="form.CNC"
                class="modal-operation-teh__checkbox"
              />
            </label>

            <div class="modal-operation-teh__row">
              <label class="modal-operation-teh__label">
                <div class="modal-operation-teh__label-text">
                  Резка круга/профиля
                </div>

                <YRadio
                  v-model="form.cut"
                  name="cat"
                  class="modal-operation-teh__radio"
                  :value="operationTehCutType.square"
                />
              </label>

              <label class="modal-operation-teh__label">
                <div class="modal-operation-teh__label-text">
                  Листовая резка
                </div>

                <YRadio
                  v-model="form.cut"
                  name="cat"
                  class="modal-operation-teh__radio"
                  :value="operationTehCutType.list"
                />
              </label>
            </div>

            <YBaseFilter
              v-model="form.usersId"
              default-option="не выбран"
              title="Ответственный"
              :options="usersOptions"
              is-posible-to-clear
            />
          </div>
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="modal-operation-teh__buttons">
        <YButton
          class="modal-operation-teh__button"
          autofocus
          type="outline"
          @click="handleCancel"
        >
          Отменить
        </YButton>

        <YButton class="modal-operation-teh__button" @click="handleSave">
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
import ModalRight from '@/UI/ModalRight.vue';
import { showMessage } from '@/utils';
import {
  operationTehCutType,
  OperationTehTypeEntity
} from '@/views/Settings/enum';
import { computed, ref, watchEffect } from 'vue';

defineOptions({
  name: 'ModalOperationTeh'
});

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

const form = ref<IModalOperationTehForm>({
  auxiliary: false,
  CNC: false,
  main: false,
  name: '',
  preparatory: false,
  cut: operationTehCutType.square,
  usersId: []
});

watchEffect(() => {
  if (props.typeOperation && props.typeEntity === OperationTehTypeEntity.edit) {
    const cut: operationTehCutType = props.typeOperation.list
      ? operationTehCutType.list
      : operationTehCutType.square;
    form.value = {
      auxiliary: Boolean(props.typeOperation.helperTime),
      CNC: Boolean(props.typeOperation.cpu),
      cut: cut,
      main: Boolean(props.typeOperation.MainTime),
      name: props.typeOperation.name,
      preparatory: Boolean(props.typeOperation.preTime),
      usersId: props.typeOperation.users.map(user => String(user.id))
    };
  } else {
    form.value = {
      auxiliary: false,
      CNC: false,
      main: false,
      name: '',
      preparatory: false,
      cut: operationTehCutType.square,
      usersId: []
    };
  }
});

const handleCancel = (): void => {
  emit('unmount-close');
};

const handleSave = (): void => {
  if (form.value.name.length < 2) {
    showMessage('', 'Слишком короткое наименование', 'i');
    return;
  }

  emit('unmount-save', form.value);
};
</script>

<style scoped>
.modal-operation-teh {
}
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

.modal-operation-teh__input-title {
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

.modal-operation-teh__button {
}
</style>
