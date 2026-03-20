<template>
  <YBaseFilter
    v-model="model"
    class="filter-user"
    default-option="Все"
    title="Сотрудники:"
    is-posible-to-clear
    is-search
    is-show-mini-options
    is-use-anchor
    :data-testid="dataTestid"
    :options
  />
</template>

<script setup lang="ts">
import { useUsersStore } from '@/stores/users';
import { IFilterUserProps } from '@/UI/Filters/interface';
import { OptionsObject } from '@/utils/types/types';
import { ModelUser } from '@pksep/zod-shared';
import { computed, onMounted, reactive } from 'vue';

const userStore = useUsersStore();

withDefaults(defineProps<IFilterUserProps>(), {
  dataTestid: 'FilterUser'
});

const state = reactive<{
  users: ModelUser[];
}>({
  users: []
});

const options = computed<OptionsObject[]>(() =>
  state.users.map(user => ({
    key: String(user.id),
    value: user.login
  }))
);

const model = defineModel<string[] | string>();

onMounted(async () => {
  state.users = await userStore.getAllUsers({
    light: true,
    checkedCache: true
  });
});
</script>

<style scoped></style>
