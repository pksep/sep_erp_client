<template>
  <Creator
    v-model="state.obj"
    data-testid="AddDetal"
    title="Создать деталь"
    :is="ActionEntityTypes.detal"
    :action="ActionsEnum.create"
    :store="detalStore"
    :style="styleObject"
    @save="saveDetal"
  />
</template>
<script setup lang="ts">
import { onBeforeMount, reactive } from 'vue';
import { random } from 'lodash';
import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { useRouter } from 'vue-router';
import Creator from '@/layouts/Creator';

const detalStore = useDetalStore();
const router = useRouter();

const state = reactive({
  obj: {},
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

const saveDetal = async (
  formData: FormData,
  done: () => void
): Promise<void> => {
  const detalFormData = formData;
  if (state.zag.general) detalFormData.append('mat_zag', state.zag.general.id);
  if (state.zag.zam) detalFormData.append('mat_zag_zam', state.zag.zam.id);
  const res = await detalStore.createNewDetal(detalFormData);
  if (res) {
    done();
    setTimeout(() => {
      router.push({
        path: `/detal/edit/false/${res.id}`
      });
    }, 1000);
  }
};

onBeforeMount(() => {
  detalStore.addOneSelectDetal(null);
});
</script>
