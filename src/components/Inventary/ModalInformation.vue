<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="short-information__modal"
  >
    <section
      class="short-information"
      v-if="state.inventary && state.inventary.name"
    >
      <h3 class="short-information__headings">
        Краткая информация о технике и инвентаре
      </h3>
      <div class="short-information__information">
        <span class="short-information__information-title">
          Наименование:
        </span>
        <div class="short-information__information-text">
          <span>{{ state.inventary.name }}</span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.inventary.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Тип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.inventary.parent_type.name }}
          </span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.inventary.parent_type.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Подтип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.inventary.parent_pt.name }}
          </span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.inventary.parent_pt.name" />
          </YTooltip>
        </div>
      </div>

      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__btns">
        <YButton
          v-if="state.inventary"
          type="outline"
          @click="
            $router.push({
              path: `/inventary/edit/false/${state.inventary.id}`
            })
          "
        >
          Полная информация
        </YButton>
      </div>
      <MediaSlider
        class="short-information__slider"
        :data="state.inventary.documents"
        ref="mediaSliderRef"
      />
      <TableDocument
        :documents="state.inventary.documents"
        class="short-information__document"
        :change-slide="changeSlide"
      />
      <div
        class="short-information__category"
        v-if="state.inventary?.companies?.length"
      >
        <h4 class="short-information__category-title">Поставщики</h4>
        <GeneralTableProvider :all-provider="state.inventary.companies" />
      </div>

      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          class="short-information__textarea"
          maxlength="250"
          title="Описание"
          readonly
          placeholder="Отсутствует"
          :value="state.inventary.description"
        />
      </div>
    </section>
  </YModal>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';

import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useInventaryStore } from '@/stores/inventary';
import { IModalInformationProps } from '@/components/Instrument/interfaces/interfaces';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';

const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<IModalInformationProps>(), {});

const inventaryStore = useInventaryStore();

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  openModal: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  inventary: computed(() => inventaryStore.getOneInventary)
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
    if (!props.id) return (state.openModal = false);
    state.openModal = props.open;
    await inventaryStore.fetchOneInventary(props.id);
  }
);

onMounted(async () => {
  state.openModal = props.open;

  if (props.open === undefined) {
    state.openModal = true;
  }
  if (!props.id) return (state.openModal = false);
  await inventaryStore.fetchOneInventary(props.id);
});
</script>
<style scoped>
@import url('@/assets/style/short-information.css');
</style>
