<template>
  <CreatorRack
    :title="$tt('views.racks.createTitle')"
    :type="ActionsEnum.create"
    data-testid="CreateRack"
  />
</template>

<script lang="ts" setup>
import CreatorRack from './CreatorRack.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
</script>
