<template>
  <Loader v-if="state.loader" data-testid="EditDetal-Loader" />
  <ContrastBlock
    v-else-if="state.isFetchError"
    data-testid="EditDetal-FetchError"
    role="alert"
  >
    <p>Не удалось загрузить данные детали. Попробуйте обновить данные.</p>
    <YButton size="small" @click="loadDetal(Number(route.params.id))">
      Обновить данные
    </YButton>
  </ContrastBlock>
  <Creator
    :is="ActionEntityTypes.detal"
    v-else
    v-model="state.entity"
    data-testid="EditDetal"
    data-tour-id="EditDetal-Main"
    route-name="detal-edit"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    :store="detalStore"
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создание копированием'} детали`"
    @save="saveDetal"
    @unmount-support="startThisTour"
  />
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { editDetalTour } from './edit-detal.tour';
import { random } from 'lodash';
import { computed, onBeforeMount, reactive } from 'vue';
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { useDetalStore } from '@/stores/detal';
import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes, ModuleInclude } from '@pksep/zod-shared';
import Creator from '@/layouts/Creator.vue';
import Loader from '@/UI/Loader.vue';
import ContrastBlock from '@/UI/Block/ContrastBlock.vue';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';

const state = reactive({
  loader: false,
  isFetchError: false,
  entity: {},
  getOneSelectDetal: computed(() => detalStore.getOneSelectDetal),
  material: {
    id: null,
    entity: null,
    show: false,
    key: random(1, 100),
    showInformation: false,
    keyInformation: random(1, 100),
    techProcesses: {}
  }
});

const route = useRoute();
const router = useRouter();
const detalStore = useDetalStore();

/** Заполняет редактор данными детали без запросов к сторонним справочникам. */
const updateForEditDetal = async () => {
  const characteristic = state.getOneSelectDetal.characteristic.map(item => ({
    ...item,
    notEditable: true
  }));
  state.entity = {
    id: state.getOneSelectDetal.id,
    name: state.getOneSelectDetal.name,
    designation: state.getOneSelectDetal.designation,
    description: state.getOneSelectDetal.description,
    responsible: state.getOneSelectDetal.responsibleId,
    attention: state.getOneSelectDetal.attention,
    discontinued: state.getOneSelectDetal.discontinued,
    avaPath: state.getOneSelectDetal.ava_path,
    characteristic: characteristic,
    parametrs: state.getOneSelectDetal.parametrs,
    documents: state.getOneSelectDetal.documents,
    list: {
      material: state.getOneSelectDetal.materialList
    },
    accessory: {
      products: state.getOneSelectDetal.products,
      cbeds: state.getOneSelectDetal.cbed
    },
    matZag: state.getOneSelectDetal.mat_za_obj || null,
    matZagZam: null
  };

  state.entity.matZagZam = state.getOneSelectDetal.materials?.find(
    item => item.id === state.getOneSelectDetal.mat_zag_zam
  );

  const { techProcesses } = await detalStore.getOneDetalTechProcess(
    state.getOneSelectDetal.id
  );
  if (techProcesses) state.entity.techProcesses = techProcesses;
};

const saveDetal = async (
  formData: FormData,
  done: () => void
): Promise<void> => {
  try {
    const detalFormData = formData;
    if (route.params.copy === 'false') {
      const res = await detalStore.fetchUpdateDetal(detalFormData);
      if (res) {
        done();
      } else {
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } else {
      const res = await detalStore.createNewDetal(formData);

      if (res) {
        done();
        setTimeout(() => {
          router
            .push({
              name: 'detal-edit',
              params: {
                copy: 'false',
                id: res.id
              }
            })
            .then(() => window.location.reload());
        }, 1000);
      } else {
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const getDetal = async (id: number): Promise<void> => {
  const res = await detalStore.getOneDetal({
    id: id,
    modelsInclude: [
      ModuleInclude.user,
      ModuleInclude.document,
      ModuleInclude.product,
      ModuleInclude.cbed,
      ModuleInclude.mat_za_obj,
      ModuleInclude.material
    ]
  });

  if (!res) {
    router.push({ name: 'not-found' });
    return;
  }

  detalStore.addOneSelectDetal(res);
  await updateForEditDetal();
};

/** Загружает редактор целиком и не открывает пустую форму после ошибки. */
const loadDetal = async (id: number): Promise<void> => {
  state.loader = true;
  state.isFetchError = false;
  try {
    await getDetal(id);
  } catch {
    // Ошибка показана в самой странице; повторный toast здесь не нужен.
    state.isFetchError = true;
  } finally {
    state.loader = false;
  }
};

onBeforeMount(async () => {
  if (!route.params?.id) return router.back();
  await loadDetal(Number(route.params.id));
});

onBeforeRouteUpdate(async to => {
  await loadDetal(Number(to.params?.id));
});

const { startThisTour } = useTour('edit-detal-tour', editDetalTour);
</script>
