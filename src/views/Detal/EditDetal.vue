<template>
  <YLoader v-if="state.loader" />
  <Creator
    v-else
    v-model="state.obj"
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создание'} детали`"
    :is="ActionObjectTypes.detal"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    @save="saveDetal"
    :store="detalStore"
  />
  <ModalBaseMaterial
    v-if="state.material.show"
    :key="state.material.key"
    @respons-material="unmountMaterial"
    :instan-material="1"
    get-one-material
    :list-material="state.listMaterial"
  />
  <ModalMaterialInformation
    v-if="state.material.showInformation"
    :key="state.material.keyInformation"
    :id="state.material.id"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDetalStore } from '@/stores/detal';
import { ActionsEnum } from '@/layouts/enums/enums';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { ActionObjectTypes, ModuleInclude } from '@sep-erp-server/zod-shared';
import { useWorkpieceCharacterizationItems } from '@/extensions/items/use-workpiece-characterization';

import Creator from '@/layouts/Creator';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';

const state = reactive({
  loader: false,
  obj: {},
  dataMedia: [],
  getOneSelectDetal: computed(() => detalStore.getOneSelectDetal),
  material: {
    id: null,
    entity: null,
    show: false,
    key: random(1, 100),
    showInformation: false,
    keyInformation: random(1, 100)
  },
  zag: {
    general: null,
    zam: null
  }
});

const route = useRoute();
const router = useRouter();
const detalStore = useDetalStore();

const unmountMaterial = (mat): void => {
  state.material.show = false;
  if (
    state.zag.general === null ||
    state.zag.general === state.listMaterial?.[0]
  ) {
    state.zag.general = { ...mat[0], instance_type: 1 };
  } else if (
    state.zag.zam === null ||
    state.zag.zam === state.listMaterial?.[0]
  ) {
    state.zag.zam = { ...mat[0], instance_type: 1 };
  }
};

const chooseModal = (zag): void => {
  state.material.show = true;
  state.material.key = random(1, 100);
  state.listMaterial = zag && [zag];
};

const updateForEditDetal = async () => {
  state.obj = {
    id: state.getOneSelectDetal.id,
    name: state.getOneSelectDetal.name,
    designation: state.getOneSelectDetal.designation,
    description: state.getOneSelectDetal.description,
    responsible: state.getOneSelectDetal.responsibleId,
    attention: state.getOneSelectDetal.attention,
    characteristic: state.getOneSelectDetal.characteristic,
    documents: state.getOneSelectDetal.documents,
    list: {
      material: state.getOneSelectDetal.materialList
    }
  };

  const parametrs = [
    {
      name: 'Норма времени подготовительная (учитывается только один раз при изготовлении партии)',
      disabled: true,
      ...state.getOneSelectDetal.parametrs.preTime
    },
    {
      name: 'Норма времени вспомогательная',
      disabled: true,
      ...state.getOneSelectDetal.parametrs.helperTime
    },
    {
      name: 'Норма времени основная',
      disabled: true,
      ...state.getOneSelectDetal.parametrs.mainTime
    }
  ];

  state.getOneSelectDetal.materials.map(item => {
    if (state.getOneSelectDetal.mat_zag == item.id) state.zag.general = item;
    if (state.getOneSelectDetal.mat_zag_zam == item.id) state.zag.zam = item;
  });

  let workpieceCharacterization = useWorkpieceCharacterizationItems({
    state: state.getOneSelectDetal,
    znach: [
      {
        showModal: true,
        name: state.zag.general?.name,
        openChooseModal: () => chooseModal(state.zag.general),
        openInformationModal: () => {
          state.material.showInformation = true;
          state.material.keyInformation = random(1, 100);
          state.material.id = state.zag.general?.id;
        }
      },
      {
        showModal: true,
        name: state.zag.zam?.name,
        openChooseModal: () => chooseModal(state.zag.zam),
        openInformationModal: () => {
          state.material.showInformation = true;
          state.material.showKey = random(1, 100);
          state.material.id = state.zag.zam?.id;
        }
      }
    ]
  });

  if (state.zag.general) {
    workpieceCharacterization = workpieceCharacterization.map(item =>
      item.key
        ? {
            ...item,
            disabled: state.zag.general.characteristics[item.key].used,
            show:
              state.zag.general.characteristics[item.key].znach > 0 ||
              item.znach > 0
          }
        : item
    );
  }

  if (route.params.copy == 'false') {
    state.documentsData = state.getOneSelectDetal.documents;

    state.documentsData.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );
    state.id = state.getOneSelectDetal.id;

    const { techProcesses } = await detalStore.getOneDetalTechProcess(
      state.getOneSelectDetal.id
    );
    if (techProcesses) state.obj.techProcesses = techProcesses;
  }

  state.obj.workpieceCharacterization = workpieceCharacterization;
  state.obj.parametrs = parametrs;
};

const saveDetal = async (formData: FormData): Promise<void> => {
  if (route.params.copy === 'false') {
    await detalStore.fetchUpdateDetal(formData);
  } else {
    const res = await detalStore.createNewDetal(formData);
    setTimeout(() => {
      router.push({
        path: `/detal/edit/false/${res.id}`
      });
    }, 1000);
  }
};

watch([() => state.zag.zam, () => state.zag.general], async () => {
  if (state.zag.general && state.obj.workpieceCharacterization) {
    state.obj.workpieceCharacterization[0].znach.name = state.zag.general.name;
    state.listMaterial = [state.zag.general];
    state.obj.workpieceCharacterization =
      state.obj.workpieceCharacterization.map(item =>
        item.key
          ? {
              ...item,
              znach: state.zag.general.characteristics[item.key].znach,
              disabled: state.zag.general.characteristics[item.key].used,
              show:
                state.zag.general.characteristics[item.key].znach > 0 ||
                item.znach > 0
            }
          : item
      );
  }
  if (state.zag.zam && state.obj.workpieceCharacterization) {
    state.obj.workpieceCharacterization[1].znach.name = state.zag.zam.name;
    state.listMaterial = [state.zag.zam];
  }
});

onMounted(async () => {
  if (!route.params?.id) return router.back();
  state.loader = true;
  const res = await detalStore.getOneDetal({
    id: Number(route.params.id),
    modelsInclude: [
      ModuleInclude.user,
      ModuleInclude.document,
      ModuleInclude.product,
      ModuleInclude.cbed,
      ModuleInclude.material
    ]
  });

  detalStore.addOneSelectDetal(res);
  await updateForEditDetal();
  state.loader = false;
});
</script>
