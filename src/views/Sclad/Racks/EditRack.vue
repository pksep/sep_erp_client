<template>
  <CreatorRack
    :title="$tt('views.racks.editTitle')"
    :type="ActionsEnum.update"
    data-testid="EditRack"
  />
</template>

<script lang="ts" setup>
import CreatorRack from './CreatorRack.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
</script>
