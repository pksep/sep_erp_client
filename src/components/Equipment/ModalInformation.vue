<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="short-information__modal"
  >
    <section
      class="short-information"
      v-if="state.equipment && state.equipment.name"
    >
      <h3 class="short-information__headings">
        Краткая информация об оборудовании
      </h3>
      <div class="short-information__information">
        <span class="short-information__information-title">
          Наименование:
        </span>
        <div class="short-information__information-text">
          <span>{{ state.equipment.name }}</span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.equipment.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Тип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.equipment.equipmentType.name }}
          </span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.equipment.equipmentType.name" />
          </YTooltip>
        </div>
      </div>
      <div class="short-information__information">
        <span class="short-information__information-title"> Подтип: </span>
        <div class="short-information__information-text">
          <span>
            {{ state.equipment.equipmentPType.name }}
          </span>
          <YTooltip
            hint="Копировать"
            size="small"
            type="black"
            position="top-right"
          >
            <YCopyIcon :content="state.equipment.equipmentPType.name" />
          </YTooltip>
        </div>
      </div>
      <h4 class="short-information__category-title short-information__media">
        Медиа файлы
      </h4>
      <div class="short-information__btns">
        <YButton
          v-if="state.equipment"
          type="outline"
          @click="
            $router.push({
              path: `/equipment/edit/false/${state.equipment.id}`
            })
          "
        >
          Полная информация
        </YButton>
      </div>
      <MediaSlider
        ref="mediaSliderRef"
        class="short-information__slider"
        :data="state.equipment.documents || []"
      />
      <TableDocument
        v-if="state.equipment.documents?.length"
        :documents="state.equipment.documents"
        :change-slide="changeSlide"
        class="short-information__document"
      />
      <div
        class="short-information__category"
        v-if="state.equipment?.companies?.length"
      >
        <h4 class="short-information__category-title">Поставщики</h4>
        <GeneralTableProvider :all-provider="state.equipment.companies" />
      </div>
      <div class="short-information__category">
        <h4 class="short-information__category-title">Описание / Примечание</h4>
        <YTextarea
          class="short-information__textarea"
          maxlength="250"
          readonly
          title="Описание"
          placeholder="Отсутсвует"
          :value="state.equipment.description"
        />
      </div>
    </section>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /baseequipment База Оборудования
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Наименование(Марка / типоразмер) "Название оборудование"
 */

import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import TableDocument from '@/components/FileBase/TableDocument.vue';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useEquipmentStore } from '@/stores/equipment';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider.vue';
import { IModalInformationProps } from '@/components/Equipment/interfaces/interfaces';

const equipmentStore = useEquipmentStore();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalInformationProps>(), {});

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  openModal: false,
  showProvidersEq: false,
  keyProvidersModalEq: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  equipment: computed(() => equipmentStore.equipment)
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
    await equipmentStore.fetchOneEquipment(props.id);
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
  await equipmentStore.fetchOneEquipment(props.id);
});
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
</style>
