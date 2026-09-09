<template>
  <CreatorRack
    data-testid="EditRack"
    :title="$tt('views.racks.editTitle')"
    :type="ActionsEnum.update"
    data-tour-id="EditRack-Main"
    @unmount-support="startThisTour"
  />
</template>

<script lang="ts" setup>
import { useTour } from '@/extensions/use-tour';
import { editRackTour } from './edit-rack.tour';
import CreatorRack from './CreatorRack.vue';
import { ActionsEnum } from '@/layouts/enums/enums';

const { startThisTour } = useTour('edit-rack-tour', editRackTour);
</script>
