<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <YScroll :style="{ height: '100vh' }">
          <section
            class="short-information"
            v-if="state.inventary && state.inventary.name"
          >
            <h3 class="short-information__headings">
              Краткая Информация о технике и инвентаре
            </h3>
            <div class="short-information__information">
              <span class="short-information__information-title">
                Наименование: </span
              ><span>{{ state.inventary.name }}</span>
            </div>
            <div class="short-information__information">
              <span class="short-information__information-title"> Тип: </span>
              <span>
                {{ state.inventary.parent_type.name }}
              </span>
            </div>
            <div class="short-information__information">
              <span class="short-information__information-title">
                Подтип:
              </span>
              <span>
                {{ state.inventary.parent_pt.name }}
              </span>
            </div>

            <h4
              v-if="state.inventary?.documents.length"
              class="short-information__category-title short-information__media"
            >
              Медиа файлы
            </h4>
            <MediaSlider
              v-if="state.inventary.documents.length"
              :data="state.inventary.documents"
              :key="state.inventary.documents"
            />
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
                Полная Информация
              </YButton>
            </div>
            <TableDocument
              title="Документы"
              :documents="state.inventary.documents"
              :key="state.inventary.id"
              class="short-information__document"
            />
            <div
              class="short-information__category"
              v-if="state.getOneNameInstrument?.providers?.length"
            >
              <h4 class="short-information__category-title">Поставищики</h4>
              <GeneralTableProvider :allProvider="state.inventary.providers" />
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
                :value="state.inventary.description"
              />
            </div>
            <div class="short-information__btns-last">
              <YButton size="small" type="outline"> Принадлежность </YButton>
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
import TableDocument from '@/components/FileBase/TableDocument';

import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useInventaryStore } from '@/stores/inventary';
import { IModalInformationProps } from '@/components/Instrument/interfaces/interfaces';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider';

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalInformationProps>(), {});

const inventaryStore = useInventaryStore();

const state = reactive({
  inputs: '',
  itemFiles: null,
  showFile: false,
  showProviders: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  inventary: computed(() => inventaryStore.getOneInventary)
});

onMounted(async () => {
  if (!props.id) return destroyModalF();
  await inventaryStore.fetchOneInventary(props.id);
});
</script>
<style scoped>
@import url('@/assets/style/short-information.css');
</style>
