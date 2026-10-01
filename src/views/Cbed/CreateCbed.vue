<template>
  <Creator
    :is="ActionEntityTypes.cbed"
    route-name="cbed-edit"
    title="Создание сборочной единицы"
    :action="ActionsEnum.create"
    :store="cbedStore"
    @save="saveCbed"
    data-tour-id="CreateCbed-Main"
    @unmount-support="startThisTour"
  />
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { createCbedTour } from './create-cbed.tour';
import Creator from '@/layouts/Creator.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { useCbedStore } from '@/stores/cbed';
import { useRouter } from 'vue-router';

const cbedStore = useCbedStore();
const router = useRouter();

const saveCbed = async (
  formData: FormData,
  done: () => void
): Promise<void> => {
  const res = await cbedStore.createNewCbEd(formData);

  if (res) {
    done();
    setTimeout(() => {
      router.push({
        name: 'cbed-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    }, 1000);
  } else {
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }
};

const { startThisTour } = useTour('create-cbed-tour', createCbedTour);
</script>
