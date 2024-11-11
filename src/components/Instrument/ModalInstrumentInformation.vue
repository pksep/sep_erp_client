<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <YScroll :style="{ height: '100vh' }">
          <section
            class="short-information"
            v-if="state.getOneNameInstrument && state.getOneNameInstrument.name"
          >
            <h3 class="short-information__headings">
              Краткая Информация об инструменте или оснастки
            </h3>
            <div class="short-information__information">
              <span class="short-information__information-title">
                Наименование: </span
              ><span>{{ state.getOneNameInstrument.name }}</span>
            </div>
            <div class="short-information__information">
              <span class="short-information__information-title"> Тип: </span>
              <span>
                {{ state.getOneNameInstrument.instrumentType?.name }}
              </span>
            </div>
            <div class="short-information__information">
              <span class="short-information__information-title">
                Подтип:
              </span>
              <span>
                {{ state.getOneNameInstrument.instrumentSubType?.name }}
              </span>
            </div>
            <h4
              v-if="state.getOneNameInstrument?.documents.length"
              class="short-information__category-title short-information__media"
            >
              Медиа файлы
            </h4>
            <MediaSlider
              v-if="state.getOneNameInstrument.documents.length"
              :data="state.getOneNameInstrument.documents"
              :key="state.getOneNameInstrument.documents"
            />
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
                Полная Информация
              </YButton>
            </div>
            <TableDocument
              title="Документы"
              :documents="state.getOneNameInstrument.documents"
              :key="state.getOneNameInstrument.id"
              class="short-information__document"
            />
            <div
              class="short-information__category"
              v-if="state.getOneNameInstrument?.providers?.length"
            >
              <h4 class="short-information__category-title">Поставищики</h4>
              <GeneralTableProvider
                :allProvider="state.getOneNameInstrument.providers"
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
                :value="state.getOneNameInstrument.description"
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
import { random } from 'lodash';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ModalProvider from '@/components/BaseProvider/ModalProvider';
import TableDocument from '@/components/FileBase/TableDocument';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider';

import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useInstrumentStore } from '@/stores/instrument';
import { IModalInformationProps } from '@/components/Instrument/interfaces/interfaces';

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalInformationProps>(), {});
const instrumentStore = useInstrumentStore();

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument)
});

onMounted(async () => {
  if (!props.id) return destroyModalF();
  await instrumentStore.fetchOneNameInstrument(props.id);
});
</script>
<style scoped>
@import url('@/assets/style/short-information.css');
</style>
