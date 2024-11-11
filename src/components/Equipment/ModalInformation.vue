<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <YScroll :style="{ height: '100vh' }">
          <section
            class="short-information"
            v-if="state.equipment && state.equipment.name"
          >
            <h3 class="short-information__headings">
              Краткая Информация об оборудовании
            </h3>
            <div class="short-information__information">
              <span class="short-information__information-title">
                Наименование:
              </span>
              <span>{{ state.equipment.name }}</span>
            </div>
            <div class="short-information__information">
              <span class="short-information__information-title"> Тип: </span>
              <span>
                {{ state.equipment.equipmentType.name }}
              </span>
            </div>
            <div class="short-information__information">
              <span class="short-information__information-title">
                Подтип:
              </span>
              <span>
                  {{ state.equipment.equipmentsubType?.name }}
              </span>
            </div>
            <h4
              v-if="state.equipment.documents.length"
              class="short-information__category-title short-information__media"
            >
              Медиа файлы
            </h4>
            <MediaSlider
              v-if="state.equipment.documents.length"
              :data="state.equipment.documents"
              :key="state.equipment.documents"
            />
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
            <TableDocument
              title="Документы"
              :documents="state.equipment.documents"
              :key="state.equipment.id"
              class="short-information__document"
            />
            <div
              class="short-information__category"
              v-if="state.getOneNameInstrument?.providers?.length"
            >
              <h4 class="short-information__category-title">Поставищики</h4>
              <GeneralTableProvider
                :allProvider="state.equipment.providers"
              />
            </div>
            <div class="short-information__category">
              <h4 class="short-information__category-title">
                Описание / Примечание
              </h4>
              <YTextarea
                class="short-information__textarea"
                maxlength="250"
                disabled
                title="Описание"
                placeholder="Введите примечание"
                :value="state.equipment.description"
              />
            </div>
            <div class="short-information__btns-last">
              <YButton size="small" type="outline" @click="showModalNode"
                >Принадлежность
              </YButton>
              <YButton size="small" type="outline">Себестоимость</YButton>
            </div>
          </section>
        </YScroll>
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

import { isEmpty, random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import TableDocument from '@/components/FileBase/TableDocument'
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useEquipmentStore } from '@/stores/equipment';
import { IModalInformationProps } from '@/components/Equipment/interfaces/interfaces';
import { useInstrumentStore } from '@/stores/instrument';

const equipmentStore = useEquipmentStore();
const instrumentStore = useInstrumentStore();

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
  equipment: computed(() => equipmentStore.equipment),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument)
});

const setDocs = dc => {
  state.itemFiles = dc;
};

const openDock = () => {
  if (isEmpty(state.itemFiles)) return 0;
  state.showFile = true;
  state.keyWhenModalGenerateFileOpen = random(10, 999);
};
const providershow = () => {
  if (state.getOneNameInstrument.providers.length > 0) {
    state.keyProvidersModalEq = random(1, 999);
    state.showProvidersEq = true;
  }
};
onMounted(async () => {
  if (!props.id) return destroyModalF();
  await equipmentStore.fetchOneEquipment(props.id);
});
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
</style>
