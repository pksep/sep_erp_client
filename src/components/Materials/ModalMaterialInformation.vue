<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <section
          class="short-information"
          v-if="state.getOneMaterial && state.getOneMaterial.name"
        >
          <h3 class="short-information__headings">
            Краткая информация об материале
          </h3>
          <div class="short-information__information">
            <span class="short-information__information-title">
              Наименование:
            </span>
            <span>
              {{ state.getOneMaterial.name }}
            </span>
            <YCopyIcon :content="state.getOneMaterial.name" />
          </div>

          <div class="short-information__information">
            <span class="short-information__information-title"> Тип: </span>
            <span>
              {{ state.getOneMaterial.typeMaterial.name }}
            </span>
            <YCopyIcon :content="state.getOneMaterial.typeMaterial.name" />
          </div>
          <div class="short-information__information">
            <span class="short-information__information-title"> Подтип: </span>
            <span>
              {{ state.getOneMaterial.subtypeMaterial.name }}
            </span>
            <YCopyIcon :content="state.getOneMaterial.subtypeMaterial.name" />
          </div>
          <h4
            class="short-information__category-title short-information__media"
          >
            Медиа файлы
          </h4>
          <div class="short-information__btns" v-if="state.getOneMaterial">
            <YButton
              @click="
                router.push({
                  path: `/material/add/edit/${state.getOneMaterial.id}`
                })
              "
              type="outline"
            >
              Полная информация
            </YButton>
          </div>
          <MediaSlider
            class="short-information__slider"
            :data="state.getOneMaterial.documents || []"
          />
          <TableDocument
            v-if="state.getOneMaterial.documents?.length"
            :documents="state.getOneMaterial.documents"
            class="short-information__document"
          />
          <div
            class="short-information__category"
            v-if="state.getOneMaterial.providers?.length"
          >
            <h4 class="short-information__category-title">Поставищики</h4>
            <GeneralTableProvider
              :allProvider="state.getOneMaterial.providers"
            />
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
              placeholder="Отсутствует"
              v-model="state.getOneMaterial.description"
            />
          </div>
          <Accessory :items="state.getAccessoryFields" />
          <ModalOpenFile
            :parametrs="state.itemFiles"
            v-if="state.showFile"
            :key="state.keyWhenModalGenerateFileOpen"
          />
        </section>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed База сборочных единиц
 * [DiscoveryConditions]:
 * Кликнул на ячейку со сборочной единицей в модальном окне на кнопку -> "Полная спецификация" - "Наименование в Материалы для деталей"
 */

import { random } from 'lodash';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import GeneralTableProvider from '@/components/BaseProvider/GeneralTableProvider';
import TableDocument from '@/components/FileBase/TableDocument';
import { computed, onMounted, reactive, watchEffect } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useRouter } from 'vue-router';
import { useMaterialStore } from '@/stores/material';
import Accessory from '@/components/Accessory/Accessory.vue';
import { IModalMaterialInformationProps } from '@/components/Materials/interfaces/interfaces';

const materialStore = useMaterialStore();
const router = useRouter();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
const props = withDefaults(defineProps<IModalMaterialInformationProps>(), {});

const state = reactive({
  itemFiles: null,
  showFile: false,
  showProvidersEq: false,
  keyProvidersModalEq: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  getOneMaterial: computed(() => materialStore.getOneMaterial),
  getAccessoryFields: null
});

watchEffect(() => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _, ...notProviers } = state.getOneMaterial;
  state.getAccessoryFields = notProviers;
});

onMounted(async () => {
  if (!props.id) return destroyModalF();

  await materialStore.fetchGetOneMaterial({ id: props.id, light: false });

  const { documents } = await materialStore.getIncludeForMaterial({
    id: props.id,
    includes: ['documents']
  });

  state.getOneMaterial.documents = documents ? documents : [];
});
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
</style>
