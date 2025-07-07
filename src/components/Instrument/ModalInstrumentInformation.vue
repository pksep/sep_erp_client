<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="short-information__modal"
  >
    <section
      class="short-information"
      v-if="state.getOneNameInstrument && state.getOneNameInstrument.name"
    >
      <h3 class="short-information__headings">
        Краткая информация об инструменте или оснастке
      </h3>
      <div class="short-information__information">
        <span class="short-information__information-title">
          Наименование:
        </span>
        <div class="short-information__information-text">
          <span>{{ state.getOneNameInstrument.name }}</span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.getOneNameInstrument.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Тип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.getOneNameInstrument.instrumentType?.name }}
          </span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon
              :content="state.getOneNameInstrument.instrumentType?.name"
            />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Подтип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.getOneNameInstrument.parent?.name }}
          </span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.getOneNameInstrument.parent?.name" />
          </YTooltip>
        </div>
      </div>
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__btns">
        <YButton
          v-if="state.getOneNameInstrument"
          type="outline"
          @click="
            $router.push({
              path: `/instrument/edit/false/${state.getOneNameInstrument.id}`
            })
          "
        >
          Полная информация
        </YButton>
      </div>
      <MediaSlider
        class="short-information__slider"
        ref="mediaSliderRef"
        :data="state.getOneNameInstrument.documents || []"
      />
      <TableDocument
        v-if="state.getOneNameInstrument?.documents?.length"
        class="short-information__document"
        :change-slide="changeSlide"
        :documents="state.getOneNameInstrument.documents"
      />
      <div
        class="short-information__category"
        v-if="state.getOneNameInstrument?.companies?.length"
      >
        <h4 class="short-information__category-title">Поставщики</h4>
        <GeneralTableProvider
          :all-provider="state.getOneNameInstrument.companies"
        />
      </div>

      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          class="short-information__textarea"
          maxlength="250"
          readonly
          title="Описание"
          placeholder="Отсутствует"
          :value="state.getOneNameInstrument.description"
        />
      </div>
    </section>
  </YModal>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';

import { computed, onMounted, reactive, ref } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import { IModalInformationProps } from '@/components/Instrument/interfaces/interfaces';
import { watch } from 'vue';

const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalInformationProps>(), {});
const instrumentStore = useInstrumentStore();

const state = reactive({
  inputs: '',
  itemFiles: null,
  openModal: false,
  showFile: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument)
});

const mediaSliderRef = ref(null);

const changeSlide = (id: number): void => {
  mediaSliderRef.value.changeSlide(id);
};

const closeModal = (): void => {
  state.openModal = false;
  emits('unmount');
};

watch(
  () => props.open,
  async () => {
    if (!props.id) {
      closeModal();
      return;
    }
    state.openModal = props.open;
    await instrumentStore.fetchOneNameInstrument(props.id);
    state.getOneNameInstrument.documents = state.getOneNameInstrument.documents
      .length
      ? state.getOneNameInstrument.documents
      : [];
  }
);

onMounted(async () => {
  if (!props.id) {
    closeModal();
    return;
  }
  if (props.open === undefined) {
    state.openModal = true;
  } else {
    state.openModal = props.open;
  }
  await instrumentStore.fetchOneNameInstrument(props.id);
  state.getOneNameInstrument.documents = state.getOneNameInstrument.documents
    .length
    ? state.getOneNameInstrument.documents
    : [];
});
</script>
<style scoped>
@import url('@/assets/style/short-information.css');
</style>
