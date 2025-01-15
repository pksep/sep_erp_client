<template>
  <Loader v-if="state.loader" />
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
    :list-material="state.obj.list.material"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDetalStore } from '@/stores/detal';
import { ActionsEnum } from '@/layouts/enums/enums';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { ActionObjectTypes, ModuleInclude } from '@sep-erp-server/zod-shared';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';

import Creator from '@/layouts/Creator';
import Loader from '@/UI/Loader.vue';

const state = reactive({
  loader: false,
  obj: {},
  dataMedia: [],
  getOneSelectDetal: computed(() => detalStore.getOneSelectDetal),
  material: {
    id: null,
    show: false,
    key: random(1, 100)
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
  state.zag.general = mat;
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
    characteristicTitle: 'Характеристики детали',
    documents: state.getOneSelectDetal.documents,
    list: {
      material: state.getOneSelectDetal.materials
    }
  };

  const parametrs = [
    {
      name: 'Норма времени подготовительная (учитывается только один раз при изготовлении партии)',
      ...state.getOneSelectDetal.parametrs.preTime
    },
    {
      name: 'Норма времени вспомогательная',
      ...state.getOneSelectDetal.parametrs.helperTime
    },
    {
      name: 'Норма времени основная',
      ...state.getOneSelectDetal.parametrs.mainTime
    }
  ];

  state.getOneSelectDetal.materials.map(item => {
    if (state.getOneSelectDetal.mat_zag == item.id) state.zag.general = item;
    if (state.getOneSelectDetal.mat_zag_zam == item.id) state.zag.zam = item;
  });

  const workpieceCharacterization = [
    {
      name: 'Материал заготовки',
      ez: 'шт',
      znach: {
        showModal: true,
        name: state.zag.general?.name,
        modalFn: () => {
          state.material.show = true;
          state.material.key = random(1, 100);
        }
      }
    },
    {
      name: 'Материал заготовки(Заменитель)',
      ez: 'шт',
      znach: {
        showModal: true,
        name: state.zag.zam?.name,
        modalFn: () => {
          state.material.show = true;
          state.material.key = random(1, 100);
        }
      }
    },
    {
      name: 'Длина (Д)',
      ez: 'мм',
      znach: state.getOneSelectDetal.workpiece_characterization.length
    },
    {
      name: 'Ширина (Ш)',
      ez: 'мм',
      znach: state.getOneSelectDetal.workpiece_characterization.width
    },
    {
      name: 'Высота (В)',
      ez: 'мм',
      znach: state.getOneSelectDetal.workpiece_characterization.height
    },
    {
      name: 'Толщина стенки (ТС)',
      ez: 'мм',
      znach: state.getOneSelectDetal.workpiece_characterization.wallThickness
    },
    {
      name: 'Диаметр (НД)',
      ez: 'мм',
      znach: state.getOneSelectDetal.workpiece_characterization.outsideDiameter
    },
    {
      name: 'Толщина (Т)',
      ez: 'мм',
      znach: state.getOneSelectDetal.workpiece_characterization.thickness
    },
    {
      name: 'Площадь сечения (ПС)',
      ez: 'м.кв',
      znach:
        state.getOneSelectDetal.workpiece_characterization.areaCrossSectional
    },
    {
      name: 'Плотность (П)',
      ez: 'кг/м.куб',
      znach: state.getOneSelectDetal.workpiece_characterization.density
    },
    {
      name: 'Расчетная масса заготовки',
      ez: 'кг',
      znach: state.getOneSelectDetal.workpiece_characterization.mass
    },
    {
      name: 'Отходы',
      ez: 'кг',
      znach: state.getOneSelectDetal.workpiece_characterization.trash
    }
  ];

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
  state.obj.parametrsTitle = 'Параметры детали';
};

const saveDetal = async (formData: FormData): Promise<void> =>{
  if(route.params.copy === 'false'){
    await detalStore.fetchUpdateDetal(formData)
  } else {
    const res = await detalStore.createNewDetal(formData);
    setTimeout(() => {
      router.push({
        path: `/detal/edit/false/${res.id}`
      });
    }, 1000);
  }
}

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
