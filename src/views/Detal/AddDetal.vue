<template>
  <Creator
    v-model="state.obj"
    title="Создать деталь"
    :is="ActionObjectTypes.detal"
    :action="ActionsEnum.create"
    :store="detalStore"
    :style="styleObject"
    @save="saveDetal"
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
import { reactive, onBeforeMount, watch } from 'vue';
import { random } from 'lodash';
import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionObjectTypes, moreMinusNum } from '@sep-erp-server/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { useRouter } from 'vue-router';

import Creator from '@/layouts/Creator';
import ModalBaseMaterial from '@/components/Materials/ModalBaseMaterial';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';

import { useWorkpieceCharacterizationItems } from '@/extensions/items/use-workpiece-characterization';

const detalStore = useDetalStore();
const router = useRouter();

const state = reactive({
  obj: {
    workpieceCharacterization: []
  },
  material: {
    id: null,
    entity: null,
    show: false,
    key: random(1, 100),
    showInformation: false,
    keyInformation: random(1, 100)
  },
  listMaterial: [],
  zag: {
    general: null,
    zam: null
  }
});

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

const styleObject = {
  characteristics: {
    tdStyle: {
      name: ['left']
    }
  },
  parametrs: {
    tdStyle: {
      name: ['left']
    },
    thWidth: {
      name: 60,
      ez: 20,
      znach: 20
    }
  },
  characteristicsZag: {
    tdStyle: {
      name: ['left']
    },
    thWidth: {
      name: 50,
      ez: 15,
      znach: 25
    }
  }
};

const chooseModal = (zag): void => {
  state.material.show = true;
  state.material.key = random(1, 100);
  state.listMaterial = zag && [zag];
};

const calculateMass = characteristics =>
  characteristics.density?.znach *
  (characteristics.areaCrossSectional?.znach * characteristics.length?.znach);

const getCharacteristics = (characteristics, item) => {
  if (item.key in characteristics) {
    return {
      ...item,
      disabled: characteristics[item.key].used,
      notEditable: characteristics[item.key].used,
      show:
        item.key === 'length' ||
        characteristics[item.key].znach > 0 ||
        item.znach > 0,
      znach: characteristics[item.key].znach
    };
  } else if (item.key === 'mass') {
    return {
      ...item,
      znach: calculateMass(characteristics)
    };
  } else if (item.key === 'trash') {
    return {
      ...item,
      znach: moreMinusNum(
        calculateMass(characteristics) -
          Number(characteristics.areaCrossSectional?.znach)
      )
    };
  } else {
    return item;
  }
};

watch(() => state.obj, () => {
    let characteristics = {
        length: {
          znach: 0,
        },
        areaCrossSectional: {
            znach: 0
        },
        density: {
            znach: 0
        }
    }
    state.obj.workpieceCharacterization.map(item => {
        switch (item.key) {
        case 'length':
            characteristics.length.znach = item.znach
            break;
        case 'areaCrossSectional':
            characteristics.areaCrossSectional.znach = item.znach || 0
            break;
        case 'density':
            characteristics.density.znach = item.znach || 0
            break;
        }
    })
    state.obj.workpieceCharacterization.map(item => {
        if (item.key === 'mass') {
          item.znach = calculateMass(characteristics)
        } else if (item.key === 'trash') {
            item.znach =
moreMinusNum(
        calculateMass(characteristics) -
          Number(characteristics.areaCrossSectional?.znach)
      )

        }
    })
}, {deep: true})

watch([() => state.zag.zam, () => state.zag.general], () => {
  if (state.zag.general && state.obj.workpieceCharacterization) {
    state.obj.workpieceCharacterization[0].znach.name = state.zag.general.name;
    state.listMaterial = [state.zag.general];
    console.log('zag-general:',state.obj.workpieceCharacterization)
    state.obj.workpieceCharacterization =
      state.obj.workpieceCharacterization.map(item =>
        getCharacteristics(state.zag.general.characteristics, item)
      );
  }
  if (state.zag.zam && state.obj.workpieceCharacterization) {
    state.obj.workpieceCharacterization[1].znach.name = state.zag.zam.name;
    state.listMaterial = [state.zag.zam];
  }
});

const saveDetal = async (formData: FormData): Promise<void> => {
  const detalFormData = formData;
  if (state.zag.general) detalFormData.append('mat_zag', state.zag.general.id);
  if (state.zag.zam) detalFormData.append('mat_zag_zam', state.zag.zam.id);
  const res = await detalStore.createNewDetal(detalFormData);

  setTimeout(() => {
    router.push({
      path: `/detal/edit/false/${res.id}`
    });
  }, 1000);
};

onBeforeMount(() => {
  state.obj.workpieceCharacterization = useWorkpieceCharacterizationItems({
    state: state.obj.workpieceCharacterization,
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
});
</script>
