<template>
  <Loader v-if="state.loader" />
  <CreatorMaterial
    v-else
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирвание'} материала`"
    v-model="state.obj"
    :is="ActionObjectTypes.material"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    @save="saveMaterial"
  />
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorMaterial from '@/views/Materials/CreatorMaterial.vue';
import { showMessage } from '@/utils';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const materialStore = useMaterialStore();

const state = reactive({
  formData: null,
  itemFiles: null,
  showProvider: false,
  arrFileGet: [],
  isEditTypeSubtype: false,
  idWithThisName: 0,
  attention: false,
  loader: false,
  obj: {
    name: '',
    deliveryTime: '',
    mountUsed: '',
    min_remaining: '',
    description: '',
    id: null,
    documents: [],
    attention: false,
    responsible: null,
    rootParentId: 0,
    parentId: 0,
    providers: [],
    unitsMeasurement: [
      {
        units_type: 1,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: true,
        min_remaining: 0
      },
      {
        units_type: 2,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      },
      {
        units_type: 3,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      },
      {
        units_type: 4,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      },
      {
        units_type: 5,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      }
    ],
    characteristics: {
      density: {
        used: false,
        edizmId: 9,
        znach: 0,
        shortName: 'kg/m3'
      },
      length: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      width: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      height: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      wallThickness: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      outsideDiameter: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      thickness: {
        used: false,
        edizmId: 6,
        znach: 0,
        shortName: 'mm'
      },
      areaCrossSectional: {
        used: false,
        edizmId: 8,
        znach: 0,
        shortName: 'm2'
      }
    }
  },
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  ),
  getOneMaterial: computed(() => materialStore.getOneMaterial)
});

const saveMaterial = async (formData: FormData): Promise<void> => {
  if (route.params.copy === 'false') {
    await materialStore.createNewMaterial(formData);
  } else {
    const res = await materialStore.createNewMaterial(formData);
    if (res) {
      showMessage('', `Материал успешно Создана.`, 's');
      setTimeout(() => {
        router.push({
          path: `/material/edit/false/${res.id}`
        });
      }, 1000);
    }
  }
};

// const save = async (id = null) => {
//   if (route.params.type != 'edit') {
//     if (state.obj.name == '')
//       return showMessage('', 'У материала должно быть имя', 'w');
//     if (!state.subtypeMaterial)
//       return showMessage('', 'Выберите Подтип для материала', 'w');
//     if (!state.rootMaterial)
//       return showMessage('', 'Выберите Тип для материала', 'w');
//     if (state.idWithThisName)
//       return showMessage(
//         '',
//         'Объект с таким наименованием уже существует',
//         'w'
//       );
//   }
//   if (state.idWithThisName !== Number(id) && state.idWithThisName) {
//     return showMessage('', 'Объект с таким наименованием уже существует', 'w');
//   }
//   const dat = state.obj;
//
//   if (!state.formData) state.formData = new FormData();
//
//   id && state.formData.append('id', Number(id));
//
//   state.rootMaterial &&
//     state.formData.append('rootParentId', state.rootMaterial.id);
//
//   state.formData.append('subtypeMaterialId', state.subtypeMaterial.id);
//   state.formData.append('name', dat.name);
//
//   Object.values(dat.characteristics).forEach(el => {
//     el.used = Number(el.znach) ? true : false;
//     return el;
//   });
//
//   state.formData.append('characteristics', JSON.stringify(dat.characteristics));
//
//   state.formData.append('deliveryTime', dat.deliveryTime);
//
//   state.formData.append(
//     'units_measurement',
//     JSON.stringify(dat.units_measurement)
//   );
//   state.formData.append('providers', JSON.stringify(state.providersId));
//   state.formData.append('description', dat.description);
//   state.formData.append('attention', state.attention);
//
//   const files = state.arrFileGet.map(file => file.id);
//   state.formData.append('file_base', JSON.stringify(files));
//
//   state.loader = true;
//
//   const res = await materialStore.createNewMaterial(state.formData);
//   state.loader = false;
//   res && showMessage('', 'Успешно!', 's');
//   setTimeout(() => {
//     router.push('/basematerial');
//     navigationStore.delitPathNavigate(route.path);
//   }, 3000);
// };
</script>
