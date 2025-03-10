<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddEdit-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalAddEdit-destroyModalRight"
    >
      <div :style="hiddens">
        <h3 data-testid="ModalAddEdit-Title">
          {{ props.type == 'create' ? 'Создать' : 'Редактировать' }} раздел
        </h3>
        <div class="block" data-testid="ModalAddEdit-Name-Block">
          <p class="p_modal_name" data-testid="ModalAddEdit-Name-Paragraph">
            <span data-testid="ModalAddEdit-Name">Наименование: </span>
            <input
              type="text"
              v-model.trim="state.name"
              data-testid="ModalAddEdit-Name-Input"
            />
          </p>
        </div>
        <div
          class="container__out-btn-control"
          data-testid="ModalAddEdit-Button-ControlWrapper"
        >
          <div
            class="btn-control out-btn-control wh_25p"
            v-if="state.hasAcess"
            data-testid="ModalAddEdit-Button-Control"
          >
            <button
              class="btn-status btn-black"
              v-if="props.type == 'create'"
              @click="create"
              data-testid="ModalAddEdit-Create-Button"
            >
              Создать
            </button>
            <button
              class="btn-status btn-black"
              v-else
              @click="update"
              data-testid="ModalAddEdit-Update-Button"
            >
              Обновить
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Библиотека
 * [DiscoveryConditions]:
 * Кликнул на "Редактировать"
 */

import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useAuthStore } from '@/stores/auth';
import { useLibraryStore } from '@/stores/library';
import { IModalAddEditProps } from '@/components/Library/interfaces/interfaces';

const authStore = useAuthStore();
const libraryStore = useLibraryStore();
const props = withDefaults(defineProps<IModalAddEditProps>(), {});
const emits = defineEmits(['unmount']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  hasAcess: computed(() =>
    authStore.hasRoleAccess('library', 'changeEverything')
  ),
  name: ''
});

onMounted(() => {
  if (props.type != 'create' && !props.chapter) destroyModalF();
  if (props.type != 'create') state.name = props.chapter.name;
});

const create = async () => {
  if (state.name.length < 2) return 0;
  await libraryStore.createChapter(state.name);
  destroyModalF();
};

const update = async () => {
  if (state.name.length < 2 || !props.chapter) return 0;

  const data = {
    id: props.chapter.id,
    name: state.name
  };
  await libraryStore.updateChapter(data);
  destroyModalF();
};
</script>
