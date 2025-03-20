<template>
  <ModalRight v-bind="props" class="modal-operation-teh">
    <template #title><slot /></template>

    <template #default>
      <div class="modal-operation-teh__content">
        <div class="modal-operation-teh__block">
          <div class="modal-operation-teh__input-title">Наименование:</div>
          <YInput />
        </div>

        <div class="modal-operation-teh__block">
          <div class="modal-operation-teh__block-title">
            Учёт выработки сотрудником в нормо-часах
          </div>

          <div class="modal-operation-teh__box">
            <label class="modal-operation-teh__label">
              <p class="modal-operation-teh__label-text"></p>
              <YCheckbox class="modal-operation-teh__checkbox" />
            </label>

            <label class="modal-operation-teh__label">
              <p class="modal-operation-teh__label-text"></p>
              <YCheckbox class="modal-operation-teh__checkbox" />
            </label>

            <label class="modal-operation-teh__label">
              <p class="modal-operation-teh__label-text"></p>
              <YCheckbox class="modal-operation-teh__checkbox" />
            </label>
          </div>
        </div>

        <div class="modal-operation-teh__block">
          <div class="modal-operation-teh__block-title">Прочие параметры</div>

          <div class="modal-operation-teh__box">
            <label class="modal-operation-teh__label">
              <p class="modal-operation-teh__label-text"></p>
              <YCheckbox class="modal-operation-teh__checkbox" />
            </label>

            <div class="modal-operation-teh__row">
              <label class="modal-operation-teh__label">
                <p class="modal-operation-teh__label-text"></p>
                <YRadio class="modal-operation-teh__checkbox" />
              </label>

              <label class="modal-operation-teh__label">
                <p class="modal-operation-teh__label-text"></p>
                <YRadio class="modal-operation-teh__checkbox" />
              </label>
            </div>

            <YBaseFilter />
          </div>
        </div>
      </div>
    </template>

    <template #bottom>
      <div class="modal-operation-teh__buttons">
        <YButton class="modal-operation-teh__button">Отменить</YButton>
        <YButton class="modal-operation-teh__button">Сохранить</YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { IYModal } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';

defineOptions({
  name: 'ModalOperationTeh'
});

const props = defineProps<IYModal>();
</script>

<style scoped>
.modal-operation-teh {
}
.modal-operation-teh __content {
}

.modal-operation-teh __block {
}

.modal-operation-teh __input-title {
}

.modal-operation-teh __block-title {
}

.modal-operation-teh __box {
}

.modal-operation-teh __label {
}

.modal-operation-teh __label-text {
}

.modal-operation-teh __checkbox {
}

.modal-operation-teh __row {
}

.modal-operation-teh __buttons {
}

.modal-operation-teh __button {
}
</style>
