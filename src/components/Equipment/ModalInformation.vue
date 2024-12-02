<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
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
            <span>{{ state.equipment.name }}</span>
            <YCopyIcon :content="state.equipment.name" />
          </div>
          <div class="short-information__information">
            <span class="short-information__information-title"> Тип: </span>
            <span>
              {{ state.equipment.equipmentType.name }}
            </span>
            <YCopyIcon :content="state.equipment.equipmentType.name" />
          </div>
          <div class="short-information__information">
            <span class="short-information__information-title"> Подтип: </span>
            <span>
              {{ state.equipment.equipmentPType.name }}
            </span>
            <YCopyIcon :content="state.equipment.equipmentPType.name" />
          </div>
          <h4
            v-if="state.equipment.documents.length"
            class="short-information__category-title short-information__media"
          >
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
            v-if="state.equipment.documents.length"
            :data="state.equipment.documents"
            :key="state.equipment.documents"
          />
          <TableDocument
            title=""
            :documents="state.equipment.documents"
            :key="state.equipment.id"
            class="short-information__document"
          />
          <div
            class="short-information__category"
            v-if="state.equipment?.providers?.length"
          >
            <h4 class="short-information__category-title">Поставищики</h4>
            <GeneralTableProvider :allProvider="state.equipment.providers" />
          </div>
          <div class="short-information__category">
            <h4 class="short-information__category-title">
              Описание / Примечание
            </h4>
            <YTextarea
              class="initial short-information__textarea"
              maxlength="250"
              disabled
              title="Описание"
              placeholder="Отсутсвует"
              :value="state.equipment.description"
            />
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /baseequipment База Оборудования
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Наименование(Марка / типоразмер) "Название оборудование"
 */

import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useEquipmentStore } from '@/stores/equipment';
import { IModalInformationProps } from '@/components/Equipment/interfaces/interfaces';

const equipmentStore = useEquipmentStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const props = withDefaults(defineProps<IModalInformationProps>(), {});

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  showProvidersEq: false,
  keyProvidersModalEq: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  equipment: computed(() => equipmentStore.equipment)
});

onMounted(async () => {
  if (!props.id) return destroyModalF();
  await equipmentStore.fetchOneEquipment(props.id);
});
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
</style>
