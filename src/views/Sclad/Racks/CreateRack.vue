<template>
  <CreatorRack
    data-testid="CreateRack"
    :title="$tt('views.racks.createTitle')"
    :type="ActionsEnum.create"
    data-tour-id="CreateRack-Main"
    @unmount-support="startThisTour"
  />
</template>

<script lang="ts" setup>
import { useTour } from '@/extensions/use-tour';
import { createRackTour } from './create-rack.tour';
import CreatorRack from './CreatorRack.vue';
import { ActionsEnum } from '@/layouts/enums/enums';

const { startThisTour } = useTour('create-rack-tour', createRackTour);
</script>
